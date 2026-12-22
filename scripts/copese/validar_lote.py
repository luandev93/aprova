#!/usr/bin/env python3
"""Confere um lote comentado da COPESE. Uso: python3 scripts/copese/validar_lote.py 01
Sai com código 1 se houver erro. Não muda nada."""
import json, sys, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = os.path.join(ROOT, 'content', 'copese-acs')
num = int(sys.argv[1])
lote = json.load(open(os.path.join(BASE, 'lotes', f'lote-{num:02d}.json')))
orig = {q['id']: q for q in json.load(open(os.path.join(BASE, 'questoes-copese.json')))}
man = json.load(open(os.path.join(ROOT, 'content', 'acs-trindade-pe-2026-v3.json')))
keys = {}
for si, code in ((2, 'CP'), (3, 'SP'), (1, 'INF'), (0, 'LP')):
    s = man['subjects'][si]
    lessons = {L['topic_keys'][0] for L in s['lessons']}
    keys[code] = (lessons, {t['key']: t.get('parent_key') for t in s['topics']})
erros, avisos = [], []
for q in lote['questoes']:
    i, p, o = q['id'], q['preencher'], orig.get(q['id'])
    E = lambda m: erros.append(f'{i}: {m}')
    if o is None: E('id desconhecido'); continue
    if q['statement'] != o['statement'] or q['options'] != o['options'] or q['gabarito'] != o['gabarito']:
        E('enunciado, alternativas ou gabarito foram alterados (não pode)')
    g = o['gabarito']; ex = p.get('explanation', '').strip()
    if not ex: E('sem comentário'); continue
    if not ex.startswith(f'**Gabarito: letra {g}.**'): E(f'deve começar com **Gabarito: letra {g}.**')
    if len(re.findall(r'Gabarito: letra', ex)) != 1: E('"Gabarito: letra" aparece mais de uma vez')
    m = re.search(r'### Regra\n(.+?)(\n### |\Z)', ex, re.S)
    if not m: E('falta "### Regra"')
    elif len(m.group(1).strip()) < 120: E('regra curta demais (explique o porquê)')
    if '### Análise das alternativas' not in ex: E('falta "### Análise das alternativas"')
    for opt in o['options']:
        L = opt['letter']
        mm = re.search(r'^- \*\*' + L + r'\)\*\* (.+)$', ex, re.M)
        if not mm: E(f'alternativa {L} não analisada (linha "- **{L})** ...")'); continue
        if len(mm.group(1)) < 25: E(f'análise da alternativa {L} curta demais')
        if L == g and not re.search(r'corret|certa|gabarito', mm.group(1), re.I) and not re.search(r'INCORRET|EXCETO|ERRAD|FALS', o['statement']):
            avisos.append(f'{i}: a linha da letra {L} (gabarito) não diz que é a resposta')
    for h in re.findall(r'^### (.+)$', ex, re.M):
        if h not in ('Regra', 'Análise das alternativas', 'Macete e dicas'): E(f'título fora do padrão: ### {h}')
    if len(ex) > 4500: E('comentário longo demais (> 4500 caracteres)')
    if re.search(r'estrat[eé]gia concursos|gran cursos|qconcursos|tec concursos|direção concursos', ex, re.I): E('cita cursinho/site comercial')
    mat = p.get('materia')
    if mat not in keys: E('materia deve ser CP, SP, INF ou LP'); continue
    lessons, tops = keys[mat]
    if p.get('lesson_key') not in lessons: E(f'lesson_key inválida para {mat}')
    tk = p.get('topic_keys') or []
    if not tk or tk[0] != p.get('lesson_key'): E('topic_keys deve começar pela lesson_key')
    for t in tk[1:]:
        if tops.get(t) != p.get('lesson_key'): E(f'subassunto {t} não pertence à aula {p.get("lesson_key")}')
    if p.get('difficulty') not in ('FACIL', 'MEDIO', 'DIFICIL'): E('difficulty deve ser FACIL, MEDIO ou DIFICIL')
    if lote.get('disciplina') == 'LP' and 'precisa_texto_base' in (q.get('flags') or []) and not (q.get('texto_base') or '').strip():
        E('questão de LP com texto-base obrigatório e sem texto_base')
    if p.get('observacao'): avisos.append(f'{i}: observação: {p["observacao"][:160]}')
print(f'Lote {num:02d}: {len(lote["questoes"])} questões, {len(erros)} erros, {len(avisos)} avisos')
for e in erros: print('ERRO', e)
for a in avisos: print('AVISO', a)
sys.exit(1 if erros else 0)
