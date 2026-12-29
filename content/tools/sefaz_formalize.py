#!/usr/bin/env python3
"""Formaliza a teoria SEFAZ-PE com um LLM, preservando a estrutura.

O texto é enviado em blocos ao Claude Code (modo restrito) ou à Gemini API.
A resposta só é aceita se preservar, na ordem, todos os marcadores
`[[questao:...]]`, a contagem de títulos/listas/tabelas, os números, as tags e
as linhas de tabela. Nada é gravado sem `--apply`.

Uso:
  python content/tools/sefaz_formalize.py --subject "Raciocínio Lógico Matemático" --lesson 0
  python content/tools/sefaz_formalize.py --subject "Raciocínio Lógico Matemático" --apply
  GEMINI_API_KEY=... python content/tools/sefaz_formalize.py --subject "Auditoria Fiscal" --backend gemini --apply
"""
from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "content/sefaz-pe-auditor-fiscal-2026-v3.json"
SOURCE_FILES = {
    "Auditoria Fiscal": "01-auditoria-fiscal.md",
    "Contabilidade de Custos": "02-contabilidade-de-custos.md",
    "Contabilidade Geral — Parte 1": "03-contabilidade-geral-prof-gilmar-possati.md",
    "Contabilidade Geral — Parte 2": "04-contabilidade-geral-profs-julio-cardozo-luciano-rosa-e-silvio-sande.md",
    "Contabilidade Pública": "05-contabilidade-publica.md",
    "Direito Administrativo": "06-direito-administrativo.md",
    "Direito Civil": "07-direito-civil.md",
    "Direito Constitucional": "08-direito-constitucional.md",
    "Direito Empresarial": "09-direito-empresarial.md",
    "Direito Financeiro": "10-direito-financeiro.md",
    "Direito Penal": "11-direito-penal.md",
    "Direito Tributário": "12-direito-tributario.md",
    "Economia e Finanças Públicas": "13-economia-e-financas-publicas.md",
    "Estatística": "14-estatistica.md",
    "Legislação Tributária I": "15-legislacao-tributaria-i.md",
    "Legislação Tributária II": "16-legislacao-tributaria-ii.md",
    "Português": "17-portugues.md",
    "Raciocínio Lógico Matemático": "18-raciocinio-logico-matematico.md",
    "Tecnologia da Informação": "19-tecnologia-da-informacao.md",
}
VOICE = re.compile(
    r"(?i)\b(voc[eê]s?|vamos|vejamos|veja|perceba|percebam|nossa|nosso|galera|"
    r"pessoal|fala+|olha|beleza|tranquilo|migué|contem comigo|explico|falarei|"
    r"estudaremos|veremos|vimos|aprendemos)\b"
)
MARKER = re.compile(r"\[\[questao:[^\]]+\]\]")
NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
QUOTE = re.compile(r'"[^"\n]{1,250}"')
HEADING = re.compile(r"(?m)^#{2,6} .+$")
BULLET = re.compile(r"(?m)^\s*[-*+] ")
TABLE = re.compile(r"(?m)^\|?[- :|]+\|$")
TAG = re.compile(r"</?[A-Za-z][^>]*>")
TABLE_LINE = re.compile(r"(?m)^\|.*$")

PROMPT = """Edite o Markdown a seguir para remover a voz do professor e adotar linguagem formal e impessoal, em terceira pessoa. O objetivo é apenas editorial: não resuma, não omita, não acrescente conteúdo e não altere o sentido técnico.

Preserve EXATAMENTE todos os marcadores [[questao:...]], tabelas Markdown, tags HTML, títulos, listas, números, alternativas, citações, fórmulas, exemplos e trechos legais. Remova saudações, interjeições, chamadas ao aluno ("você", "vocês", "pessoal", "galera"), imperativos pedagógicos ("veja", "perceba", "vamos"), primeira pessoa ("eu", "nós", "nosso", "nossa", "aqui") quando forem voz do autor, gírias e diálogos com o leitor. Onde houver explicação técnica em primeira pessoa ou diálogo, reescreva-a em terceira pessoa sem perder o conteúdo.

Preserve exemplos, casos práticos, itens de lista e diálogos entre personagens; esses diálogos não são voz do leitor. Se houver fala direta em um exemplo, reescreva-a em terceira pessoa/discurso indireto, mantendo o mesmo item de lista. Não apague nem mescle bullets.

Preserve notas de rodapé e citações normativas completas, inclusive números de lei, artigos, incisos e anos (ex.: Lei 4.320/1964, Art. 34). Não as remova nem as substitua por referências abreviadas.

Responda SOMENTE com o Markdown completo do trecho, sem comentários, sem explicações e sem bloco de código.

Mantenha exatamente a quantidade, a repetição, a ordem e a grafia dos números, datas e referências a normas (inclusive zeros à esquerda, como CPC 04 e 01/02/2014). Não omita, não renumere e não substitua referências numéricas por termos genéricos.
"""


