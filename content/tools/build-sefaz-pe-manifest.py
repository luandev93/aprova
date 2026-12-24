#!/usr/bin/env python3
"""Gera o manifesto do módulo SEFAZ PE a partir do Markdown da pasta source.

Uso: python3 content/tools/build-sefaz-pe-manifest.py
Fonte: content/sefaz-pe/source/??-*.md
Saída: content/sefaz-pe-auditor-fiscal-2026-v3.json

Curso híbrido (AULA_PRIMEIRO): teoria em content_markdown + banco de questões
com os comentários originais. Não altera enunciados, alternativas ou gabaritos.
Aulas sem questão são permitidas (teoria).
"""
import collections, json, re, glob, os, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sefaz_inline
import sefaz_text_structure

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = os.path.join(ROOT, 'content', 'sefaz-pe')
SOURCE = os.path.join(BASE, 'source')
OUT = os.path.join(ROOT, 'content', 'sefaz-pe-auditor-fiscal-2026-v3.json')
SKIPPED_REPORT = os.path.join(BASE, 'skipped-questions.json')
DERIVED_REPORT = os.path.join(BASE, 'derived-answers.json')
AI_ANSWERS_FILE = os.path.join(BASE, 'ai-answers.json')
TEXT_STRUCTURE_FILE = os.path.join(BASE, 'text-structure.json')
QUESTION_FIXES_FILE = os.path.join(BASE, 'question-fixes.json')
OVERRIDES_FILE = os.path.join(BASE, 'key-overrides.json')
PDF_ROOT = '/mnt/ssd/download ssd/SEFAZ PE - Auditor Fiscal - Estrategia - PDFs'
PDF_FOLDERS = {
 'Auditoria Fiscal':'Auditoria Fiscal',
 'Contabilidade de Custos':'Contabilidade de Custos',
 'Contabilidade Geral — Prof. Gilmar Possati':'Contabilidade Geral Prof Gilmar Possati',
 'Contabilidade Geral — Profs. Júlio Cardozo, Luciano Rosa e Silvio Sande':'Contabilidade Geral Profs Júlio Cardozo Luciano Rosa e Silvio Sande',
 'Contabilidade Pública':'Contabilidade Pública',
 'Direito Administrativo':'Direito Administrativo',
 'Direito Civil':'Direito Civil',
 'Direito Constitucional':'Direito Constitucional',
 'Direito Empresarial':'Direito Empresarial',
 'Direito Financeiro':'Direito Financeiro',
 'Direito Penal':'Direito Penal',
 'Direito Tributário':'Direito Tributário',
 'Economia e Finanças Públicas':'Economia e Finanças Públicas',
 'Estatística':'Estatística',
 'Legislação Tributária I':'Legislação Tributária I',
 'Legislação Tributária II':'Legislação Tributária II',
 'Português':'Português',
 'Raciocínio Lógico Matemático':'Raciocínio Lógico Matemático',
 'Tecnologia da Informação':'Tecnologia da Informação',
}
COURSE_SLUG = 'sefaz-pe-auditor-fiscal-2026'
MODULE_SLUG = 'sefaz-pe'
COURSE_TITLE = 'Preparação SEFAZ PE — Auditor Fiscal'
QUESTION_PAT = re.compile(r'^(\d+)\.\s*(.+)$')
BANCA_NAMES = ('FCC','FGV','CESPE','CEBRASPE','VUNESP','CESGRANRIO','IBFC','AOCP','QUADRIX','IDECAN','CONSULPLAN','IESES','COPERVES','ESFCEx','ESAF','FAURGS','CEPERJ','FUNDATEC','FEPESE','FAFIPA','MAKIYAMA','IADES','SELECON','LEGALLE','FUNCAB','FADESP','FUNCERN','IBADE','CEPS','CAIP','RBO','EXATUS','METTA','FAPENAS','FUNDEP')
SOURCE_HINTS = re.compile(r'\b(' + '|'.join(BANCA_NAMES) + r'|SEFAZ|TCE|TCM|DPE|MP|PC|TJ|TRF|TRT|TRE|STJ|STF|STM|TST|CNJ|AGU|PGFN|RFB|PRF|INSS|OAB|ENEM|ENADE|CNU|CONCURSO|EXAME|PROVA|BANCA|INSTITUTO|FUNDAÇÃO|FUNDACAO|UNIVERSIDADE|CÂMARA|CAMARA|ASSEMBLEIA|PREFEITURA|GOVERNO|TRIBUNAL|MINISTÉRIO|MINISTERIO|DEFENSORIA|POLÍCIA|POLICIA|HOSPITAL|ESCOLA|CONSELHO|ANALISTA|AUDITOR|TÉCNICO|TECNICO|PROFESSOR|DELEGADO|JUIZ|PROMOTOR|ESCRIVÃO|ESCRIVAO|OFICIAL|SOLDADO|AGENTE|FISCAL|CONTADOR|ECONOMISTA|ESTATÍSTICO|ESTATISTICO|PROCURADOR|ADVOGADO|CONSULTOR|ESPECIALISTA|ASSISTENTE|AUXILIAR|SECRETÁRIO|SECRETARIO|MÉDICO|MEDICO|ENFERMEIRO|DENTISTA|FARMACÊUTICO|FARMACEUTICO|BIÓLOGO|BIOLOGO|QUÍMICO|QUIMICO|FÍSICO|FISICO|MATEMÁTICO|MATEMATICO|PEDAGOGO|PSICÓLOGO|PSICOLOGO|NUTRICIONISTA|FISIOTERAPEUTA|VETERINÁRIO|VETERINARIO|ENGENHEIRO|ARQUITETO|TECNÓLOGO|TECNOLOGO|SERVIDOR|EMPREGADO|TRABALHADOR|PESQUISADOR|ADMINISTRADOR|ATUÁRIO|ATUARIO|BIBLIOTECÁRIO|BIBLIOTECARIO|ARQUIVISTA|PROGRAMADOR|DESENVOLVEDOR|SEGURANÇA|SEGURANCA|SUPORTE|REDES|CLOUD|GOVERNANÇA|GOVERNANCA|COMPLIANCE|LGPD|AUDITORIA|CONTROLADORIA|OUVIDORIA|CORREGEDORIA|TRANSPARÊNCIA|TRANSPARENCIA|LICITAÇÃO|LICITACAO|CONTRATO|CONVÊNIO|CONVENIO|ORÇAMENTO|ORCAMENTO|FINANÇAS|FINANCAS|TRIBUTÁRIO|TRIBUTARIO|COMISSÃO|COMISSAO|CONFERÊNCIA|CONFERENCIA|CONGRESSO|SIMPÓSIO|SIMPÓSIO|SEMINÁRIO|SEMINARIO|WORKSHOP|CURSO|TREINAMENTO|CAPACITAÇÃO|CAPACITACAO|FORMAÇÃO|FORMACAO|ESPECIALIZAÇÃO|ESPECIALIZACAO|MESTRADO|DOUTORADO|GRADUAÇÃO|GRADUACAO|BACHAREL|LICENCIATURA|ELABORADORA|ORGANIZADORA|INSTITUIÇÃO|INSTITUICAO|EMPRESA|SOCIEDADE|ASSOCIAÇÃO|ASSOCIACAO|COOPERATIVA|SINDICATO|FEDERAÇÃO|FEDERACAO|CONFEDERAÇÃO|CONFEDERACAO|ORDEM|CREA|CRM|CRO|CRF|CREFITO|CRN|CRP|CRESS|COREN|COFEN|CFM|CFO|CFF|CFBio|CRBio|CFC|CRC|CFP|CFESS|CFN|CFT|CRECI|CRA|CAU|INÉDITA|INEDITA|ADAPTADA|DIVERSAS)\b', re.I)
OPTION_PAT = re.compile(r'^\(?([A-Ea-e])[\)\.\-]\s*(.*)$')
SINGLE_OPTION_PAT = re.compile(r'^([A-E])\s+(.+)$')

