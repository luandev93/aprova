"""Testes do extrator de questões soltas: python3 content/tools/test_sefaz_inline.py"""
import importlib.util, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import sefaz_inline as I
spec = importlib.util.spec_from_file_location('B', os.path.join(here, 'build-sefaz-pe-manifest.py'))
B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)
psl = B.parse_source_label

fails = []
def check(name, got, want):
    if got != want:
        fails.append(f'{name}: esperado {want!r}, veio {got!r}')

start = lambda t: I.block_start(t, psl)
# começos válidos
check('etiqueta entre parênteses', start('(FGV/2022/TRT13) Assinale a correta.') is not None, True)
check('número + parênteses', start('42. (FCC – TRT 20/2016) Em julgamento do STF') is not None, True)
check('número + etiqueta sem parênteses', start('4. FCC - TM (MPE PB)/MPE PB/Sem Especialidade/2023 - ADAPTADA') is not None, True)
check('inédita', start('(Inédita) A lei diz isso.') is not None, True)
# o que NÃO é questão
check('nota de rodapé não é questão', start('51 No mesmo sentido, no STF: MS 29910 AgR (2ª Turma, j. 21/6/2011); RMS 33198.'), None)
check('título não é questão', start('### (FGV/2022) Questões'), None)
check('legislação entre parênteses', start('(Redação dada pela Lei nº 7.798, de 1989) texto'), None)
check('parágrafo comum', start('O poder disciplinar alcança todos os servidores.'), None)

def lesson(*paras): return list(paras)
# bloco fechado por "Gabarito:"
p = lesson('Teoria antes.', '1. (FCC/TRT/2016) Qual a correta?', 'a) um.', 'b) dois.', 'Comentário:', 'Porque sim.', 'Gabarito: alternativa B.', 'Teoria depois.')
blocks = I.find_blocks(p, psl)
check('um bloco', len(blocks), 1)
check('fechado por gabarito', (blocks[0]['kind'], blocks[0]['i'], blocks[0]['j'], blocks[0]['nopt']), ('gab', 1, 7, 2))
check('texto do bloco numerado', I.block_text(p, blocks[0]).startswith('1. (FCC/TRT/2016) Qual a correta?'), True)
check('teoria preservada', I.remove_blocks(p, blocks), 'Teoria antes.\n\nTeoria depois.')

# "Gabarito letra B." no fim do parágrafo
p = lesson('(TRT 6ª REGIÃO / 2018)', 'A frase está na voz passiva.', 'a) x', 'b) y', 'Comentários:', 'Explicação. Gabarito letra B.')
b = I.find_blocks(p, psl)
check('fecha com gabarito no fim do parágrafo', b[0]['kind'], 'gab')
check('resposta lida do fim', I.answer_at_end(p, b[0]), 'B')

# Certo/Errado fechado pelo veredito do comentário
p = lesson('(TJ-AL – 2015) A afirmação X vale.', 'Comentários:', 'Explicação.', 'Questão errada.', 'Mais teoria.')
b = I.find_blocks(p, psl)
check('fecha com veredito', (b[0]['kind'], b[0]['j']), ('vered', 4))

# sem fim explícito: NÃO extrai (fica na aula)
p = lesson('(PGE-RJ – 2022) Compete ao CNJ controlar.', 'Texto explicativo sem marcador.', '(MPU – 2018) Outra questão.')
b = I.find_blocks(p, psl)
check('sem fim explícito é "aberto"', [x['kind'] for x in b], ['aberto', 'aberto'])
# o rodapé não vira início e não engole a teoria
p = lesson('1. (FCC/TRT/2016) Q?', 'a) x', 'b) y', 'Gabarito: A', '51 No mesmo sentido, no STF: MS 29910 (2011).', 'Teoria que deve ficar.')
b = I.find_blocks(p, psl)
check('rodapé fica fora do bloco', (len(b), b[0]['j']), (1, 4))
check('rodapé e teoria sobrevivem', I.remove_blocks(p, b), '51 No mesmo sentido, no STF: MS 29910 (2011).\n\nTeoria que deve ficar.')

# título que ficou sem conteúdo some; título com conteúdo fica
p = lesson('## Aula', 'Texto.', '### QUESTÕES PARA FIXAÇÃO', '1. (FCC/TRT/2016) Q?', 'a) x', 'b) y', 'Gabarito: A', '### Outro', 'Conteúdo.')
b = I.find_blocks(p, psl)
check('título vazio removido', I.remove_blocks(p, b), '## Aula\n\nTexto.\n\n### Outro\n\nConteúdo.')

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('extrator de questões soltas: todos os casos passaram')
