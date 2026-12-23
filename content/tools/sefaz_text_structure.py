"""Questões que ficaram como texto na teoria e cujo formato exige olho humano (ou de IA).

Uma IA decide SÓ os limites de cada bloco (onde o enunciado termina, onde ficam as alternativas,
onde o comentário começa e termina); o texto da questão é sempre copiado literalmente do original.
Toda decisão passa por validações de regra; o que não passar continua como texto na aula.
"""
import hashlib
import re

import sefaz_inline as I

MAX_BLOCK_PARAS = 40
MAX_COMMENT_CHARS = 8000
MAX_QUESTION_CHARS = 14000
_COMENT_MID = re.compile(r'(?i)coment[aá]rios?\s*:\s*')
_INLINE_A = re.compile(r'(?:(?<=\s)|^)\(?[aA]\)\s*(?=\S)')
_RULE_TAIL = re.compile(r'[\s_\-–—=*]{3,}$')
_COMENT_LEAD = re.compile(r'(?is)^\s*coment[aá]rios?\s*[:\-–]?\s*')
_OPT = re.compile(r'^\s*\(?([a-eA-E])[\)\.]\s+(.*\S)\s*$', re.S)
_OPT_BARE = re.compile(r'^\s*([A-E])\s+(.*\S)\s*$', re.S)  # "A R$ 315.000,00" (sem parêntese)
VERDICTS = ('mc', 'ce', 'skip')
_ACRONYM = re.compile(r'[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}')
_YEAR_OR_INEDITA = re.compile(r'\b(?:19|20)\d{2}\b|in[eé]dita|adaptada', re.I)


def _strip_rule(text):
    """Tira a linha de sublinhados/traços que separa a questão do comentário."""
    return _RULE_TAIL.sub('', text.strip()).strip()


def para_hash(text):
    return hashlib.sha1(re.sub(r'\s+', ' ', text).strip().encode('utf-8')).hexdigest()[:12]


def start_of(text, parse_source_label):
    """Início de questão, com detecção mais ampla que a da etapa 1 (que não pode mudar: as chaves
    das questões já publicadas dependem dela). Aceita qualquer rótulo entre parênteses com sigla
    em maiúsculas e ano (ou "Inédita"): CONTADOR, FUB, EBSERH, CNJ, PREF. CIDADE, AL-MG… A IA descarta
    o que não for questão."""
    st = I.block_start(text, parse_source_label)
    if st:
        return st
    s = text.strip()
    if not s or s.startswith('#'):
        return None
    m = I._NUM_PREFIX.match(s)
    num, rest = (int(m.group(1)), m.group(2)) if m else (None, s)
    if num is None and not s.startswith('('):
        return None
    parsed = parse_source_label(rest)
    if not parsed:
        return None
    label, body = parsed
    if len(label) > 130 or I.NOT_A_LABEL.search(label) or not _ACRONYM.search(label) or not _YEAR_OR_INEDITA.search(label):
        return None
    return num, label, body


def candidate_blocks(items, parse_source_label):
    """Blocos de questão que ainda estão como texto. items = [(índice original, texto)]."""
    n = len(items)
    out = []
    i = 0
    while i < n:
        text = items[i][1]
        if text.lstrip().startswith('#') or I.MARKER.match(text.strip()):
            i += 1
            continue
        st = start_of(text, parse_source_label)
        if not st:
            i += 1
            continue
        j = i + 1
        while j < n and j - i < MAX_BLOCK_PARAS:
            t = items[j][1]
            if t.lstrip().startswith('#') or I.MARKER.match(t.strip()) or start_of(t, parse_source_label):
                break
            j += 1
        out.append({'pos': i, 'end': j, 'orig_i': items[i][0], 'st': st, 'paras': [t for _, t in items[i:j]],
                    'capped': j - i >= MAX_BLOCK_PARAS})
        i = j
    return out


def block_id(si, li, block):
    num = block['st'][0] if block['st'][0] is not None else 1
    return f"{si:02d}:{li:02d}:t:{num}:{block['orig_i'] + 1}"


def _int(x):
    return isinstance(x, int) and not isinstance(x, bool)


