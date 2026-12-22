#!/usr/bin/env python3
"""Gera o próximo lote de questões COPESE para comentar.
Uso: python3 scripts/copese/gerar_lote.py <numero> <disciplina CP|SP|LP|INF|ACE> [tamanho=40]
Pega só questões com gabarito DEFINITIVO, sem problema de extração, ainda fora de lotes."""
import json, sys, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = os.path.join(ROOT, 'content', 'copese-acs')
num, disc = int(sys.argv[1]), sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 40
BLOCK = {'anulada', 'alternativa_quebrada', 'gabarito_fora_das_alternativas', 'enunciado_curto', 'texto_corrompido', 'fora_do_edital', 'imagem_faltando'}
qs = json.load(open(os.path.join(BASE, 'questoes-copese.json')))
used = set()
for f in glob.glob(os.path.join(BASE, 'lotes', 'lote-*.json')):
    used |= {q['id'] for q in json.load(open(f))['questoes']}
cand = [q for q in qs if q['disciplina'] == disc and q['gabarito'] and q['gabarito_tipo'] == 'definitivo'
        and not BLOCK & set(q['flags']) and q['id'] not in used]
cand.sort(key=lambda q: (-q['ano'], q['certame'], q['numero']))
textos = json.load(open(os.path.join(BASE, 'textos-base-lp.json'))).get('textos', {})
def texto_base(q):
    if disc != 'LP': return ''
    e = textos.get(q['certame'], {})
    n = q['numero']
    groups = e.get('textos') or ([e] if 'texto_base' in e else [])
    for g in groups:
        rng = g.get('questoes','')
        m = __import__('re').match(r'(\d+)-(\d+)$', rng)
        if m and int(m.group(1)) <= n <= int(m.group(2)):
            return g.get('texto_base','')
    return ''
lote = []
for q in cand[:size]:
    item = {k: q[k] for k in ('id', 'banca', 'orgao', 'ano', 'cargo', 'numero', 'disciplina', 'gabarito', 'statement', 'options', 'fonte_pdf', 'flags')}
    item['texto_base'] = texto_base(q)
    item['preencher'] = {'materia': '', 'lesson_key': '', 'topic_keys': [], 'difficulty': '', 'explanation': '', 'observacao': ''}
    lote.append(item)
out = os.path.join(BASE, 'lotes', f'lote-{num:02d}.json')
json.dump({'lote': num, 'disciplina': disc, 'status': 'aguardando_comentarios', 'questoes': lote}, open(out, 'w'), ensure_ascii=False, indent=1)
print(out, len(lote), 'questões; restam', len(cand) - len(lote), 'em', disc)
