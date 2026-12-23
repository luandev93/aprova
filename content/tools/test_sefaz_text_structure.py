"""Testes da validação das decisões de limites: python3 content/tools/test_sefaz_text_structure.py"""
import importlib.util, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import sefaz_inline as I
import sefaz_text_structure as T
spec = importlib.util.spec_from_file_location('B', os.path.join(here, 'build-sefaz-pe-manifest.py'))
B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)
psl, split = B.parse_source_label, B.split_inline_options

fails = []
def check(name, got, want):
    if got != want: fails.append(f'{name}: esperado {want!r}, veio {got!r}')

def blk(paras):
    return {'paras': paras, 'st': I.block_start(paras[0], psl)}

MC = ['(FGV/2022/TRT13) Qual a correta sobre o poder de polícia?', 'a) É indelegável.', 'b) É delegável a pessoas jurídicas de direito privado.', 'c) Só vale para a União.',
      'Comentários:', 'A banca cobra a possibilidade de delegação.', 'Gabarito é a letra B.', 'Agora vamos ao próximo assunto: os poderes da Administração.']
# ---- múltipla escolha com alternativas em parágrafos, comentário e teoria depois
d = {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3},
     'comment': {'first': 4, 'last': 6, 'marker_in_paragraph': False}, 'end': 6, 'answer': 'B'}
q, why = T.build_from_decision(blk(MC), d, split)
check('mc aceita', why, None)
check('mc enunciado', q['statement'], 'Qual a correta sobre o poder de polícia?')
check('mc alternativas', q['options'], ['É indelegável.', 'É delegável a pessoas jurídicas de direito privado.', 'Só vale para a União.'])
check('mc comentário sem o marcador', q['comment'], 'A banca cobra a possibilidade de delegação.\n\nGabarito é a letra B.')
check('mc consumiu 7 parágrafos (a teoria depois fica)', q['taken'], 7)
check('mc resposta', q['answer'], 'B')
# ---- resposta fora das alternativas vira None (precisa de nova decisão)
q, _ = T.build_from_decision(blk(MC), dict(d, answer='E'), split); check('resposta inexistente', q['answer'], None)
# ---- limites inválidos
for name, bad in {
    'fim além do bloco': dict(d, end=99),
    'alternativas não começam depois do enunciado': dict(d, options={'mode': 'paragraphs', 'first': 2, 'last': 3}),
    'fim diferente do fim do comentário': dict(d, end=5),
    'comentário no lugar errado': dict(d, comment={'first': 5, 'last': 6, 'marker_in_paragraph': False}),
    'veredito inválido': dict(d, verdict='talvez'),
}.items():
    q, why = T.build_from_decision(blk(MC), bad, split); check('recusa: ' + name, (q, bool(why)), (None, True))
