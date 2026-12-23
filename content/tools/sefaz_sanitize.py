"""Saneamento do conteúdo do módulo SEFAZ PE.

O material de origem vem de um curso preparatório e traz a marca, os nomes dos
professores, apresentações, despedidas e exemplos montados em torno deles.
Nada disso pode aparecer para o aluno. Este módulo remove ou neutraliza esses
trechos de forma determinística (regras explícitas, com contadores) e deixa o
resto do texto, incluindo citações doutrinárias de autores acadêmicos, intacto.

Uso: sanitize_manifest(payload) altera o manifesto in-place e devolve um
relatório {regra: ocorrências}.
"""
import hashlib
import re
from collections import Counter

# Equipe do curso de origem (nomes que NÃO podem aparecer).
_NAMES = (
    r'Herbert\s+Almeida|Paolla(?:\s+Ramos)?|Renan\s+Ara[uú]jo|Ricardo\s+Vale|Celso\s+Natale|'
    r'Cadu\s+Carrilho|Eduardo\s+[Dd]a\s+[Rr]ocha|Rafael\s+Rocha|Patr[ií]cia\s+Manzato|'
    r'J[uú]lio\s+Cardozo|Gilmar\s+Possati|Luciano\s+Rosa|Silvio\s+Sande|Diego\s+Carvalho|'
    r'Renato\s+da\s+Costa|Adriana\s+Figueiredo'
)
_PROF = r'(?:Prof(?:essor(?:a)?|ª)?\.?\s+|Profª\.?\s+)'
NAME = rf'(?:{_NAMES})'
OFFEND = rf'(?:ELABORADA\s+PELO\s+)?(?:{_PROF})?{NAME}|ESTRAT[EÉ]GIA\s+CONCURSOS'
FLAGS = re.I

report = Counter()
removed = []  # amostra dos parágrafos removidos (auditoria)


def _sub(rule, pattern, repl, text, flags=0):
    new, n = re.subn(pattern, repl, text, flags=flags)
    if n:
        report[rule] += n
    return new


# --- 1. etiquetas de origem entre parênteses -------------------------------
_PAREN = re.compile(r'\(([^()\n]{0,200})\)')


def _clean_inner(inner):
    if not re.search(OFFEND, inner, FLAGS):
        return inner
    new = re.sub(rf'\s*[-–—/]\s*(?:{OFFEND})', '', inner, flags=FLAGS)
    new = re.sub(rf'(?:{OFFEND})\s*[-–—/]\s*', '', new, flags=FLAGS)
    new = re.sub(OFFEND, '', new, flags=FLAGS)
    return new.strip(' -–—/')


def _paren(m):
    inner = m.group(1)
    new = _clean_inner(inner)
    if new == inner:
        return m.group(0)
    report['etiqueta de origem'] += 1
    return f'({new})' if new else ''


def clean_label(label):
    """Rótulo de fonte sem parênteses (ex.: source.exam_title)."""
    new = _clean_inner(label or '')
    if new != (label or ''):
        report['rótulo de fonte'] += 1
    return new


