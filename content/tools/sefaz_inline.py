"""Questões "soltas" dentro da teoria das aulas do módulo SEFAZ PE.

Parte do material de origem traz as questões no meio do texto da aula. Aqui
elas são encontradas, entregues ao gerador (que as transforma em questões do
carrossel) e, só se foram aproveitadas, tiradas da teoria.

Regra de ouro: **só sai da aula o que tem começo e fim claros.**
- Começo: parágrafo que abre com a etiqueta da prova, p. ex. "(FGV/2022/TRT13)"
  ou "12. (FCC – TRT 9/2015)".
- Fim: uma linha "Gabarito: …", "Gabarito letra B." ou o veredito do comentário
  ("Questão incorreta."). Sem fim explícito, só sai o bloco "limpo": enunciado
  seguido das alternativas a)…e) e mais nada até a próxima questão ou título (não
  há o que confundir com teoria). Qualquer outro bloco aberto fica na aula,
  intacto, para nunca esconder teoria atrás de uma resposta.

  No lugar do bloco entra um marcador de uma linha, `[[questao:<chave>]]`, e o
  site desenha ali um cartão interativo (a resposta só aparece ao confirmar).
"""
import re

_BANCAS = (
    r'CESPE|CEBRASPE|FCC|FGV|VUNESP|CESGRANRIO|IBFC|AOCP|QUADRIX|IDECAN|CONSULPLAN|IESES|FUNDATEC|FEPESE|'
    r'FAFIPA|IADES|SELECON|FUNCAB|FADESP|ESAF|CEPERJ|FAURGS|COPERVES|MAKIYAMA|LEGALLE|ESFCEX|FUNRIO|FUMARC|'
    r'UFPR|NUCEPE|UPENET|IPAD|CONSULTEC|COMPERVE|OBJETIVA|INAZ|SIGMA|SHDIAS|IGEDUC|CETRO|NCE|UFMT|UFSC|UERJ|'
    r'COSEAC'
)
_ORGS = (
    r'TCE|TCU|TCM|STF|STJ|TRF|TRT|TRE|TJ|MPE|MPU|PGE|AGU|SEFAZ|SEFIN|BACEN|BCB|BC|CGU|CGE|IBGE|ANTT|'
    r'PETROBRAS|PETROBRÁS|TRANSPETRO|PREFEITURA|PREF\.|CÂMARA|CAMARA|ASSEMBLEIA|ALE|CAGE|ISS|ICMS|RECEITA|'
    r'RFB|INSS|SERPRO|CAIXA|BANRISUL|BNB|BASA|CRC|CFC|OAB|DPE|DPU|PC|PM|SEFA'
)
HINT = re.compile(r'(?i)\b(?:' + _BANCAS + r'|' + _ORGS + r')\b|in[eé]dita|inedita')
# Etiqueta que na verdade é legislação/nota, não uma prova.
NOT_A_LABEL = re.compile(
    r'(?i)reda[cç][aã]o\s+dada|\blei\b|\bdecreto\b|s[uú]mula|\bart\.|inciso|emenda|constitui|\bnbc\b|\bcpc\b|'
    r'\bmp\s*n|medida\s+provis|convênio|resolu[cç][aã]o|portaria|incluíd|vide\s|veto')

_NUM_PREFIX = re.compile(r'^(\d{1,3})[\.\)]\s+(.+)$', re.S)
_GAB = re.compile(
    r'(?is)^\s*gabarito\s*[:\-–]'
    r'|gabarito\s*(?:[:\-–]|letra|alternativa)?\s*\(?[A-E]\)?\.?\s*$'
    r'|(?:^|\s)gabarito\s*[:\-–]?\s*(?:certo|errado|correto|incorreto)\s*[\.\!]?\s*$')
_GAB_LETTER_AT_END = re.compile(r'(?is)gabarito\s*(?:[:\-–]|letra|alternativa)?\s*\(?([A-E])\)?\.?\s*$')
_GAB_ARROW = re.compile(
    r'(?is)\bgabarito\s*(?:🡪|→|➔|=>|->|=)\s*(?:letra\s+|alternativa\s+)?\(?([A-E])\)?(?![\wÀ-ÿ])'
    r'|\bgabarito\s*(?:🡪|→|➔|=>|->|=)\s*(certo|errado|correto|incorreto)\b')