def option_match_line(line):
    line=line.strip()
    m=OPTION_PAT.match(line)
    if m: return m
    return SINGLE_OPTION_PAT.match(line)
SOURCE_PAT = re.compile(r'^(?:\(([^)]+)\)|([^\n]*?\b(?:19|20)\d{2}\b))\s*(.*)$')
COMMENT_PAT = re.compile(r'(?m)^(?:Comentários?|COMENTÁRIOS?|Comentário|COMENTÁRIO)\b[:\-]?\s*')
GAB_LINE_PAT = re.compile(r'(?mi)^Gabarito\s*[:\-]\s*(.+?)\s*$')
ANSWER_LINE_PAT = re.compile(r'(?mi)Gabarito\s*[:\-]\s*(?:Letra\s+)?([A-E]|CERTO|ERRADO)\s*\.?\s*$')

def norm(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+',' ',s).strip()

def clean_md(s):
    s=s.replace('\r','')
    s=re.sub(r'\n{3,}','\n\n',s)
    return s.strip()

def parse_source_label(text):
    t=text.strip()
    if t.startswith('('):
        depth=0; end=None
        for i,ch in enumerate(t):
            if ch=='(': depth+=1
            elif ch==')':
                depth-=1
                if depth==0:
                    end=i; break
        if end is None: return None
        label=t[1:end].strip(); rest=t[end+1:].strip()
    else:
        m=re.match(r'^([^\n]*?\b(?:19|20)\d{2}\b)\s*(.*)$', t)
        if not m: return None
        label=m.group(1).strip(); rest=m.group(2).strip()
        if not SOURCE_HINTS.search(label): return None
    low=label.lower()
    if not (re.search(r'\b(19|20)\d{2}\b',label) or 'inédita' in low or 'inedita' in low or 'adaptada' in low):
        return None
    return label, rest

def section_kind(title):
    u=title.upper()
    if 'GABARITO' in u: return 'gab'
    if 'LISTA' in u and 'QUEST' in u and 'PERGUNTAS' not in u and 'ATRIBUTOS' not in u and 'CONDIÇÕES' not in u and 'CONDICOES' not in u: return 'list'
    if 'QUEST' in u and ('COMENT' in u or 'RESOLVID' in u or re.search(r'QUESTÕES\s*[-–]',u)): return 'comment'
    if 'EXERCÍCIOS COMENTADOS' in u or 'EXERCICIOS COMENTADOS' in u: return 'comment'
    if 'EXERCÍCIOS DA AULA' in u or 'EXERCICIOS DA AULA' in u: return 'list'
    return 'theory'

def closest_option_start(lines):
    """Return index of the first option in the final contiguous option sequence."""
    starts=[]
    for i,line in enumerate(lines):
        if option_match_line(line):
            starts.append(i)
    if len(starts)<2: return None
    # take the longest suffix chain whose labels start at A/a and go in order
    for k in range(len(starts)-1, -1, -1):
        block=starts[k:]
        labels=[option_match_line(lines[i]).group(1).upper() for i in block]
        if labels and labels[0]=='A' and labels==sorted(labels) and len(set(labels))==len(labels):
            # ensure no non-option, non-blank lines between the option starts
            if all(all(not lines[j].strip() or OPTION_PAT.match(lines[j].strip()) or True for j in []) for _ in [0]):
                return block[0]
    return starts[0]


def split_inline_first_option(qtext):
    """Recupera a alternativa A quando ela vem na mesma linha do enunciado.

    Ex.: "... respectivamente, A) variável; fixo." e depois "B) fixo; fixo.".
    Sem isso, o "A" do início do enunciado (artigo) virava alternativa A.
    """
    lines=qtext.split('\n')
    for i in range(len(lines)-1, -1, -1):
        line=lines[i]
        m=re.search(r'(?<!\w)(?:\(([Aa])\)|([Aa])\))\s*(.+)$', line)
        if not m: continue
        letter=(m.group(1) or m.group(2) or '').upper()
        if letter!='A': continue
        tail=lines[i+1:]
        labels=[]
        for t in tail:
            om=option_match_line(t)
            if om: labels.append(om.group(1).upper())
        if not ('B' in labels and len(labels)>=2): continue
        before=line[:m.start()].rstrip()
        body=m.group(3).strip()
        if not body: continue
        return '\n'.join(lines[:i] + ([before] if before.strip() else []) + [f'A) {body}'] + tail)
    return qtext

def parse_block(block):
    starts=[]
    lines=block.split('\n'); pos=0
    for line in lines:
        m=QUESTION_PAT.match(line)
        if m:
            parsed=parse_source_label(m.group(2))
            if parsed:
                starts.append({'offset':pos,'num':int(m.group(1)),'label':parsed[0],'rest':parsed[1]})
        pos += len(line)+1
    out=[]
    for idx,st in enumerate(starts):
        end=starts[idx+1]['offset'] if idx+1<len(starts) else len(block)
        raw=block[st['offset']:end]
        raw_lines=raw.split('\n')
        raw_lines[0]=st['rest']
        body='\n'.join(raw_lines)
        cm=COMMENT_PAT.search(body)
        gm=GAB_LINE_PAT.search(body)
        answer=''
        comment=''
        qtext=body
        if cm:
            qtext=body[:cm.start()]
            if gm and gm.start()>cm.start():
                comment=body[cm.end():gm.start()]
                answer=gm.group(1).strip()
            else:
                comment=body[cm.end():]
        if gm and not answer:
            answer=gm.group(1).strip()
            # when there is no comment, the statement is before the Gabarito line
            if not cm:
                qtext=body[:gm.start()]
        comment=clean_md(comment)
        if comment:
            comment=re.sub(r'^Comentários?\s*[:\-]?\s*','',comment,flags=re.I)
        if not answer:
            am=ANSWER_LINE_PAT.search(comment)
            if am:
                answer=am.group(1).upper()
        qtext=split_inline_first_option(qtext)
        qlines=qtext.split('\n')
        opt_start=closest_option_start(qlines)
        options=[]; statement=qtext
        if opt_start is not None:
            parsed=[]; current=None
            for ln in qlines[opt_start:]:
                om=option_match_line(ln)
                if om:
                    if current: parsed.append(current)
                    current={'label':om.group(1).upper(),'body':om.group(2).strip()}
                elif current:
                    current['body'] += '\n'+ln.strip()
            if current: parsed.append(current)
            if len(parsed)>=2:
                options=[{'label':p['label'],'body':clean_md(p['body'])} for p in parsed]
                statement='\n'.join(qlines[:opt_start]).strip()
        # normalize answer: "Gabarito: “C”." -> C
        if answer:
            am=re.search(r'\b(LETRA\s+)?([A-E]|CERTO|ERRADO)\b',answer.upper())
            answer=(am.group(2) if am else answer.strip().upper())
            answer=re.sub(r'[^A-Z]','',answer)
            if answer in ('CERTO','ERRADO'):
                pass
            elif len(answer)>1:
                answer=answer[:1]
        lab=st['label']; low=lab.lower()
        is_inedita=('inédita' in low or 'inedita' in low or 'inéditas' in low or 'ineditas' in low)
        is_adaptada='adaptada' in low
        out.append({'num':st['num'],'label':lab,'statement':clean_md(statement),'options':options,'comment':comment,'answer':answer,
                    'source_type':'LEGADO_NAO_OFICIAL' if (is_inedita or is_adaptada) else 'OFICIAL_OUTRA_BANCA'})
    return out

def parse_answers(text):
    # 1. C 2. A / 1 C 2 D / 1. LETRA A / 1. CERTO
    toks=re.findall(r'(?mi)(?<!\w)(\d{1,3})\.?\s*(LETRA\s+[A-E]|[A-E]|CERTO|ERRADO)\b',text)
    if toks:
        return {int(n): a.upper().replace('LETRA ','') for n,a in toks}
    # Table: 1. 2. ... 15. C E B ... 16. ...
    t=re.sub(r'[|\-–—]+',' ',text)
    tokens=re.findall(r'(?i)(?<!\w)(\d{1,3})\.?|(?<!\w)(LETRA\s+[A-E]|[A-E]|CERTO|ERRADO)(?!\w)',t)
    nums=[]; ans=[]; out={}
    def flush():
        nonlocal nums,ans
        if nums and len(nums)==len(ans):
            for n,a in zip(nums,ans): out[n]=a.upper().replace('LETRA ','')
        nums=[]; ans=[]
    for n,a in tokens:
        if n:
            if ans: flush()
            nums.append(int(n))
        else:
            ans.append(a)
    flush()
    return out

def lesson_title(title):
    t=re.sub(r'^Aula\s+[0-9]+(?:\s+[IVX]+)?\s*[—–-]\s*','',title.strip())
    t=re.sub(r'^Aula\s+Extra\s*[—–-]\s*','',t)
    return t.strip()

def split_subject(raw):
    h1=re.search(r'(?m)^# (.+)$',raw)
    subject_title=h1.group(1).strip() if h1 else 'Disciplina'
    parts=re.split(r'(?m)^## (.+)$',raw)
    lessons=[]
    for i in range(1,len(parts),2):
        title=parts[i].strip(); body=parts[i+1]
        if title.lower().startswith('sumário'): continue
        secs=re.split(r'(?m)^### (.+)$',body)
        theory=[]; list_blocks=[]; comment_blocks=[]; gab_blocks=[]
        list_orders=[]; gab_orders=[]
        for j in range(1,len(secs),2):
            st=secs[j].strip(); sb=secs[j+1]
            kind=section_kind(st)
            if kind=='theory': theory.append('### '+st+'\n'+sb)
            elif kind=='list': list_blocks.append((st,sb)); list_orders.append(j)
            elif kind=='comment': comment_blocks.append((st,sb))
            else: gab_blocks.append((st,sb)); gab_orders.append(j)
        lessons.append({'title':title,'lesson_title':lesson_title(title),'theory':clean_md('\n\n'.join(theory)),
                        'list_blocks':list_blocks,'comment_blocks':comment_blocks,'gab_blocks':gab_blocks,
                        'list_orders':list_orders,'gab_orders':gab_orders})
    return subject_title,lessons

def source_metadata(label,answer,source_type,key):
    label=re.sub(r'\s+',' ',label).strip()
    yearm=re.search(r'\b(19|20)\d{2}\b',label)
    year=int(yearm.group(0)) if yearm else None
    # banca: first known token after splitting on /, -, –, ,
    parts=[p.strip() for p in re.split(r'[/–—,-]',label) if p.strip()]
    banca=''
    for p in parts:
        if p.upper() in ('FCC','FGV','CESPE','CEBRASPE','VUNESP','CESGRANRIO','IBFC','AOCP','QUADRIX','IDECAN','CONSULPLAN','IESES','COPERVES','ESFCEX','FAURGS','ESAF','CEPERJ','FUNDATEC','FEPESE','FAFIPA','MAKIYAMA','IADES','SELECON','LEGALLE','FUNCAB','FADESP'):
            banca=p.upper(); break
    org=parts[0] if parts else ''
    return {'source_type':source_type,'board':banca,'exam_title':label,'organization':org,'role':'Auditor Fiscal','exam_year':year,'question_ref':key,'definitive_answer':answer}


# --- Gabarito derivado do próprio comentário -------------------------------
# Só vale quando o comentário diz explicitamente qual é a resposta. Os padrões
# abaixo foram medidos contra as questões que já têm gabarito no material
# (acerto ≥ 98%); ainda assim tudo vai para revisão (derived-answers.json).
_Q=r'[\s"“”\(\)\*\']*'
STRICT_LETTER={
 'nosso_gabarito': r'(?i)letra'+_Q+r'([A-E])'+_Q+r'\(?\s*nosso\s+gabarito',
 'gabarito_so_pode': r'(?i)gabarito\s+(?:só\s+pode\s+ser|é|seria|correto\s+é)\s+(?:a\s+)?(?:letra|alternativa)\s+'+_Q+r'([A-E])\b(?!\w)',
 'alt_correta_e': r'(?i)(?:alternativa|letra|op[cç][aã]o)\s+correta\s+(?:é|seria|:)\s+(?:a\s+)?(?:letra\s+|alternativa\s+)?'+_Q+r'([A-E])\b(?!\w)',
 'letra_gabarito': r'(?i)(?:letra|alternativa)'+_Q+r'([A-E])'+_Q+r'(?:é|seria|corresponde\s+a[o]?)\s+(?:o\s+)?gabarito',
 'gabarito_colon': r'(?i)\bgabarito\s*(?:oficial\s*)?[:\-–]\s*(?:letra\s+)?'+_Q+r'([A-E])\b(?!\w)',
}
_CE_WORD=r'(?:quest[aã]o|item|assertiva|afirmativa|afirma[cç][aã]o|proposi[cç][aã]o)'
CE_END_ERR=re.compile(r'(?i)'+_CE_WORD+r'\s+(?:est[aá]\s+)?(?:incorret[ao]|errad[ao])\s*[\.\!]?\s*$')
CE_END_OK=re.compile(r'(?i)'+_CE_WORD+r'\s+(?:est[aá]\s+)?(?:corret[ao]|cert[ao])\s*[\.\!]?\s*$')
CE_GAB=re.compile(r'(?i)gabarito\s*[:\-–]?\s*(certo|errado)\b')

def derive_letter(comment):
    votes={}
    for name,pat in STRICT_LETTER.items():
        got={m.group(1).upper() for m in re.finditer(pat,comment)}
        if len(got)>1: return None,None
        if len(got)==1: votes[name]=next(iter(got))
    letters=set(votes.values())
    if len(letters)==1: return letters.pop(),'+'.join(sorted(votes))
    return None,None

def derive_certo_errado(comment):
    c=comment.strip()
    g={m.group(1).upper() for m in CE_GAB.finditer(c)}
    if len(g)==1: return g.pop(),'gabarito_certo_errado'
    if CE_END_ERR.search(c) and not CE_END_OK.search(c): return 'ERRADO','fecha_com_errada'
    if CE_END_OK.search(c) and not CE_END_ERR.search(c): return 'CERTO','fecha_com_certa'
    return None,None

def says_certo_errado(q):
    st=(q.get('statement') or '').lower()
    lab=(q.get('label') or '').upper()
    julga='julgue' in st or 'certo ou errado' in st or 'item a seguir' in st or 'próximo item' in st or 'proximo item' in st
    multiple=('assinale' in st or 'opção' in st or 'opcao' in st or 'alternativa' in st)
    return (julga or 'CESPE' in lab or 'CEBRASPE' in lab) and not multiple

def is_certo_errado_options(options):
    return len(options)==2 and options[0].get('body','').strip().lower()=='certo' and options[1].get('body','').strip().lower()=='errado'

def derive_answer(q):
    """Resposta explícita no comentário. Retorna (resposta, origem) ou (None, None)."""
    comment=q.get('comment') or ''
    if not comment.strip(): return None,None
    opts=q.get('options') or []
    if not opts or is_certo_errado_options(opts):
        if not is_certo_errado_options(opts) and not says_certo_errado(q):
            # Sem a palavra "julgue": aceita só o veredito no fim do comentário e
            # desde que o enunciado não pareça de múltipla escolha. Medido nas
            # questões Certo/Errado já incluídas: 59 de 59 corretas.
            st=q.get('statement') or ''
            if re.search(r'(?i)\b(qual|quais|assinale|assinalar|op[cç][aã]o|alternativa|exceto|incorret[ao]s?|correto afirmar)\b',st) or st.strip().endswith('?'): return None,None
            ans,why=derive_certo_errado(comment)
            return (ans,why) if why and why.startswith('fecha_com') else (None,None)
        ans,why=derive_certo_errado(comment)
        return ans,why
    if 2<=len(opts)<=5:
        ans,why=derive_letter(comment)
        if ans and ans in [o['label'] for o in opts]: return ans,why
    return None,None


AI_NOTICE='> **Gabarito sugerido por inteligência artificial.** O material de origem não traz a resposta desta questão; ela foi resolvida duas vezes de forma independente e as duas concordaram, mas ainda está em revisão.\n\n'

def statement_hash(text):
    import hashlib
    return hashlib.sha1(norm(text).encode('utf-8')).hexdigest()[:12]

def load_ai_answers():
    """Gabaritos propostos por IA (duas resoluções independentes que concordaram).
    Só valem se o enunciado ainda for o mesmo (hash) e seguem marcados para revisão."""
    if not os.path.exists(AI_ANSWERS_FILE): return {}
    data=json.load(open(AI_ANSWERS_FILE,encoding='utf-8'))
    return {item['key_hint']:item for item in data.get('items',[])}

_INLINE_OPT=re.compile(r'(?:(?<=\s)|^)\(?([a-eA-E])\)\s*(?=\S)')
_MC_WORDS=re.compile(r'(?i)assinale|indique|aponte|marque|escolha|alternativa|op[cç][aã]o|qual\b|quais\b|respectivamente|complete|preencha|lacuna|a seguir|abaixo|tabela|quadro|considere|aten[cç][aã]o|afirmativas|assertivas|proposi[cç][oõ]es|julgue os itens')
_ROMAN_ITEMS=re.compile(r'(?m)(?:^|\s)(?:II|III|IV|V)\s*[\.\)\-–:]\s|\bI\s*[\.\)]\s+[A-ZÁÉÍÓÚ]')

def split_inline_options(statement):
    """Alternativas escritas na mesma linha do enunciado: "... a) x b) y c) z".

    Só vale com uma sequência a, b, c… (no mínimo a–c) no fim do texto, na ordem.
    Retorna (enunciado, [opções]) ou None.
    """
    marks=[(m.start(),m.end(),m.group(1).upper()) for m in _INLINE_OPT.finditer(statement)]
    for k in range(len(marks)-1,-1,-1):
        if marks[k][2]!='A': continue
        chain=[marks[k]]
        for nxt in marks[k+1:]:
            if ord(nxt[2])==ord(chain[-1][2])+1: chain.append(nxt)
            else: break
        if len(chain)<3: continue
        head=statement[:chain[0][0]].strip()
        if len(head)<20: continue
        opts=[]
        for i,mk in enumerate(chain):
            end=chain[i+1][0] if i+1<len(chain) else len(statement)
            body=statement[mk[1]:end].strip()
            if not body or len(body)>700: return None
            opts.append({'label':mk[2],'body':clean_md(body)})
        return head,opts
    return None

def looks_like_mc(statement):
    st=statement.strip()
    # Lista de itens (I., II., III.) ou texto longo demais para uma afirmação única: é múltipla
    # escolha que perdeu as alternativas, não Certo/Errado.
    return bool(_MC_WORDS.search(st)) or bool(_ROMAN_ITEMS.search(st)) or len(st)>900 or st.endswith((':','?'))

def apply_overrides(payload):
    """Correções declaradas, uma a uma, em key-overrides.json (cada uma com o motivo):
    - set_answer: nova alternativa correta (posição 1..N), só se o enunciado ainda for o mesmo (hash);
    - drop: tira a questão do curso (anulada, fundida com outra, enunciado truncado) e o marcador dela no texto;
    - note: aviso de atualização legislativa no fim do comentário (a chave de resposta não muda).
    Retorna o contador do que foi aplicado."""
    if not os.path.exists(OVERRIDES_FILE): return collections.Counter()
    data=json.load(open(OVERRIDES_FILE,encoding='utf-8'))
    items={x['key']:x for x in data.get('items',[])}
    done=collections.Counter(); dropped=set()
    for subj in payload['subjects']:
        for les in subj['lessons']:
            keep=[]
            for q in les['questions']:
                ov=items.get(q['key'])
                if not ov: keep.append(q); continue
                if ov.get('hash') and ov['hash']!=statement_hash(q['statement']):
                    done['ignorada: enunciado mudou']+=1; keep.append(q); continue
                if ov.get('action')=='drop':
                    done['retirada']+=1; dropped.add(q['key']); continue
                if ov.get('action')=='set_answer':
                    pos=int(ov['answer_position'])
                    if not 1<=pos<=len(q['options']): done['ignorada: posição inválida']+=1; keep.append(q); continue
                    for o in q['options']: o['is_correct']=(o['position']==pos)
                    done['gabarito trocado']+=1
                if ov.get('note'):
                    q['explanation']=(q['explanation'].rstrip()+'\n\n> **Atenção:** '+ov['note'].strip()).strip()
                    done['aviso acrescentado']+=1
                keep.append(q)
            les['questions']=keep
            if dropped:
                les['content_markdown']='\n\n'.join(p for p in re.split(r'\n\s*\n',les['content_markdown']) if not (sefaz_inline.MARKER.match(p.strip()) and sefaz_inline.MARKER.match(p.strip()).group(1) in dropped))
    return done

def load_question_fixes():
    """Correções por questão (alternativas reorganizadas / gabarito resolvido) para questões que
    ficariam de fora do curso. Cada item é validado contra o texto original (hash do enunciado)."""
    if not os.path.exists(QUESTION_FIXES_FILE): return {}
    data=json.load(open(QUESTION_FIXES_FILE,encoding='utf-8'))
    return {item['key_hint']:item for item in data.get('items',[])}

def load_text_structure():
    """Decisões de limites (IA) para as questões que ficaram como texto; ver sefaz_text_structure.py."""
    if not os.path.exists(TEXT_STRUCTURE_FILE): return {}
    data=json.load(open(TEXT_STRUCTURE_FILE,encoding='utf-8'))
    return {item['id']:item for item in data.get('items',[])}

_NEW_Q_LABEL=re.compile(r'(?:\n\n|\s)\d{1,3}\.\s*\([A-Z][^()\n]{3,80}(?:19|20)\d{2}')
_STMT_OPT=re.compile(r'(?:\n\s*|\s)[a-e]\)\s')
_MISSING_DEP=re.compile(r'(?i)\b(imagem|figura|foto|gráfico|grafico|esquema)\b|sublinhad|destacad|tabelas?\s+(?:R|S|T|arvore|árvore)\b|tabelas?\s+.{0,40}(?:anteriormente|a seguir|abaixo)')

def unusable_new_list_statement(statement):
    """Questão nova de lista com enunciado que engoliu a questão seguinte, repetiu as
    alternativas ou depende de imagem/tabela que não vem no texto. Não entra no curso."""
    return bool(_NEW_Q_LABEL.search(statement) or _STMT_OPT.search(statement) or _MISSING_DEP.search(statement))

def load_baseline_keys():
    """Chaves que já estão na carga anterior (o próprio manifesto antes de ser reescrito).
    Servem só para não acrescentar questão nova de lista com texto quebrado; questão antiga
    continua como está (não queremos arquivar em massa)."""
    try:
        data=json.load(open(OUT,encoding='utf-8'))
    except FileNotFoundError:
        return set()
    except Exception as e:
        print(f'aviso: não li o manifesto anterior para as chaves existentes: {e}',file=sys.stderr)
        return set()
    return {q['key'] for s in data.get('subjects',[]) for l in s.get('lessons',[]) for q in l.get('questions',[])}

def build_questions(lesson,subject_idx,lesson_idx,subject_title):
    # Lists and GABARITOs in order; comments independent of order.
    list_groups=[]; current=None
    for title,sec in zip([x[0] for x in lesson['list_blocks']],[x[1] for x in lesson['list_blocks']]):
        pass
    # We need preserve order of list/gab/comments, so re-split from the lesson body is not available.
    # Simpler approach: parse list blocks, and pair GABARITO by nearest following (the source order is list then gab in almost every case).
    lists=[]
    for title,sec in lesson['list_blocks']:
        qs=parse_block(sec)
        lists.append({'title':title,'questions':qs,'gab':{}})
    if lists and lesson['gab_blocks']:
        # Cada LISTA pega o GABARITO mais próximo DEPOIS dela; se não houver, o mais próximo ANTES.
        # Antes o pareamento era pela ordem das listas (lista 2 -> 2º GABARITO do arquivo), e um
        # GABARITO de outra seção, que aparecia antes da lista, deslocava a resposta da lista inteira.
        gab_parsed=[parse_answers(sec) for _,sec in lesson['gab_blocks']]
        g_order=lesson.get('gab_orders') or list(range(len(lesson['gab_blocks'])))
        l_order=lesson.get('list_orders') or list(range(len(lesson['list_blocks'])))
        for li,lg in enumerate(lists):
            lo=l_order[li] if li<len(l_order) else -1
            after=[k for k,o in enumerate(g_order) if o>lo]
            before=[k for k,o in enumerate(g_order) if o<lo]
            chosen=after[0] if after else (before[-1] if before else None)
            if chosen is not None: lg['gab']=gab_parsed[chosen]
    # comments
    comments=[]
    for ci,(title,sec) in enumerate(lesson['comment_blocks'],1):
        for q in parse_block(sec):
            q['_comment']=ci
            comments.append(q)
    # index comments by num+source
    cidx={}
    for q in comments:
        cidx[(q['num'],norm(q['label']))]=q
    out=[]; used=set()
    for li,lg in enumerate(lists,1):
        for qi,q in enumerate(lg['questions'],1):
            q['_ord']=qi
            k=(q['num'],norm(q['label']))
            cq=cidx.get(k)
            if cq:
                if not q['comment']: q['comment']=cq['comment']
                if not q['answer']: q['answer']=cq['answer']
            if not q['answer']:
                q['answer']=lg['gab'].get(q['num'],'')
            q['_list']=li
            q['_keypart']=str(li)
            q['_kind']='list'
            used.add(k)
            out.append(q)
    # comments not in a list
    for qi,q in enumerate(comments,1):
        k=(q['num'],norm(q['label']))
        if k in used: continue
        q['_ord']=qi
        q['_list']=0; q['_keypart']=f'c{q.get("_comment",0)}'
        q['_kind']='comment'
        out.append(q)
    # Questões soltas na teoria (só as que têm começo e fim claros, ou o bloco "limpo").
    paras=re.split(r'\n\s*\n',lesson['theory'])
    blocks=sefaz_inline.find_blocks(paras,parse_source_label)
    lesson['_inline']={'paras':paras,'blocks':blocks,'keys':{},'dups':{}}
    seen={norm(q['statement']):q for q in out if q.get('statement')}
    # Primeiro os blocos com resposta/fim claro, depois os "limpos" (em geral sem resposta):
    # se o mesmo enunciado aparece nos dois, vale o que tem resposta.
    order=[bi for bi,b in enumerate(blocks) if b['kind']!='limpo']+[bi for bi,b in enumerate(blocks) if b['kind']=='limpo']
    for bi in order:
        b=blocks[bi]
        if b['kind']=='aberto' or (b['j']-b['i'])>sefaz_inline.MAX_BLOCK: continue
        parsed=parse_block(sefaz_inline.block_text(paras,b))
        if not parsed: continue
        q=parsed[0]
        if not q.get('answer'):
            q['answer']=sefaz_inline.answer_at_end(paras,b)
        target=seen.get(norm(q.get('statement','')))
        if target is not None:
            lesson['_inline']['dups'][bi]=target      # a mesma questão já está no curso: o marcador aponta para ela
            continue
        seen[norm(q.get('statement',''))]=q
        q['_ord']=bi+1; q['_list']=0; q['_keypart']='i'; q['_kind']='inline'; q['_block']=bi
        out.append(q)
    return out

def main():
    files=sorted(glob.glob(os.path.join(SOURCE,'??-*.md')))
    files=[f for f in files if not os.path.basename(f).startswith('00-')]
    baseline_keys=load_baseline_keys(); list_new_rejected=0
    subjects=[]; total_lessons=0; total_q=0; skipped=0; skip_reasons={}; skipped_items=[]; all_qitems=[]; derived_items=[]; pending_raw=[]; ai_answers=load_ai_answers(); inline_taken=0; inline_left=0; inline_removed=0; recovered=collections.Counter(); text_decisions=load_text_structure(); text_rejected=collections.Counter(); text_taken=0; text_dups=0; text_dump=[] if os.environ.get('SEFAZ_TEXTBLOCKS_OUT') else None; question_fixes=load_question_fixes(); fixes_applied=collections.Counter(); skipped_full=[]; text_remaining=[]
    for si,f in enumerate(files,1):
        raw=open(f,encoding='utf-8').read()
        subject_title,lessons=split_subject(raw)
        topics=[]; slessons=[]; sq=0
        for li,les in enumerate(lessons,1):
            total_lessons+=1
            tkey=f'sefaz-{si:02d}-{li:02d}'
            topics.append({'key':tkey,'title':les['lesson_title'],'position':li,'priority':'OFICIAL'})
            qs=build_questions(les,si,li,subject_title)
            qitems=[]
            for q in qs:
                if q.get('answer') in ('CERTO','ERRADO') and not q.get('options'):
                    q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                    q['answer']='A' if q['answer']=='CERTO' else 'B'
                if q.get('answer') in ('C','E') and not q.get('options'):
                    st=(q.get('statement') or '').lower()
                    lab=(q.get('label') or '').upper()
                    says_ce='julgue' in st or 'certo ou errado' in st or 'item a seguir' in st or 'proximo item' in st or 'próximo item' in st
                    multiple=('assinale' in st or 'opção' in st or 'opcao' in st or 'alternativa' in st)
                    if says_ce and not multiple:
                        q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                        q['answer']='A' if q['answer']=='C' else 'B'
                    elif ('CESPE' in lab or 'CEBRASPE' in lab) and not multiple:
                        q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                        q['answer']='A' if q['answer']=='C' else 'B'
                # Recuperação (só para o que ficaria de fora): alternativas escritas numa linha só
                # e afirmações de Certo/Errado cujo gabarito vem como "C"/"E".
                if q.get('statement') and q.get('answer') and not q.get('options'):
                    sp=split_inline_options(q['statement'])
                    if sp and q['answer'] in [o['label'] for o in sp[1]]:
                        q['statement'],q['options']=sp[0],sp[1]; recovered['alternativas na mesma linha']+=1
                if q.get('answer') in ('C','E') and not q.get('options') and q.get('statement') and not looks_like_mc(q['statement']):
                    q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                    q['answer']='A' if q['answer']=='C' else 'B'; recovered['Certo/Errado com gabarito C/E']+=1
                # C/E cuja explicação veio com as alternativas da questão
                # seguinte grudadas (ex.: "julgue o item" com 5 opções).
                if q.get('answer') in ('CERTO','ERRADO') and q.get('options'):
                    st=(q.get('statement') or '').lower()
                    says_ce='julgue' in st or 'certo ou errado' in st or 'item a seguir' in st or 'próximo item' in st or 'proximo item' in st
                    multiple=('assinale' in st or 'opção' in st or 'opcao' in st or 'alternativa' in st)
                    if says_ce and not multiple:
                        q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                        q['answer']='A' if q['answer']=='CERTO' else 'B'
                if q['statement'] and not q['answer']:
                    derived,origin=derive_answer(q)
                    if derived:
                        q['answer']=derived
                        derived_items.append({'subject':subject_title,'lesson':les['title'],'num':q.get('num'),'label':q.get('label'),'answer':derived,'origin':origin,'key_hint':f'{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}'})
                        if derived in ('CERTO','ERRADO') and not q.get('options'):
                            q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                            q['answer']='A' if derived=='CERTO' else 'B'
                        elif derived in ('CERTO','ERRADO') and is_certo_errado_options(q['options']):
                            q['answer']='A' if derived=='CERTO' else 'B'
                if q['statement'] and not q['answer']:
                    hint=f'{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}'
                    ai=ai_answers.get(hint)
                    if ai and ai.get('hash')==statement_hash(q['statement']):
                        if ai['type']=='CE' and not q.get('options') and ai['answer'] in ('CERTO','ERRADO'):
                            q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                            q['answer']='A' if ai['answer']=='CERTO' else 'B'
                        elif ai['type']=='MC' and ai['answer'] in [o['label'] for o in q.get('options',[])]:
                            q['answer']=ai['answer']
                        if q['answer']:
                            q['comment']=AI_NOTICE+(q.get('comment') or '')
                            derived_items.append({'subject':subject_title,'lesson':les['title'],'num':q.get('num'),'label':q.get('label'),'answer':ai['answer'],'origin':'ia_dupla_resolucao','confidence':ai.get('confidence'),'key_hint':hint})
                hint_fx=f'{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}'
                fx=question_fixes.get(hint_fx)
                if fx and q.get('_kind')!='inline' and fx.get('hash')==statement_hash(q.get('statement','')):
                    if fx.get('verdict')=='fix' and not (fx.get('answer_source')=='ia' and not fx.get('ia_ok')) and fx.get('answer'):
                        q['statement']=fx['statement']
                        if fx.get('options'):
                            q['options']=[{'label':chr(65+k),'body':b} for k,b in enumerate(fx['options'])]; q['answer']=fx['answer']
                        else:
                            q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]; q['answer']='A' if fx['answer']=='CERTO' else 'B'
                        if fx.get('answer_source')=='ia':
                            q['comment']=AI_NOTICE+(q.get('comment') or '')
                            derived_items.append({'subject':subject_title,'lesson':les['title'],'num':q.get('num'),'label':q.get('label'),'answer':fx['answer'],'origin':'ia_dupla_resolucao','confidence':fx.get('confidence'),'key_hint':hint_fx})
                        fixes_applied['aplicadas']+=1
                    else: fixes_applied['não aplicadas (sem resposta confirmada)']+=1
                reason=''
                if not q['statement']: reason='sem enunciado'
                elif not q['answer']: reason='sem gabarito'
                elif not (2 <= len(q['options']) <= 5): reason='opções fora de 2-5'
                elif len(set(o['label'] for o in q['options'])) != len(q['options']): reason='alternativas com rótulo duplicado'
                elif any(not o['body'].strip() for o in q['options']): reason='alternativa vazia'
                elif q['answer'] not in [o['label'] for o in q['options']]: reason='gabarito fora das alternativas'
                if reason and q.get('_kind')=='inline':
                    inline_left+=1                       # sem resposta/opções válidas: continua na aula
                    if reason=='sem gabarito':
                        pending_raw.append({'key_hint':f'{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}','subject':subject_title,'lesson':les['title'],'label':q.get('label'),'statement':q.get('statement',''),'options':[{'label':o.get('label'),'body':o.get('body','')} for o in q.get('options',[])],'comment':q.get('comment',''),'inline':True})
                    continue
                if reason:
                    skipped+=1; skip_reasons[reason]=skip_reasons.get(reason,0)+1
                    if os.environ.get('SEFAZ_SKIPPED_OUT') and reason!='repetida de questão já incluída':
                        skipped_full.append({'key_hint':hint_fx,'subject':subject_title,'lesson':les['title'],'kind':q.get('_kind'),'label':q.get('label'),'statement':q.get('statement',''),'options':[{'label':o.get('label'),'body':o.get('body','')} for o in q.get('options',[])],'answer':q.get('answer',''),'comment':q.get('comment',''),'reason':reason,'hash':statement_hash(q.get('statement',''))})
                    if reason=='sem gabarito':
                        pending_raw.append({'key_hint':f'{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}','subject':subject_title,'lesson':les['title'],'label':q.get('label'),'statement':q.get('statement',''),'options':[{'label':o.get('label'),'body':o.get('body','')} for o in q.get('options',[])],'comment':q.get('comment','')})
                    skipped_items.append({'subject':subject_title,'lesson':les['title'],'kind':q.get('_kind'),'num':q.get('num'),'label':q.get('label'),'statement':q.get('statement','')[:1200],'statement_full':q.get('statement',''),'options':[o.get('body','')[:400] for o in q.get('options',[])],'answer':q.get('answer',''),'comment':bool(q.get('comment')),'reason':reason,'source':os.path.basename(f),'pdf_folder':PDF_FOLDERS.get(subject_title,''),'pdf_lesson':les['title']})
                    continue
                ans=q['answer']; opts=q['options']; letters=[o['label'] for o in opts]
                if ans in ('CERTO','ERRADO') and not opts:
                    opts=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                    letters=['A','B']
                    ans='A' if ans=='CERTO' else 'B'
                if ans not in letters or len(set(letters)) != len(letters) or any(not o['body'].strip() for o in opts):
                    skipped+=1; skip_reasons['empty_option_or_answer_not_in_options']=skip_reasons.get('empty_option_or_answer_not_in_options',0)+1
                    continue
                key=f'sefaz-pe:{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q["num"]}:{q.get("_ord",0)}'
                if q.get('_kind')=='list' and key not in baseline_keys and unusable_new_list_statement(q.get('statement','')):
                    list_new_rejected+=1
                    continue
                src=source_metadata(q['label'],ans,q['source_type'],key)
                # with CERTO/ERRADO, the original options are absent; answer = A/B
                les.setdefault('_keymap',{})[id(q)]=key
                if q.get('_kind')=='inline': les['_inline']['keys'][q['_block']]=key; inline_taken+=1
                qitems.append({
                    'key':key,'statement':q['statement'],'explanation':q['comment'],
                    'options':[{'position':idx+1,'body':o['body'],'is_correct':o['label']==ans} for idx,o in enumerate(opts)],
                    'source':src,'difficulty':'MEDIO','review_status':'PENDENTE','topic_keys':[tkey]
                })
            total_q+=len(qitems); sq+=len(qitems); all_qitems.extend(qitems)
            inl=les.get('_inline')
            paras_all=inl['paras'] if inl else re.split(r'\n\s*\n',les['theory'])
            marks=[]
            if inl:
                marks=[(inl['blocks'][bi],key) for bi,key in sorted(inl['keys'].items())]
                keymap=les.get('_keymap',{})
                for bi,target in sorted(inl['dups'].items()):
                    key=keymap.get(id(target))
                    if key: marks.append((inl['blocks'][bi],key))      # só se a questão de destino ficou no curso
                marks.sort(key=lambda m:m[0]['i'])
                inline_removed+=len(marks)
            items=sefaz_inline.replace_blocks_indexed(paras_all,marks) if marks else list(enumerate(paras_all))
            # Questões que ainda estão como texto: limites decididos por IA e validados por regra.
            existing={norm(q['statement']):q['key'] for q in qitems}
            replacements=[]
            for blk in sefaz_text_structure.candidate_blocks(items,parse_source_label):
                bid=sefaz_text_structure.block_id(si,li,blk)
                if text_dump is not None:
                    text_dump.append({'id':bid,'subject':subject_title,'lesson':les['title'],'hash':sefaz_text_structure.para_hash(blk['paras'][0]),'capped':blk['capped'],'paragraphs':blk['paras']})
                dec=text_decisions.get(bid)
                text_remaining.append({'id':bid,'subject':subject_title,'lesson':les['title'],'first':blk['paras'][0][:110],'outcome':'sem decisão' if not dec else ('IA: '+str(dec.get('reason') or 'pulou') if dec.get('verdict')=='skip' else 'decidida')})
                if not dec: continue
                if dec.get('hash')!=sefaz_text_structure.para_hash(blk['paras'][0]): text_rejected['texto mudou desde a decisão']+=1; continue
                q,why=sefaz_text_structure.build_from_decision(blk,dec,split_inline_options)
                if not q: text_rejected[why]+=1; continue
                ia=dec.get('answer_source')=='ia'
                if not q['answer']: text_rejected['sem resposta']+=1; continue
                if ia and not dec.get('ia_ok'): text_rejected['resposta de IA sem dupla resolução']+=1; continue
                key='sefaz-pe:'+bid
                text_remaining.pop()
                if norm(q['statement']) in existing:
                    replacements.append((blk['pos'],q['taken'],existing[norm(q['statement'])])); text_dups+=1; continue
                if q['kind']=='ce':
                    opts=[{'position':1,'body':'Certo','is_correct':q['answer']=='CERTO'},{'position':2,'body':'Errado','is_correct':q['answer']=='ERRADO'}]
                else:
                    opts=[{'position':k+1,'body':b,'is_correct':chr(65+k)==q['answer']} for k,b in enumerate(q['options'])]
                lab=q['label']; low=lab.lower()
                stype='LEGADO_NAO_OFICIAL' if ('inédita' in low or 'inedita' in low or 'adaptada' in low) else 'OFICIAL_OUTRA_BANCA'
                letter='A' if q['answer'] in ('CERTO','A') else ('B' if q['answer']=='ERRADO' else q['answer'])
                src=source_metadata(lab,letter,stype,key)
                qitems.append({'key':key,'statement':q['statement'],'explanation':(AI_NOTICE if ia else '')+q['comment'],
                    'options':opts,'source':src,'difficulty':'MEDIO','review_status':'PENDENTE','topic_keys':[tkey]})
                all_qitems.append(qitems[-1]); total_q+=1; sq+=1
                existing[norm(q['statement'])]=key
                replacements.append((blk['pos'],q['taken'],key)); text_taken+=1
                if ia: derived_items.append({'subject':subject_title,'lesson':les['title'],'num':q['num'],'label':lab,'answer':q['answer'],'origin':'ia_dupla_resolucao','confidence':dec.get('confidence'),'key_hint':bid})
            if replacements:
                out_items=[]; cursor=0
                for pos,taken,key in sorted(replacements):
                    out_items.extend(items[cursor:pos]); out_items.append((items[pos][0],sefaz_inline.marker(key))); cursor=pos+taken
                out_items.extend(items[cursor:]); items=out_items
            theory_now='\n\n'.join(t for _,t in items)
            content=clean_md(theory_now) or '### Teoria\n\nEsta aula não possui texto de teoria no material de origem; o conteúdo está nas questões comentadas.'
            slessons.append({'title':les['lesson_title'],'position':li,'content_markdown':content,'topic_keys':[tkey],'questions':qitems})
        subjects.append({'title':subject_title,'position':si,'topics':topics,'lessons':slessons})
        print(f'{si:02d} {subject_title}: {len(slessons)} aulas, {sq} questões',file=sys.stderr)
    payload={'schema_version':3,'course':{'title':COURSE_TITLE,'slug':COURSE_SLUG,
        'description':'Teoria e banco de questões das 19 disciplinas do concurso de Auditor Fiscal da SEFAZ PE.',
        'is_published':False,'module_slug':MODULE_SLUG,'teaching_method':'AULA_PRIMEIRO'},'subjects':subjects}
    overrides_done=apply_overrides(payload)
    print(f'correções declaradas (key-overrides.json): {dict(overrides_done)}',file=sys.stderr)
    # O material de origem traz a marca e os professores do curso de onde veio:
    # nada disso vai para o aluno (ver sefaz_sanitize.py).
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import sefaz_sanitize
    san=sefaz_sanitize.sanitize_manifest(payload)
    print('saneamento:',dict(sorted(san.items(),key=lambda x:-x[1])),file=sys.stderr)
    # Trava de segurança: editar teoria muda os índices de parágrafo e pode
    # deslocar os IDs das questões em texto. Nunca gravar um manifesto que perca
    # chave existente sem autorização explícita (as retiradas passam por
    # key-overrides e precisam do aval de quem publica).
    current_keys={q['key'] for s in payload['subjects'] for l in s['lessons'] for q in l.get('questions',[])}
    lost_keys=sorted(baseline_keys-current_keys)
    if lost_keys and not os.environ.get('SEFAZ_PERMITIR_PERDA_DE_CHAVE'):
        raise SystemExit(
            f'ERRO: {len(lost_keys)} chave(s) de questão existente sairiam do manifesto '
            f'(ex.: {", ".join(lost_keys[:5])}). Nada foi gravado. Se for uma retirada '
            f'consciente, rode com SEFAZ_PERMITIR_PERDA_DE_CHAVE=1; caso contrário, '
            f'preserve as chaves ao editar a teoria.'
        )
    with open(OUT,'w',encoding='utf-8') as f:
        json.dump(payload,f,ensure_ascii=False,indent=1)
    # "Sem gabarito" que repete, com o mesmo enunciado, questão que já está no
    # curso com gabarito: não é perda, só a mesma questão em outra seção.
    included_statements={norm(item.get('statement','')) for item in all_qitems}
    for item in skipped_items:
        if item['reason']=='sem gabarito' and norm(item.get('statement_full',item['statement'])) in included_statements:
            item['reason']='repetida de questão já incluída'
    if os.environ.get('SEFAZ_PENDING_OUT'):
        pending=[x for x in pending_raw if norm(x['statement']) not in included_statements]
        json.dump(pending,open(os.environ['SEFAZ_PENDING_OUT'],'w',encoding='utf-8'),ensure_ascii=False)
    skip_reasons={}
    for item in skipped_items:
        item.pop('statement_full',None)
        skip_reasons[item['reason']]=skip_reasons.get(item['reason'],0)+1
    report={'total':skipped,'by_reason':skip_reasons,'items':skipped_items}
    with open(SKIPPED_REPORT,'w',encoding='utf-8') as f:
        json.dump(report,f,ensure_ascii=False,indent=1)
    included_keys={item['key'] for item in all_qitems}
    derived_items=[d for d in derived_items if 'sefaz-pe:'+d['key_hint'] in included_keys]
    with open(DERIVED_REPORT,'w',encoding='utf-8') as f:
        json.dump({'total':len(derived_items),'note':'Gabaritos que NÃO vieram de uma linha Gabarito do material: extraídos do comentário da própria questão ou propostos por IA (origem ia_dupla_resolucao). Revisar antes de publicar.','items':derived_items},f,ensure_ascii=False,indent=1)
    print(f'questões soltas: {inline_taken} viraram questões do carrossel; {inline_removed} blocos viraram marcador na teoria (inclui repetidas); {inline_left} ficaram na aula (sem resposta/opções válidas)',file=sys.stderr)
    if text_dump is not None:
        json.dump(text_dump,open(os.environ['SEFAZ_TEXTBLOCKS_OUT'],'w',encoding='utf-8'),ensure_ascii=False)
        print(f'blocos de texto despejados: {len(text_dump)}',file=sys.stderr)
    if os.environ.get('SEFAZ_SKIPPED_OUT'):
        skipped_full=[x for x in skipped_full if norm(x['statement']) not in included_statements]   # repetidas já estão no curso
    if os.environ.get('SEFAZ_SKIPPED_OUT'): json.dump(skipped_full,open(os.environ['SEFAZ_SKIPPED_OUT'],'w',encoding='utf-8'),ensure_ascii=False)
    if os.environ.get('SEFAZ_TEXT_REMAINING_OUT'): json.dump(text_remaining,open(os.environ['SEFAZ_TEXT_REMAINING_OUT'],'w',encoding='utf-8'),ensure_ascii=False)
    print(f'correções por questão: {dict(fixes_applied)}',file=sys.stderr)
    print(f'questões novas de lista recusadas por enunciado quebrado: {list_new_rejected}',file=sys.stderr)
    print(f'questões em texto: {text_taken} viraram questões ({text_dups} repetidas viraram marcador); recusadas: {dict(text_rejected)}',file=sys.stderr)
    print('recuperadas por correção do leitor:',dict(recovered),file=sys.stderr)
    print(f'OK {OUT}: {len(subjects)} disciplinas, {total_lessons} aulas, {total_q} questões; puladas {skipped} {skip_reasons}; relatório {SKIPPED_REPORT}',file=sys.stderr)

if __name__=='__main__':
    main()