def build_from_decision(block, dec, split_inline_options):
    """(dict da questão, None) ou (None, motivo). O dict traz statement, options[{body}], comment,
    answer ('A'..'E' / 'CERTO' / 'ERRADO' / None), taken (nº de parágrafos consumidos)."""
    paras = block['paras']
    n = len(paras)
    v = dec.get('verdict')
    if v not in VERDICTS:
        return None, 'veredito inválido'
    if v == 'skip':
        return None, 'IA: não é questão aproveitável'
    se, end = dec.get('statement_end'), dec.get('end')
    if not (_int(se) and _int(end) and 0 <= se <= end < n):
        return None, 'limites fora do bloco'
    num, label, body = block['st']
    parts = [body.strip()] + [p.strip() for p in paras[1:se + 1]]
    parts = [p for p in parts if p]
    cm = dec.get('comment')
    comment_paras = []
    marker_split = False
    if cm is not None:
        if not (isinstance(cm, dict) and _int(cm.get('first')) and _int(cm.get('last'))):
            return None, 'comentário malformado'
        marker_split = bool(cm.get('marker_in_paragraph'))
    opts = dec.get('options') or {}
    mode = opts.get('mode')
    if mode not in ('paragraphs', 'inline', 'inline_a', 'none'):
        return None, 'modo de alternativas inválido'
    # Comentário que começa no meio do último parágrafo do enunciado ("… ? Comentários: …").
    comment_head = ''
    if marker_split and mode not in ('paragraphs', 'inline_a'):
        # Pergunta e comentário no mesmo parágrafo ("… ? Comentários: …").
        if cm['first'] != se or not parts:
            return None, 'marcador de comentário no lugar inesperado'
        m = _COMENT_MID.search(parts[-1])
        if not m:
            return None, 'marcador de comentário não encontrado'
        comment_head = parts[-1][m.end():].strip()
        parts[-1] = _strip_rule(parts[-1][:m.start()])
        parts = [p for p in parts if p]
    statement = '\n\n'.join(parts).strip()
    if len(statement) < 15:
        return None, 'enunciado curto demais'
    options = []
    last_struct = se
    first_label = 0
    bare_styles = set()
    if mode == 'inline_a':
        # "… é a) custo corrente" no fim do enunciado; b), c)… cada uma em seu parágrafo.
        am = list(_INLINE_A.finditer(parts[-1])) if parts else []
        if not am:
            return None, 'alternativa a) não encontrada no enunciado'
        a = am[-1]
        a_text = _strip_rule(parts[-1][a.end():])
        parts[-1] = parts[-1][:a.start()].strip()
        parts = [x for x in parts if x]
        statement = '\n\n'.join(parts).strip()
        if len(statement) < 15 or not a_text:
            return None, 'enunciado curto demais'
        options.append(a_text)
        first_label = 1
    if mode in ('paragraphs', 'inline_a'):
        first, last = opts.get('first'), opts.get('last')
        if not (_int(first) and _int(last) and first == se + 1 and first <= last <= end):
            return None, 'alternativas fora de posição'
        for k, idx in enumerate(range(first, last + 1)):
            text = paras[idx]
            if marker_split and idx == last and mode in ('paragraphs', 'inline_a'):
                # "e) herança. ______ Comentários: …": o comentário começa dentro da última alternativa.
                mm = _COMENT_MID.search(text)
                if not mm or cm['first'] != last:
                    return None, 'marcador de comentário não encontrado na última alternativa'
                comment_head = text[mm.end():].strip()
                text = _strip_rule(text[:mm.start()])
            m = _OPT.match(text)
            if not m:
                m = _OPT_BARE.match(text)
                bare_styles.add(True)
            else:
                bare_styles.add(False)
            if not m or m.group(1).upper() != chr(65 + first_label + k) or len(bare_styles) > 1:
                return None, 'alternativa fora de sequência'
            options.append(_strip_rule(m.group(2)))
        last_struct = last
    elif mode == 'inline':
        sp = split_inline_options(statement)
        if not sp:
            return None, 'alternativas na linha não encontradas'
        statement = sp[0]
        options = [o['body'] for o in sp[1]]
    if mode != 'none' and not 2 <= len(options) <= 5:
        return None, 'número de alternativas inválido'
    if v == 'ce' and mode != 'none':
        return None, 'Certo/Errado com alternativas'
    if v == 'mc' and mode == 'none':
        return None, 'múltipla escolha sem alternativas'
    if cm is not None:
        first, last = cm['first'], cm['last']
        want = last_struct if marker_split else last_struct + 1  # com marcador, começa no próprio último parágrafo da estrutura
        if not (first == want and first <= last <= end):
            return None, 'comentário fora de posição'
        comment_paras = ([comment_head] if marker_split and comment_head else []) + [p.strip() for p in paras[(first + (1 if marker_split else 0)):last + 1]]
        if end != last:
            return None, 'fim da questão diferente do fim do comentário'
    elif end != last_struct:
        return None, 'fim da questão diferente do fim das alternativas'
    comment = '\n\n'.join(p for p in comment_paras if p).strip()
    comment = _COMENT_LEAD.sub('', comment, count=1).strip()
    if len(comment) > MAX_COMMENT_CHARS:
        return None, 'comentário longo demais'
    if any(x.lstrip().startswith('#') for x in parts + comment_paras):
        return None, 'título dentro da questão'
    if len(statement) + len(comment) + sum(len(o) for o in options) > MAX_QUESTION_CHARS:
        return None, 'questão grande demais'
    answer = dec.get('answer')
    if v == 'ce':
        if answer not in ('CERTO', 'ERRADO'):
            answer = None
    else:
        if answer not in [chr(65 + k) for k in range(len(options))]:
            answer = None
    return {'statement': statement, 'options': options, 'comment': comment, 'answer': answer,
            'kind': v, 'taken': end + 1, 'label': label, 'num': num}, None