_COMENT = re.compile(r'(?i)^\s*coment[aá]rios?\s*[:\-–]?\s*$|^\s*coment[aá]rios?\s*[:\-–]\s*\S')
_VEREDITO = re.compile(
    r'(?is)(?:quest[aã]o|item|assertiva|afirmativa|afirma[cç][aã]o|proposi[cç][aã]o|alternativa)\s+'
    r'(?:est[aá]\s+)?(?:corret[ao]|incorret[ao]|cert[ao]|errad[ao])\s*[\.\!]?\s*$'
    r'|gabarito\s*[:\-–]?\s*(?:certo|errado|correto|incorreto)\s*[\.\!]?\s*$')
_OPTION = re.compile(r'^\s*\(?[a-eA-E][\)\.]\s+\S')

MAX_BLOCK = 45  # parágrafos; acima disso é suspeito de ter engolido teoria
MAX_SCAN = 70
MAX_CLEAN_CHARS = 4500  # bloco "limpo" maior que isso fica na aula


_ACRONYM = re.compile(r'[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}')
_YEAR_OR_INEDITA = re.compile(r'\b(?:19|20)\d{2}\b|in[eé]dita|adaptada', re.I)


def wide_start(paragraph, parse_source_label):
    """Início de questão com detecção ampla (qualquer rótulo entre parênteses com sigla em maiúsculas e
    ano ou "Inédita"). Serve só para PARAR a leitura de um bloco: quem começa um bloco continua sendo
    block_start (as chaves publicadas dependem dele)."""
    st = block_start(paragraph, parse_source_label)
    if st:
        return st
    s = paragraph.strip()
    if not s or s.startswith('#'):
        return None
    m = _NUM_PREFIX.match(s)
    num, rest = (int(m.group(1)), m.group(2)) if m else (None, s)
    if num is None and not s.startswith('('):
        return None
    parsed = parse_source_label(rest)
    if not parsed:
        return None
    label, body = parsed
    if len(label) > 130 or NOT_A_LABEL.search(label) or not _ACRONYM.search(label) or not _YEAR_OR_INEDITA.search(label):
        return None
    return num, label, body


def block_start(paragraph, parse_source_label):
    """(número, etiqueta, resto) se o parágrafo abre uma questão; senão None."""
    s = paragraph.strip()
    if not s or s.startswith('#'):
        return None
    m = _NUM_PREFIX.match(s)
    num, rest = (int(m.group(1)), m.group(2)) if m else (None, s)
    # Sem número, a etiqueta precisa vir entre parênteses logo no início;
    # sem isso uma nota de rodapé ("51 No mesmo sentido, no STF: …") virava questão.
    if num is None and not s.startswith('('):
        return None
    parsed = parse_source_label(rest)
    if not parsed:
        return None
    label, body = parsed
    if len(label) > 130 or NOT_A_LABEL.search(label) or not HINT.search(label):
        return None
    if not (re.search(r'\b(19|20)\d{2}\b', label) or re.search(r'(?i)in[eé]dita|inedita|adaptada', label)):
        return None
    return num, label, body