# --- 2. regras de texto (ordem importa) ------------------------------------
_CURSO = 'um curso preparatório'
TEXT_RULES = [
    # frases específicas
    ('artigo do professor', r'O\s+professor\s+Ricardo\s+Vale,\s+em\s+artigo\s+publicado\s+no\s+Estrat[eé]gia\s+Concursos,\s+nos\s+esclareceu:',
     'Em artigo especializado, esclarece-se:'),
    ('citação de professor', r'\s+pelo\s+ilustre\s+professor\s+Ricardo\s+Vale', ''),
    ('citação de professor', r'\(Curso\s+de\s+Com[eé]rcio\s+Internacional,\s*Prof\.\s*Ricardo\s+Vale\)', '(Curso de Comércio Internacional)'),
    ('citação de professor', r'\s+com\s+o\s+Prof\.\s+Ricardo\s+Vale', ''),
    ('citação de professor', r'O\s+professor\s+Luciano\s+Rosa\s+gosta', 'O professor gosta'),
    ('citação de professor', r'recurso\s+elaborado\s+pelo\s+Prof\.\s+Renan\s+Ara[uú]jo', 'recurso elaborado por professores'),
    ('citação de professor', r'Como\s+diria\s+a\s+ilustre\s+Prof\.\s+Adriana\s+Figueiredo:', 'Como diria um professor experiente:'),
    ('citação de professor', r'para\s+o\s+meu\s+parceiro,\s+Professor\s+Renato\s+da\s+Costa', 'para um colega'),
    ('vocativo', r'\bProf(?:essor|\.)\s+(?:Paolla|Diego),', 'Professor,'),
    ('vocativo', r'(?<![\w/])Paolla([,!])', r'Professor\1'),
    ('chamada ao autor', r'\s*Obs:\s*ICD\s+e\s+PAT\s+são\s+aulas\s+escritas\s+pelo\s+Prof\.\s+Rafael\s+Rocha\.', ''),
    ('chamada ao autor', r'\s*Estou\s+à\s+disposição\s+no\s+e-mail,\s+no\s+fórum\s+ou\s+nas\s+redes\s+sociais\.', ''),
    ('apresentação', r'Professora\s+e\s+Coach\s+Patr[ií]cia\s+Manzato\s+aqui\s+para\s+darmos\s+continuidade\s+nos\s+nossos',
     'Vamos dar continuidade aos nossos'),
    # despedida assinada, inline
    ('despedida assinada',
     rf'(?:Um\s+|Grande\s+|Forte\s+)*abra[cç]os?[!,.]?\s*(?:e\s+[óo]timos\s+estudos[!.]?)?\s*(?:(?:{_PROF})?{NAME}\.?\s*)+', ''),
    ('despedida assinada',
     rf'Fica\s+com\s+Deus!\s*Forte\s+abra[cç]o\.\s*(?:(?:{_PROF})?{NAME}\.?\s*)+', ''),
    ('despedida assinada', rf'Grande\s+abra[cç]o\s+e\s+[óo]timos\s+estudos!\s*(?:(?:{_PROF})?{NAME}\.?\s*)+', ''),
    # plataforma do curso de origem
    ('chamada ao autor', r'\s*Além\s+disso,\s+estarei\s+dispon[ií]vel\s+no\s+f[oó]rum\s+de\s+d[uú]vidas,\s+onde\s+você\s+pode\s+entrar\s+em\s+contato\s+quando\s+julgar\s+necess[aá]rio\.', ''),
    ('chamada ao autor', r'\s*(?:que\s+eu\s+recebo\s+)?no\s+f[oó]rum\s+de\s+d[uú]vidas', ''),
    ('vocativo', r'(?<=[“"])Da\s+Rocha\b', 'Professor'),
    ('vocativo', r'\bDa\s+Rocha\b', 'professor'),
    # marca em exemplos
    ('exemplo com a marca', r'\bem\s+artigo\s+publicado\s+no\s+Estrat[eé]gia\s+Concursos', 'em artigo especializado'),
    ('exemplo com a marca', r'\s*(?:aqui\s+)?n[oa]\s+Estrat[eé]gia\s+Concursos(?=[!.,;:\s])', ''),
    ('exemplo com a marca', r'\s+com\s+o\s+Estrat[eé]gia(?=[,.;:!?\s])', ''),
    ('exemplo com a marca', r'\b(alunos?|alunas?|professores)\s+do\s+Estrat[eé]gia(?:\s+Concursos)?', rf'\1 de {_CURSO}'),
    ('exemplo com a marca', r'\bempresa\s+Estrat[eé]gia\s+Concursos', 'empresa Alfa S.A.'),
    ('exemplo com a marca', r'\bda\s+p[aá]gina\s+do\s+Estrat[eé]gia\s+Concursos', 'da página de um portal de estudos'),
    ('exemplo com a marca', r'\b(como\s+a\s+p[aá]gina\s+|site\s+|lema\s+|logo\s+|aulas\s+|site\s+de\s+quest[oõ]es\s+|s[oó]cios-fundadores\s+)d[oa]s?\s+Estrat[eé]gia(?:\s+Concursos)?',
     rf'\1de {_CURSO}'),
    ('exemplo com a marca', r'\b(?:professores\s+de\s+exatas)\s+do\s+Estrat[eé]gia\s+Concursos', 'professores de exatas de um curso preparatório'),
    ('exemplo com a marca', r'\b[Oo]\s+Estrat[eé]gia\s+Concursos', lambda m: 'Um curso preparatório' if m.group(0)[0] == 'O' else 'um curso preparatório'),
    ('exemplo com a marca', r'\bter\s+aulas\s+no\s+estrat[eé]gia\s+concursos', 'rever a matéria'),
    ('exemplo com a marca', r'Estrat[eé]gia\s+Concursos', _CURSO),
    ('exemplo com a marca', r'ESTRAT[EÉ]GIA\s+CONCURSOS', 'CURSO PREPARATÓRIO'),
    ('exemplo com a marca', r'ALUNO_ESTRATEGIA', 'ALUNO_CURSO'),
    ('exemplo com a marca', r'BANCO_ESTRATEGIA', 'BANCO_CURSO'),
    ('exemplo com a marca', r'senha=estrategia', 'senha=exemplo'),
    # nomes da equipe usados como dados de exemplo (tabelas, XML)
    ('nome de exemplo', r'DIEGO\s+CARVALHO', 'CARLOS MENDES'),
    ('nome de exemplo', r'Diego\s+Carvalho', 'Carlos Mendes'),
    ('nome de exemplo', r'DiegoCarvalho', 'CarlosMendes'),
    ('nome de exemplo', r'RENATO\s+DA\s+COSTA', 'ROBERTO DA SILVA'),
    ('nome de exemplo', r'Renato\s+da\s+Costa', 'Roberto da Silva'),
    ('nome de exemplo', r'RICARDO\s+VALE', 'RAFAEL SOUZA'),
    ('nome de exemplo', r'Ricardo\s+Vale', 'Rafael Souza'),
    ('nome de exemplo', r'HERBERT\s+ALMEIDA', 'HERMES ALVES'),
    ('nome de exemplo', r'ROSENVAL\s+J[ÚU]NIOR', 'ROGÉRIO JÚNIOR'),
    ('nome de exemplo', r'MARCOS\s+GIR[ÃA]O', 'MÁRIO GOMES'),
    ('nome de exemplo', r'Marcos\s+gir[ãa]o', 'Mário Gomes'),
    ('nome de exemplo', r'D[ÉE]CIO\s+TERROR', 'DÉCIO TAVARES'),
    ('nome de exemplo', r'D[ée]cio\s+terror', 'Décio Tavares'),
    ('nome de exemplo', r'GUILHERME\s+NEVES', 'GUSTAVO NUNES'),
    ('nome de exemplo', r'Guilherme\s+neves', 'Gustavo Nunes'),
    ('nome de exemplo', r'Professor\s+Diego,', 'Professor,'),
    ('piada com o autor', r'[“"]Funda[cç][aã]o\s+Gilmar\s+Possati\s*(?:-\s*FGP)?[”"]', '“Fundação Modelo”'),
    ('piada com o autor', r'[“"]FGP[”"]', '“FM”'),
]