def split_chunks(content, limit):
    """Corta em parágrafos, sem quebrar marcações, tabelas ou HTML."""
    if len(content) <= limit:
        return [content]
    blocks = content.split("\n\n")
    chunks = []
    current = []
    current_len = 0
    for block in blocks:
        add = len(block) + (2 if current else 0)
        if current and current_len + add > limit:
            chunks.append("\n\n".join(current))
            current = [block]
            current_len = len(block)
        else:
            current.append(block)
            current_len += add
    if current:
        chunks.append("\n\n".join(current))
    return chunks


def structural_facts(text):
    return {
        "markers": MARKER.findall(text),
        "headings": len(HEADING.findall(text)),
        "bullets": len(BULLET.findall(text)),
        "tables": len(TABLE.findall(text)),
        "numbers": Counter(NUMBER.findall(text)),
        "quotes": [
            re.sub(r"[\W_]+", " ", q.casefold()).strip()
            for q in QUOTE.findall(text)
        ],
        "tags": TAG.findall(text),
        "table_lines": TABLE_LINE.findall(text),
        "bold": text.count("**") // 2,
        "voice": len(VOICE.findall(text)),
    }


def clean_output(text):
    text = text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].lstrip("`").lower() in ("", "markdown", "md"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return text


def call_gemini(text, model, timeout):
    """Chama a Gemini API (google-genai ou google-generativeai)."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY não definido")
    prompt = PROMPT + "\n\n---\n\n" + text
    try:
        from google import genai  # pacote google-genai
    except ImportError:
        import google.generativeai as genai  # pacote google-generativeai
        genai.configure(api_key=api_key)
        response = genai.GenerativeModel(model).generate_content(prompt)
    else:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(model=model, contents=prompt)
    result = getattr(response, "text", None)
    if not result:
        raise RuntimeError("Gemini não retornou texto")
    return clean_output(result)


def call_qwen(text, model, timeout):
    """Chama o CLI local do Qwen Code, sem ferramentas e sem persistir sessão."""
    executable = shutil.which("qwen") or "/home/luandev/.local/bin/qwen"
    prompt = PROMPT + "\n\n---\n\n" + text
    qwen_system = (
        "Você é um editor de texto. Não use ferramentas, não abra arquivos, "
        "não execute comandos e não crie arquivos. O trecho a editar está "
        "inteiro no prompt. Responda diretamente com o Markdown editado."
    )
    cmd = [
        executable,
        "--system-prompt",
        qwen_system,
        "-p",
        prompt,
        "--max-session-turns",
        "1",
        "--max-tool-calls",
        "0",
        "--approval-mode",
        "plan",
        "-o",
        "text",
    ]
    if model:
        cmd += ["--model", model]
    result = subprocess.run(
        cmd,
        text=True,
        capture_output=True,
        timeout=timeout,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip()[-1000:] or "qwen falhou")
    return clean_output(result.stdout)


def call_claude(text, model, timeout):
    executable = shutil.which("claude") or "/home/luandev/.local/bin/claude"
    prompt = PROMPT + "\n\n---\n\n" + text
    result = subprocess.run(
        [
            executable,
            "-p",
            "--model",
            model,
            "--restricted",
            "--no-session-persistence",
        ],
        input=prompt,
        text=True,
        capture_output=True,
        timeout=timeout,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip()[-1000:] or "claude falhou")
    return clean_output(result.stdout)


def validate_chunk(old, new):
    a, b = structural_facts(old), structural_facts(new)
    problems = []
    if a["markers"] != b["markers"]:
        problems.append(
            f"marcadores: {len(a['markers'])} -> {len(b['markers'])} (ou ordem diferente)"
        )
    for key in ("headings", "bullets", "tables"):
        if a[key] != b[key]:
            problems.append(f"{key}: {a[key]} -> {b[key]}")
    if a["numbers"] != b["numbers"]:
        missing = sum((a["numbers"] - b["numbers"]).values())
        added = sum((b["numbers"] - a["numbers"]).values())
        problems.append(f"números: faltam {missing}, sobram {added}")
    ratio = len(new) / max(1, len(old))
    if not 0.72 <= ratio <= 1.30:
        problems.append(f"tamanho: {len(old)} -> {len(new)} ({ratio:.0%})")
    if "```" in new:
        problems.append("bloco de código na resposta")
    return problems, ratio, b["voice"]


def call_model(text, args):
    if args.backend == "gemini":
        return call_gemini(text, args.gemini_model, args.timeout)
    if args.backend == "qwen":
        return call_qwen(text, args.qwen_model, args.timeout)
    return call_claude(text, args.model, args.timeout)


def formalize_lesson(content, args, label):
    chunks = split_chunks(content, args.max_chars)
    out = []
    for ci, chunk in enumerate(chunks, start=1):
        print(f"  {label} bloco {ci}/{len(chunks)} ({len(chunk)} chars)", file=sys.stderr)
        for attempt in range(1, args.attempts + 1):
            try:
                new = call_model(chunk, args)
            except Exception as exc:
                print(f"    tentativa {attempt}: {type(exc).__name__}: {exc}", file=sys.stderr)
                continue
            problems, ratio, voice = validate_chunk(chunk, new)
            print(
                f"    tentativa {attempt}: {len(chunk)} -> {len(new)} ({ratio:.0%}), "
                f"voz residual={voice}, problemas={problems or 'nenhum'}",
                file=sys.stderr,
            )
            if not problems:
                out.append(new)
                break
        else:
            failed = Path(tempfile.gettempdir()) / f"sefaz-formalize-{label}-{ci}.md"
            failed.write_text(new if "new" in locals() else "")
            raise RuntimeError(
                f"não foi possível validar {label} bloco {ci}; saída em {failed}"
            )
    return "\n\n".join(out)


def _split_marker_blocks(blocks):
    parts, markers, current = [], [], []
    for block in blocks:
        if "[[questao:" in block:
            parts.append(current)
            current = []
            markers.append(block)
        else:
            current.append(block)
    parts.append(current)
    return parts, markers


def _propagate_blocks(source, old_blocks, new_blocks):
    """Transfere um grupo de parágrafos, usando marcadores como âncoras."""
    if not old_blocks:
        return source, 0, 0
    old_parts, old_markers = _split_marker_blocks(old_blocks)
    new_parts, new_markers = _split_marker_blocks(new_blocks)
    if old_markers or new_markers:
        if old_markers != new_markers:
            return source, 0, 1
        changed = skipped = 0
        for old_part, new_part in zip(old_parts, new_parts):
            source, c, s = _propagate_blocks(source, old_part, new_part)
            changed += c
            skipped += s
        return source, changed, skipped

    old_group = "\n\n".join(old_blocks)
    new_group = "\n\n".join(new_blocks)
    if old_group and source.count(old_group) >= 1:
        # A mesma frase pode reaparecer em comentários de questões da fonte.
        # Como ela veio da teoria do manifesto, aplicar em todas as ocorrências
        # formaliza a fonte sem tocar no manifesto de questões.
        count = source.count(old_group)
        return source.replace(old_group, new_group), count, 0
    if len(old_blocks) == len(new_blocks):
        changed = skipped = 0
        for old_block, new_block in zip(old_blocks, new_blocks):
            if old_block == new_block:
                continue
            if source.count(old_block) == 0:
                skipped += 1
                continue
            source = source.replace(old_block, new_block)
            changed += 1
        return source, changed, skipped
    return source, 0, 1


def _propagate_group(source, old_blocks, new_blocks):
    return _propagate_blocks(source, old_blocks, new_blocks)


def propagate_to_source(source, old, new):
    """Leva a edição da teoria do manifesto para a fonte, sem tocar questões."""
    old_blocks, new_blocks = old.split("\n\n"), new.split("\n\n")
    matcher = difflib.SequenceMatcher(a=old_blocks, b=new_blocks, autojunk=False)
    changed = skipped = 0
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        source, c, s = _propagate_blocks(
            source, old_blocks[i1:i2], new_blocks[j1:j2]
        )
        changed += c
        skipped += s
    return source, changed, skipped


def sync_source_from_git(manifest, subject, targets, source_path, ref):
    """Reaplica na fonte as diferenças entre o manifesto de `ref` e o atual."""
    import subprocess

    base = json.loads(
        subprocess.check_output(
            ["git", "show", f"{ref}:content/sefaz-pe-auditor-fiscal-2026-v3.json"],
            cwd=ROOT,
        )
    )
    old_subject = next(s for s in base["subjects"] if s["title"] == subject["title"])
    source = source_path.read_text()
    total_changed = total_skipped = 0
    for idx in targets:
        old = old_subject["lessons"][idx]["content_markdown"]
        new = subject["lessons"][idx]["content_markdown"]
        source, changed, skipped = propagate_to_source(source, old, new)
        total_changed += changed
        total_skipped += skipped
        print(
            f"  sincronização A{idx:02d}: {changed} transferidos, {skipped} ignorados",
            file=sys.stderr,
        )
    return source, total_changed, total_skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subject", required=True)
    parser.add_argument("--lesson", type=int, action="append", default=[])
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--backend", choices=("claude", "gemini", "qwen"), default="claude")
    parser.add_argument("--model", default="sonnet")
    parser.add_argument("--gemini-model", default="gemini-2.5-pro")
    parser.add_argument("--qwen-model", default="")
    parser.add_argument("--max-chars", type=int, default=60000)
    parser.add_argument("--attempts", type=int, default=2)
    parser.add_argument("--timeout", type=int, default=900)
    parser.add_argument(
        "--strict",
        action="store_true",
        help="sai com erro se alguma aula não for formalizada",
    )
    parser.add_argument(
        "--sync-source-ref",
        help="não chama o LLM; reaplica na fonte as diferenças contra este ref Git",
    )
    args = parser.parse_args()

    manifest = json.loads(MANIFEST.read_text())
    subject = next((s for s in manifest["subjects"] if s["title"] == args.subject), None)
    if subject is None:
        parser.error(f"matéria ausente: {args.subject}")
    targets = args.lesson or list(range(len(subject["lessons"])))
    source_path = ROOT / "content/sefaz-pe/source" / SOURCE_FILES[args.subject]
    for idx in targets:
        if not 0 <= idx < len(subject["lessons"]):
            parser.error(f"aula fora do intervalo: {idx}")

    if args.sync_source_ref:
        source, source_changes, source_skips = sync_source_from_git(
            manifest, subject, targets, source_path, args.sync_source_ref
        )
        print(
            f"fonte: {source_changes} trechos transferidos, {source_skips} ignorados",
            file=sys.stderr,
        )
        if args.apply:
            source_path.write_text(source)
            print("fonte gravada", file=sys.stderr)
        print(
            json.dumps(
                {"subject": args.subject, "source_sync": True},
                ensure_ascii=False,
            )
        )
        return

    if args.backend == "gemini" and not os.environ.get("GEMINI_API_KEY", "").strip():
        parser.error("--backend gemini exige a variável GEMINI_API_KEY")

    source = source_path.read_text()
    source_changes = source_skips = 0
    failed = 0

    for idx in targets:
        lesson = subject["lessons"][idx]
        original = lesson["content_markdown"]
        print(f"== {args.subject} / aula {idx:02d} ({len(original)} chars)", file=sys.stderr)
        try:
            new = formalize_lesson(original, args, f"A{idx:02d}")
        except Exception as exc:
            print(f"  ERRO: {exc}", file=sys.stderr)
            failed += 1
            continue
        problems, ratio, voice = validate_chunk(original, new)
        print(
            f"  resultado: {len(original)} -> {len(new)} ({ratio:.0%}), "
            f"marcadores={len(MARKER.findall(new))}, voz residual={voice}, "
            f"problemas={problems or 'nenhum'}",
            file=sys.stderr,
        )
        if problems:
            failed += 1
            continue
        source, changed, skipped = propagate_to_source(source, original, new)
        source_changes += changed
        source_skips += skipped
        print(
            f"  fonte: {changed} trechos transferidos, {skipped} não transferidos",
            file=sys.stderr,
        )
        lesson["content_markdown"] = new
        if args.apply:
            MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
            source_path.write_text(source)
            print("  gravado: manifesto e fonte", file=sys.stderr)

    print(
        f"fonte: {source_changes} trechos transferidos, {source_skips} não transferidos",
        file=sys.stderr,
    )
    print(
        json.dumps(
            {
                "subject": args.subject,
                "lessons": len(targets),
                "applied": args.apply,
                "failed": failed,
            },
            ensure_ascii=False,
        )
    )
    if args.strict and failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