# ---- alternativas fora de sequência
bad = ['(FGV/2022/TRT13) Qual a correta?', 'a) um.', 'c) três.', 'd) quatro.']
q, why = T.build_from_decision(blk(bad), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3}, 'comment': None, 'end': 3, 'answer': 'A'}, split)
check('alternativas fora de sequência recusadas', (q, why), (None, 'alternativa fora de sequência'))
# ---- pergunta e comentário no MESMO parágrafo
ONE = ['(TCE/PA – 2016) O princípio de não repúdio impede que o autor negue a assinatura de um documento. Comentários: Está correto: o não repúdio garante a autoria. Gabarito: Certo.']
q, why = T.build_from_decision(blk(ONE), {'verdict': 'ce', 'statement_end': 0, 'options': {'mode': 'none'}, 'comment': {'first': 0, 'last': 0, 'marker_in_paragraph': True}, 'end': 0, 'answer': 'CERTO'}, split)
check('um parágrafo: aceita', why, None)
check('um parágrafo: enunciado corta no marcador', q['statement'], 'O princípio de não repúdio impede que o autor negue a assinatura de um documento.')
check('um parágrafo: comentário começa depois do marcador', q['comment'], 'Está correto: o não repúdio garante a autoria. Gabarito: Certo.')
check('um parágrafo: Certo/Errado', (q['kind'], q['options'], q['answer']), ('ce', [], 'CERTO'))
# ---- alternativas na mesma linha do enunciado
INL = ['(FCC/TRT/2016) A base de mensuração adotada foi a do a) custo corrente b) custo histórico c) valor justo d) valor presente e) valor realizável', 'Comentários:', 'É o custo histórico.']
q, why = T.build_from_decision(blk(INL), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'inline'}, 'comment': {'first': 1, 'last': 2, 'marker_in_paragraph': False}, 'end': 2, 'answer': 'B'}, split)
check('inline aceita', why, None)
check('inline alternativas', [o for o in q['options']], ['custo corrente', 'custo histórico', 'valor justo', 'valor presente', 'valor realizável'])
check('inline enunciado', q['statement'], 'A base de mensuração adotada foi a do')
# ---- Certo/Errado em dois parágrafos, sem comentário; "skip"
CE = ['26. (CESPE – TCE RJ – 2021)', 'Com relação aos relatórios de auditoria, julgue o item a seguir.', 'O auditor deve modificar a opinião se não obtiver evidência apropriada e suficiente.']
q, why = T.build_from_decision(blk(CE), {'verdict': 'ce', 'statement_end': 2, 'options': {'mode': 'none'}, 'comment': None, 'end': 2, 'answer': 'ERRADO'}, split)
check('ce em parágrafos', (why, q['answer'], q['taken']), (None, 'ERRADO', 3))
check('ce sem enunciado no 1º parágrafo une os demais', q['statement'], 'Com relação aos relatórios de auditoria, julgue o item a seguir.\n\nO auditor deve modificar a opinião se não obtiver evidência apropriada e suficiente.')
q, why = T.build_from_decision(blk(CE), {'verdict': 'skip'}, split); check('skip', (q, bool(why)), (None, True))
q, why = T.build_from_decision(blk(CE), {'verdict': 'ce', 'statement_end': 2, 'options': {'mode': 'paragraphs', 'first': 3, 'last': 4}, 'comment': None, 'end': 2, 'answer': 'CERTO'}, split)
check('ce com alternativas recusado', q, None)
# ---- título dentro da questão e comentário gigante são recusados
q, why = T.build_from_decision(blk(['(FGV/2022/TRT13) Qual a correta?', 'a) um.', 'b) dois.', 'Comentário:', '### Novo assunto']), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 2}, 'comment': {'first': 3, 'last': 4, 'marker_in_paragraph': False}, 'end': 4, 'answer': 'A'}, split)
check('título dentro do comentário', (q, why), (None, 'título dentro da questão'))
q, why = T.build_from_decision(blk(['(FGV/2022/TRT13) Qual a correta?', 'a) um.', 'b) dois.', 'Comentário:', 'x' * 9000]), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 2}, 'comment': {'first': 3, 'last': 4, 'marker_in_paragraph': False}, 'end': 4, 'answer': 'A'}, split)
check('comentário gigante', (q, why), (None, 'comentário longo demais'))
# ---- comentário começa DENTRO da última alternativa ("e) herança. ____ Comentários: …")
LASTOPT = ['(TCE/ES – 2013) O conjunto de operações que envolve seleção e projeção é denominado:', 'a) mapeamento de cardinalidades.', 'b) álgebra relacional.', 'c) herança. _______________________ Comentários: É a álgebra relacional (Letra B)', 'Gabarito: B', 'Teoria seguinte da aula.']
q, why = T.build_from_decision(blk(LASTOPT), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3}, 'comment': {'first': 3, 'last': 4, 'marker_in_paragraph': True}, 'end': 4, 'answer': 'B'}, split)
check('marcador na última alternativa: aceita', why, None)
check('última alternativa sem a régua de sublinhados', q['options'], ['mapeamento de cardinalidades.', 'álgebra relacional.', 'herança.'])
check('comentário começa depois do marcador', q['comment'], 'É a álgebra relacional (Letra B)\n\nGabarito: B')
check('a teoria depois fica fora', q['taken'], 5)
q, why = T.build_from_decision(blk(LASTOPT), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3}, 'comment': {'first': 2, 'last': 4, 'marker_in_paragraph': True}, 'end': 4, 'answer': 'B'}, split)
check('marcador declarado em parágrafo errado é recusado', (q, bool(why)), (None, True))

# ---- blocos candidatos: param em título, marcador e próxima questão; índice original preservado
items = [(0, 'Teoria.'), (1, '(FGV/2022/TRT13) Q1?'), (2, 'a) x'), (3, 'b) y'), (7, '[[questao:k]]'), (8, '(FCC/TRT/2016) Q2?'), (9, 'a) x'), (10, '### Título'), (11, 'Mais teoria.')]
bl = T.candidate_blocks(items, psl)
check('candidatos', [(b['pos'], b['end'], b['orig_i']) for b in bl], [(1, 4, 1), (5, 7, 8)])
check('id do bloco', T.block_id(1, 2, bl[0]), '01:02:t:1:2')