# Escopo por disciplina (nomes de autores usados como personagens dos exemplos).
SUBJECT_RULES = {
    'Contabilidade Geral — Profs.': [
        (r'Julio\s+Cardozo', 'Marcos Lima'),
        (r'Luciano\s+Rosa', 'Paulo Ribeiro'),
        (r'Silvio\s+Sande', 'Sérgio Alves'),
        (r'Julio/Luciano', 'professores'),
        (r'\bJulio\b', 'Marcos'),
        (r'\bLuciano\b', 'Paulo'),
        (r'\bSilvio\b', 'Sérgio'),
        (r'\bJSL\b', 'MPS'),
    ],
}
# Exemplo de teoria dos conjuntos montado com professores de exatas do curso.
CONJUNTO_NOMES = [('Francisco', 'Ana'), ('Eduardo', 'Bruno'), ('Vinicius', 'Carla'), ('Luana', 'Daniel'), ('Djefferson', 'Elisa')]

SUBJECT_TITLES = {
    'Contabilidade Geral — Prof. Gilmar Possati': 'Contabilidade Geral — Parte 1',
    'Contabilidade Geral — Profs. Júlio Cardozo, Luciano Rosa e Silvio Sande': 'Contabilidade Geral — Parte 2',
}

# --- 3. parágrafos inteiros -------------------------------------------------
_SIGNOFF = re.compile(
    r'^(?:(?:um\s+)?(?:grande\s+|forte\s+)?abra[cç]os?[!,.]?(?:\s*e\s+(?:[óo]timos|bons)\s+estudos[!.]?)?'
    r'|at[eé]\s+a\s+pr[oó]xima!?|fica\s+com\s+deus!?\s*forte\s+abra[cç]o\.?|grande\s+abra[cç]o\s+e\s+[óo]timos\s+estudos!?)$', re.I)
