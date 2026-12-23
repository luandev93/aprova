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

# ---- bloco "limpo": só enunciado e alternativas, até a próxima questão ----
p = lesson('(FCC/TRT/2016) Qual a correta?', 'a) um.', 'b) dois.', 'c) três.', '2. (FCC/TRT/2017) Outra?', 'a) x', 'b) y', 'Gabarito: A')
b = I.find_blocks(p, psl)
check('limpo: primeiro bloco', (b[0]['kind'], b[0]['i'], b[0]['j']), ('limpo', 0, 4))
check('limpo: o seguinte, fechado por gabarito', b[1]['kind'], 'gab')
# alternativas + texto depois (poderia ser teoria): NÃO é limpo
p = lesson('(FCC/TRT/2016) Qual a correta?', 'a) um.', 'b) dois.', 'Agora, passando ao próximo assunto, veremos o conceito de autarquia.', '(FCC/TRT/2017) Outra?', 'a) x', 'b) y', 'Gabarito: A')
check('texto depois das alternativas não é limpo', I.find_blocks(p, psl)[0]['kind'], 'aberto')
# com "Comentário:" e sem fim explícito: NÃO é limpo (o que vem depois pode ser teoria)
p = lesson('(FCC/TRT/2016) Qual a correta?', 'a) um.', 'b) dois.', 'Comentário:', 'Porque sim.', 'Teoria que continua depois.', '### Próximo título')
check('comentário sem fim explícito não é limpo', I.find_blocks(p, psl)[0]['kind'], 'aberto')
# só uma alternativa: não é questão
p = lesson('(FCC/TRT/2016) Qual?', 'a) única.', '### Título')
check('uma alternativa só não é limpo', I.find_blocks(p, psl)[0]['kind'], 'aberto')

# ---- "Gabarito 🡪 C" fecha bloco que antes era aberto ----
p = lesson('(FUNDATEC/Auditor Fiscal/RS/2009) Em relação ao custeio:', 'a) um.', 'b) dois.', 'Gabarito 🡪 B', 'Texto seguinte da aula.', '(FCC/TRT/2016) Outra?', 'a) x', 'b) y', 'Gabarito: A')
b = I.find_blocks(p, psl)
check('seta fecha o bloco', (b[0]['kind'], b[0]['j']), ('gab', 4))
check('o bloco seguinte continua na mesma posição', (b[1]['i'], b[1]['kind']), (5, 'gab'))

# ---- marcador no lugar do bloco ----
p = lesson('Teoria antes.', '1. (FCC/TRT/2016) Qual a correta?', 'a) um.', 'b) dois.', 'Gabarito: B', 'Teoria depois.')
b = I.find_blocks(p, psl)
out = I.replace_blocks(p, [(b[0], 'sefaz-pe:01:02:i:1:1')])
check('marcador no lugar do bloco', out, 'Teoria antes.\n\n[[questao:sefaz-pe:01:02:i:1:1]]\n\nTeoria depois.')
check('marker_keys lê de volta', I.marker_keys(out), ['sefaz-pe:01:02:i:1:1'])
check('título com marcador embaixo não some', I.replace_blocks(lesson('### Questões', '1. (FCC/TRT/2016) Q?', 'a) x', 'b) y', 'Gabarito: A'), [(I.find_blocks(lesson('### Questões', '1. (FCC/TRT/2016) Q?', 'a) x', 'b) y', 'Gabarito: A'), psl)[0], 'k')]), '### Questões\n\n[[questao:k]]')

if fails:
    print('FALHAS:\n  ' + '\n  '.join(fails)); sys.exit(1)
print('extrator de questões soltas: todos os casos passaram')
