"""Pareamento LISTA ↔ GABARITO: o gabarito é o primeiro DEPOIS da lista; sem depois, o último ANTES."""
import importlib.util, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
spec = importlib.util.spec_from_file_location('B', os.path.join(here, 'build-sefaz-pe-manifest.py'))
B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)

fails = []
def check(name, got, want):
    if got != want: fails.append(f'{name}: esperado {want!r}, veio {got!r}')

def lesson(lists, gabs, list_orders, gab_orders):
    return {'title':'Aula 1','lesson_title':'Aula 1','theory':'','list_blocks':lists,'comment_blocks':[],
            'gab_blocks':gabs,'list_orders':list_orders,'gab_orders':gab_orders}
Q = '1. (FGV/2020) Qual a correta?\n\na) um.\nb) dois.\nc) três.'
L = ('LISTA DE QUESTÕES', Q)
def answers(ls):
    return [q['answer'] for q in B.build_questions(ls,1,1,'Disciplina')]

# Havia um GABARITO de outra seção antes da lista; o dela vem depois.
check('primeiro depois', answers(lesson([L],[('GABARITO','1. LETRA A'),('GABARITO','1. LETRA C')],[4],[2,5])), ['C'])
# Sem GABARITO depois, o último de antes é o dela.
check('último antes quando não há depois', answers(lesson([L],[('GABARITO','1. LETRA A')],[5],[2])), ['A'])
# Listas que compartilham o mesmo GABARITO (os números continuam de uma para a outra).
L2 = ('LISTA DE QUESTÕES', '1. (FGV/2020) Outra?\n\na) x.\nb) y.\nc) z.')
check('gabarito compartilhado', answers(lesson([L,L2],[('GABARITO','1. LETRA C')],[1,3],[5])), ['C','C'])
# O GABARITO antes não pode “vazar” para a lista anterior.
check('não usa o de antes quando há um depois', answers(lesson([L],[('GABARITO','1. LETRA B'),('GABARITO','1. LETRA A')],[4],[3,5])), ['A'])

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)

# Questão NOVA de lista com texto quebrado não entra; a antiga continua (não queremos arquivar em massa).
check('nova com a questão seguinte colada', B.unusable_new_list_statement('O auditor externo\n\n(A) pode.\n\n2. (FCC / TRE-PR / 2017) Outra coisa.'), True)
check('nova com alternativas repetidas no enunciado', B.unusable_new_list_statement('Sobre o tema, assinale:\n\na) um.\n\nb) dois.'), True)
check('nova que depende de imagem/tabela ausente', B.unusable_new_list_statement('Considere a imagem abaixo e responda.'), True)
check('nova limpa', B.unusable_new_list_statement('Requisitos funcionais são restrições sobre as funções do sistema.'), False)
check('antiga com texto quebrado não é filtrada', B.unusable_new_list_statement('Considere a tabela:\n\n2. (FCC / 2020) Outra questão.'), True)

# Chaves existentes: só serve para saber o que é "novo".
import tempfile, json
tmp=tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8')
json.dump({'subjects':[{'lessons':[{'questions':[{'key':'sefaz-pe:01:01:1:1:1'}]}]}]}, tmp); tmp.close()
old=B.OUT; B.OUT=tmp.name
try: check('lê as chaves da carga anterior', B.load_baseline_keys(), {'sefaz-pe:01:01:1:1:1'})
finally: B.OUT=old; os.unlink(tmp.name)

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('filtro de questões novas e linha de base: todos os casos passaram')