_NAME_ONLY = re.compile(rf'^(?:(?:{_PROF})?{NAME}[.\s]*)+$', re.I)
_HANDLE = re.compile(r'^(?:[/@]prof\w+|/profherbertalmeida(?:\s+e\s+/controleexterno)?|/controleexterno)$', re.I)  # perfis de rede social de professores
_DROP_STARTS = (
    'Meu nome é Celso Natale',
    'Uma rápida apresentação; eu sou esse cara',
    'Como você, também fui aluno do Estratégia',
    'Meu nome é Eduardo da Rocha',
    'Por fim, se quiser conhecer melhor meu trabalho',
    'Se preferir, basta escanear as figuras abaixo',
)
_BIO_START = 'Bom, pessoal, antes de adentrarmos no estudo propriamente dito, permita-me fazer uma breve apresentação.'
_BIO_END = '/ProfEduardodarocha'


def _drop_paragraphs(text):
    paras = re.split(r'(\n\s*\n)', text)
    out = []
    i = 0
    skipping_bio = False
    items = paras[0::2]
    seps = paras[1::2]
    kept = []
    for idx, p in enumerate(items):
        s = p.strip()
        drop = False
        if skipping_bio:
            drop = True
            if s == _BIO_END:
                skipping_bio = False
        elif s.startswith(_BIO_START):
            drop = True
            skipping_bio = True
        elif s and (_NAME_ONLY.match(s) or _HANDLE.match(s) or (len(s) < 70 and _SIGNOFF.match(s))):
            drop = True
        elif any(s.startswith(x) for x in _DROP_STARTS):
            drop = True
        if drop:
            report['parágrafo removido'] += 1
            removed.append(s[:160])
        else:
            kept.append((p, seps[idx - 1] if idx > 0 and idx - 1 < len(seps) else ''))
    # reconstrói preservando separadores
    res = ''
    for n, (p, sep) in enumerate(kept):
        res += (sep if n else '') + p
    # remove cabeçalho de apresentação que ficou sem conteúdo
    res = re.sub(r'(?m)^###\s+APRESENTA[ÇC][ÕO]ES\s*\n\s*\n(?=###|\Z)', '', res)
    res = re.sub(r'(?m)^###\s+APRESENTA[ÇC][ÕO]ES\s*$\n?', '', res)
    res = re.sub(r'(?m)^Saudações!\s*$\n?', '', res) if 'APRESENTA' in text.upper() and 'Meu nome é Celso Natale' in text else res
    return res


def _hash_example(text):
    """O exemplo de hash cita dois professores: troca os nomes e recalcula o MD5 mostrado."""
    old = 'Oi, pessoal! O Professor Diego é flamenguista e o Professor Renato é vascaíno.'
    if old not in text:
        return text
    new = 'Oi, pessoal! O Professor Marcos é flamenguista e o Professor Roberto é vascaíno.'
    old_md5 = hashlib.md5(old.encode()).hexdigest()
    new_md5 = hashlib.md5(new.encode()).hexdigest()
    text = text.replace(old, new)
    if old_md5 in text:
        text = text.replace(old_md5, new_md5)
    report['exemplo de hash recalculado'] += 1
    return text


def sanitize_text(text, subject='', is_lesson=False):
    if not text:
        return text
    if is_lesson:
        text = _hash_example(text)
        text = _drop_paragraphs(text)
        if 'professores de exatas' in text:
            for old, new in CONJUNTO_NOMES:
                text = _sub('exemplo de conjuntos', rf'\b{old}\b', new, text)
    text = _PAREN.sub(_paren, text)
    for rule, pat, repl in TEXT_RULES:
        text = _sub(rule, pat, repl, text)
    for prefix, rules in SUBJECT_RULES.items():
        if subject.startswith(prefix):
            for pat, repl in rules:
                text = _sub('personagem de exemplo', pat, repl, text)
    return text


def sanitize_manifest(payload):
    report.clear()
    for subj in payload['subjects']:
        original_title = subj['title']
        subj['title'] = SUBJECT_TITLES.get(original_title, subj['title'])
        for les in subj['lessons']:
            les['title'] = sanitize_text(les['title'], original_title)
            les['content_markdown'] = sanitize_text(les['content_markdown'], original_title, is_lesson=True)
            for q in les['questions']:
                q['statement'] = sanitize_text(q['statement'], original_title)
                q['explanation'] = sanitize_text(q.get('explanation') or '', original_title, is_lesson=True)
                for o in q['options']:
                    o['body'] = sanitize_text(o['body'], original_title)
                src = q.get('source')
                if src:
                    for fld in ('exam_title', 'organization'):
                        if src.get(fld):
                            src[fld] = clean_label(src[fld])
        for t in subj.get('topics', []):
            t['title'] = sanitize_text(t['title'], original_title)
    return dict(report)
