"""Testes das correções declaradas: python3 content/tools/test_sefaz_overrides.py"""
import importlib.util, json, os, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
spec = importlib.util.spec_from_file_location('B', os.path.join(here, 'build-sefaz-pe-manifest.py'))
B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)

fails = []
def check(name, got, want):
    if got != want: fails.append(f'{name}: esperado {want!r}, veio {got!r}')

def q(key, stmt, correct=1, n=3):
    return {'key': key, 'statement': stmt, 'explanation': 'Comentário.', 'options': [{'position': i + 1, 'body': f'op{i + 1}', 'is_correct': i + 1 == correct} for i in range(n)]}
def payload():
    return {'subjects': [{'lessons': [{'content_markdown': 'Teoria.\n\n[[questao:k3]]\n\nMais teoria.\n\n[[questao:k1]]',
        'questions': [q('k1', 'Enunciado um'), q('k2', 'Enunciado dois'), q('k3', 'Enunciado três')]}]}]}
def run(items):
    tmp = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8')
    json.dump({'items': items}, tmp); tmp.close()
    B.OVERRIDES_FILE = tmp.name
    p = payload(); done = B.apply_overrides(p); os.unlink(tmp.name)
    return p, dict(done)
correct = lambda qq: [o['position'] for o in qq['options'] if o['is_correct']]
h = B.statement_hash

p, done = run([{'key': 'k1', 'hash': h('Enunciado um'), 'action': 'set_answer', 'answer_position': 3}])
check('troca o gabarito', correct(p['subjects'][0]['lessons'][0]['questions'][0]), [3])
check('só uma alternativa correta', sum(o['is_correct'] for o in p['subjects'][0]['lessons'][0]['questions'][0]['options']), 1)
check('contador', done, {'gabarito trocado': 1})

p, done = run([{'key': 'k1', 'hash': h('Outro enunciado'), 'action': 'set_answer', 'answer_position': 3}])
check('hash diferente: ignora e não troca', (correct(p['subjects'][0]['lessons'][0]['questions'][0]), done), ([1], {'ignorada: enunciado mudou': 1}))

p, done = run([{'key': 'k1', 'hash': h('Enunciado um'), 'action': 'set_answer', 'answer_position': 9}])
check('posição inválida: ignora', (correct(p['subjects'][0]['lessons'][0]['questions'][0]), done), ([1], {'ignorada: posição inválida': 1}))

p, done = run([{'key': 'k2', 'hash': h('Enunciado dois'), 'note': 'A norma foi alterada; confira o texto vigente.'}])
ex = p['subjects'][0]['lessons'][0]['questions'][1]['explanation']
check('aviso no fim do comentário', ex, 'Comentário.\n\n> **Atenção:** A norma foi alterada; confira o texto vigente.')
check('o aviso não troca o gabarito', correct(p['subjects'][0]['lessons'][0]['questions'][1]), [1])

p, done = run([{'key': 'k3', 'hash': h('Enunciado três'), 'action': 'drop'}])
les = p['subjects'][0]['lessons'][0]
check('retira a questão', [x['key'] for x in les['questions']], ['k1', 'k2'])
check('e o marcador dela no texto (o de outra fica)', les['content_markdown'], 'Teoria.\n\nMais teoria.\n\n[[questao:k1]]')
check('contador da retirada', done, {'retirada': 1})

p, done = run([])
check('sem correções: nada muda', (len(p['subjects'][0]['lessons'][0]['questions']), done), (3, {}))

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('correções declaradas: todos os casos passaram')
