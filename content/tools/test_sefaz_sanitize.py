"""Testes do saneador do módulo SEFAZ PE: python3 content/tools/test_sefaz_sanitize.py"""
import hashlib, os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sefaz_sanitize as S

fails = []
def check(name, got, want):
    if got != want:
        fails.append(f'{name}: esperado {want!r}, veio {got!r}')

t = S.sanitize_text
check('etiqueta com nome antes', t('1. (Prof. Herbert Almeida - Inédita) A Lei...'), '1. (Inédita) A Lei...')
check('etiqueta com nome depois', t('(Inédita – Prof. Paolla Ramos) O SPED'), '(Inédita) O SPED')
check('etiqueta com marca', t('9. (QUESTÃO INÉDITA / ESTRATÉGIA CONCURSOS / 2021)'), '9. (QUESTÃO INÉDITA / 2021)')
check('elaborada pelo prof', t('11. (2021/INÉDITA/ELABORADA PELO PROF. RENAN ARAUJO)'), '11. (2021/INÉDITA)')
check('rótulo de fonte', S.clean_label('Inédita – Prof. Paolla Ramos'), 'Inédita')
check('alunos do curso', t('um grupo de 220 alunos do Estratégia Concursos:'), 'um grupo de 220 alunos de um curso preparatório:')
check('tabela SQL', t('TABELA ALUNO_ESTRATEGIA'), 'TABELA ALUNO_CURSO')
check('nome de exemplo', t('DIEGO CARVALHO 111.111.111-11'), 'CARLOS MENDES 111.111.111-11')
check('autor acadêmico preservado', t('Segundo o Prof. Eliseu Martins, o custo é...'), 'Segundo o Prof. Eliseu Martins, o custo é...')
check('"estratégia" comum preservada', t('definir a Estratégia Global de auditoria'), 'definir a Estratégia Global de auditoria')
check('vocativo', t('“Tá bom Da Rocha, e como vou saber?”'), '“Tá bom professor, e como vou saber?”')
check('fórum', t('Uma dúvida muito comum que eu recebo no fórum de dúvidas trata de'), 'Uma dúvida muito comum trata de')
check('título de disciplina', S.SUBJECT_TITLES['Contabilidade Geral — Prof. Gilmar Possati'], 'Contabilidade Geral — Parte 1')

old = 'Oi, pessoal! O Professor Diego é flamenguista e o Professor Renato é vascaíno.'
new = 'Oi, pessoal! O Professor Marcos é flamenguista e o Professor Roberto é vascaíno.'
out = t(f'{old} {hashlib.md5(old.encode()).hexdigest()} (32 caracteres)', is_lesson=True)
check('hash recalculado', out, f'{new} {hashlib.md5(new.encode()).hexdigest()} (32 caracteres)')

lesson = 'Texto.\n\nUm abraço!\n\nProfessor Celso Natale\n\n### Próximo\n\nConteúdo.'
check('assinatura removida', t(lesson, is_lesson=True), 'Texto.\n\n### Próximo\n\nConteúdo.')
check('"/Serviços" não é perfil', t('A\n\n/Serviços\n\nB', is_lesson=True), 'A\n\n/Serviços\n\nB')

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('saneador: todos os casos passaram')