def find_blocks(paragraphs, parse_source_label):
    """Blocos de questão da teoria: lista de dicts {i, j, st, kind, nopt}.

    kind='gab'/'vered': fechado (tem fim explícito), j é exclusivo.
    kind='aberto': sem fim explícito; não deve ser extraído.
    """
    n = len(paragraphs)
    blocks = []
    i = 0
    while i < n:
        st = block_start(paragraphs[i], parse_source_label)
        if not st:
            i += 1
            continue
        end = kind = coment = None
        k = i + 1
        while k < n and k <= i + MAX_SCAN:
            p = paragraphs[k]
            if p.lstrip().startswith('#') or wide_start(p, parse_source_label):
                break      # inclui rótulos que block_start não reconhece: não engole a questão seguinte
            if _GAB.search(p):
                end, kind = k, 'gab'
                break
            if coment is None and _COMENT.match(p):
                coment = k
            if coment is not None and k > coment and k <= coment + 14 and _VEREDITO.search(p.strip()):
                end, kind = k, 'vered'
                break
            k += 1
        if end is None:
            # Só em bloco que hoje é aberto: "Gabarito 🡪 C" também fecha.
            for m in range(i + 1, k):
                if _GAB_ARROW.search(paragraphs[m]):
                    end, kind = m, 'gab'
                    break
        if end is None:
            body = paragraphs[i + 1:k]
            opt_at = [idx for idx, p in enumerate(body) if _OPTION.match(p)]
            clean = (
                k - i <= MAX_SCAN
                and len(opt_at) >= 2
                and not any(_COMENT.match(p) for p in body)
                and opt_at == list(range(opt_at[0], opt_at[0] + len(opt_at)))
                and opt_at[-1] == len(body) - 1                 # nada depois da última alternativa
                and sum(len(p) for p in paragraphs[i:k]) <= MAX_CLEAN_CHARS
                and (k >= n or paragraphs[k].lstrip().startswith('#') or block_start(paragraphs[k], parse_source_label))
            )
            blocks.append({'i': i, 'j': k, 'st': st, 'kind': 'limpo' if clean else 'aberto', 'nopt': len(opt_at)})
            i = max(k, i + 1)
            continue
        stop = coment if coment is not None else end
        nopt = sum(1 for p in paragraphs[i + 1:stop] if _OPTION.match(p))
        blocks.append({'i': i, 'j': end + 1, 'st': st, 'kind': kind, 'nopt': nopt})
        i = end + 1
    return blocks


def block_text(paragraphs, block):
    """Texto que o gerador entende (numerado, com a etiqueta entre parênteses)."""
    num, label, body = block['st']
    head = f"{num if num is not None else 1}. ({label}) {body}".rstrip()
    tail = paragraphs[block['i'] + 1:block['j']]
    return '\n\n'.join([head] + tail)


def answer_at_end(paragraphs, block):
    """Resposta dita no fim do bloco ("... Gabarito letra B.")."""
    m = _GAB_LETTER_AT_END.search(paragraphs[block['j'] - 1].strip())
    return m.group(1).upper() if m else ''


def remove_blocks(paragraphs, blocks_to_drop):
    """Teoria sem os blocos dados e sem títulos que ficaram vazios."""
    drop = set()
    for b in blocks_to_drop:
        drop.update(range(b['i'], b['j']))
    kept = [p for idx, p in enumerate(paragraphs) if idx not in drop]
    changed = True
    while changed:
        changed = False
        out = []
        for idx, p in enumerate(kept):
            is_heading = p.lstrip().startswith('#')
            next_heading = idx + 1 >= len(kept) or kept[idx + 1].lstrip().startswith('#')
            if is_heading and next_heading and idx + 1 <= len(kept):
                # título sem conteúdo (último, ou seguido de outro título de nível igual/menor)
                if idx + 1 >= len(kept) or _level(kept[idx + 1]) <= _level(p):
                    changed = True
                    continue
            out.append(p)
        kept = out
    return '\n\n'.join(kept)


def _level(heading):
    m = re.match(r'^\s*(#+)', heading)
    return len(m.group(1)) if m else 99



MARKER = re.compile(r'^\[\[questao:([^\]\s]+)\]\]$')


def marker(key):
    return f'[[questao:{key}]]'


def replace_blocks_indexed(paragraphs, markers):
    """Como replace_blocks, mas devolve [(índice original do parágrafo, texto)]; o marcador herda
    o índice do primeiro parágrafo do bloco. Serve para chaves que não dependem de reordenações."""
    first = {}
    drop = set()
    for block, key in markers:
        first[block['i']] = key
        drop.update(range(block['i'], block['j']))
    out = []
    for idx, p in enumerate(paragraphs):
        if idx in first:
            out.append((idx, marker(first[idx])))
        elif idx not in drop:
            out.append((idx, p))
    return out


def replace_blocks(paragraphs, markers):
    """Teoria com cada bloco de `markers` ([(bloco, chave)]) trocado por um marcador.

    O título que ficaria sem nada embaixo continua, porque agora tem o marcador."""
    return '\n\n'.join(text for _, text in replace_blocks_indexed(paragraphs, markers))


def marker_keys(text):
    """Chaves citadas por marcadores num texto de aula (para conferência)."""
    keys = []
    for line in text.split('\n'):
        m = MARKER.match(line.strip())
        if m:
            keys.append(m.group(1))
    return keys