# ---- alternativa a) colada no fim do enunciado; b), c)... em parágrafos
INA = ['(SEFAZ RS / 2019) A continuidade operacional é aspecto relevante para a opinião. Considerando isso, é correto afirmar que a) o auditor deve ignorar o risco.', 'b) o auditor deve avaliar a capacidade de continuar operando.', 'c) a administração decide sozinha.', 'Comentários:', 'Letra B.', 'Teoria seguinte.']
q, why = T.build_from_decision(blk(INA), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'inline_a', 'first': 1, 'last': 2}, 'comment': {'first': 3, 'last': 4, 'marker_in_paragraph': False}, 'end': 4, 'answer': 'B'}, split)
check('inline_a aceita', why, None)
check('inline_a alternativas', q['options'], ['o auditor deve ignorar o risco.', 'o auditor deve avaliar a capacidade de continuar operando.', 'a administração decide sozinha.'])
check('inline_a enunciado sem a alternativa', q['statement'], 'A continuidade operacional é aspecto relevante para a opinião. Considerando isso, é correto afirmar que')
check('inline_a consumiu 5 parágrafos', q['taken'], 5)
q, why = T.build_from_decision(blk(INA), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'inline_a', 'first': 2, 'last': 2}, 'comment': None, 'end': 2, 'answer': 'B'}, split)
check('inline_a com alternativas fora de posição é recusada', (q, bool(why)), (None, True))
q, why = T.build_from_decision(blk(INA), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'inline_a', 'first': 1, 'last': 1}, 'comment': None, 'end': 1, 'answer': 'B'}, split)
check('inline_a: a) + b) são 2 alternativas válidas', (why, q['options'][1]), (None, 'o auditor deve avaliar a capacidade de continuar operando.'))

# ---- alternativas sem parêntese ("A R$ 315.000,00"), só em maiúscula e sem misturar estilos
BARE = ['(FCC/TRT/2016) O custo total foi de:', 'A R$ 315.000,00', 'B R$ 160.000,00', 'C R$ 125.000,00', 'Comentários:', 'Letra B.']
q, why = T.build_from_decision(blk(BARE), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3}, 'comment': {'first': 4, 'last': 5, 'marker_in_paragraph': False}, 'end': 5, 'answer': 'B'}, split)
check('alternativas sem parêntese aceitas', (why, q['options'] if q else None), (None, ['R$ 315.000,00', 'R$ 160.000,00', 'R$ 125.000,00']))
MIXED = ['(FCC/TRT/2016) O custo total foi de:', 'a) um', 'B dois', 'C três']
q, why = T.build_from_decision(blk(MIXED), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 3}, 'comment': None, 'end': 3, 'answer': 'B'}, split)
check('estilos misturados recusados', (q, why), (None, 'alternativa fora de sequência'))
LOWER = ['(FCC/TRT/2016) O custo total foi de:', 'a um', 'b dois']
q, why = T.build_from_decision(blk(LOWER), {'verdict': 'mc', 'statement_end': 0, 'options': {'mode': 'paragraphs', 'first': 1, 'last': 2}, 'comment': None, 'end': 2, 'answer': 'B'}, split)
check('minúscula sem parêntese recusada', (q, why), (None, 'alternativa fora de sequência'))

# ---- detecção ampla: siglas fora da lista da etapa 1 ("PREF. CIDADE", CNJ, EBSERH, AL-MG…)
for lab in ['(PREF. CARIACICA–ES / 2020)', '(CNJ - 2013) Sobre o tema:', '14. (EBSERH – Contador – 2018) Assinale:', '(AL-MG – 2023)', '(CONTADOR/MTE/2014) Em relação']:
    check('início amplo: ' + lab, T.start_of(lab, psl) is not None, True)
for lab in ['(Lei 8.666/1993) texto da lei', '(art. 5º, CF/88, 2020)', 'Texto normal sobre 2020 e outros temas.', '(sem ano nenhum)', '(João e Maria, 2020)']:
    check('não é início: ' + lab, T.start_of(lab, psl), None)
check('a detecção da etapa 1 continua estreita (chaves publicadas)', I.block_start('(PREF. CARIACICA–ES / 2020)', psl), None)
if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('estrutura de questões em texto: todos os casos passaram')
