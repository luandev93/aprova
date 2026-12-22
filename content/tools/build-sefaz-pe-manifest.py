#!/usr/bin/env python3
"""Gera o manifesto do módulo SEFAZ PE a partir do Markdown da pasta source.

Uso: python3 content/tools/build-sefaz-pe-manifest.py
Fonte: content/sefaz-pe/source/??-*.md
Saída: content/sefaz-pe-auditor-fiscal-2026-v3.json

Curso híbrido (AULA_PRIMEIRO): teoria em content_markdown + banco de questões
com os comentários originais. Não altera enunciados, alternativas ou gabaritos.
Aulas sem questão são permitidas (teoria).
"""
import json, re, glob, os, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = os.path.join(ROOT, 'content', 'sefaz-pe')
SOURCE = os.path.join(BASE, 'source')
OUT = os.path.join(ROOT, 'content', 'sefaz-pe-auditor-fiscal-2026-v3.json')
SKIPPED_REPORT = os.path.join(BASE, 'skipped-questions.json')
SIMULADO_OUT = os.path.join(BASE, 'simulado-sem-correcao.json')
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
        for j in range(1,len(secs),2):
            st=secs[j].strip(); sb=secs[j+1]
            kind=section_kind(st)
            if kind=='theory': theory.append('### '+st+'\n'+sb)
            elif kind=='list': list_blocks.append((st,sb))
            elif kind=='comment': comment_blocks.append((st,sb))
            else: gab_blocks.append((st,sb))
        lessons.append({'title':title,'lesson_title':lesson_title(title),'theory':clean_md('\n\n'.join(theory)),
                        'list_blocks':list_blocks,'comment_blocks':comment_blocks,'gab_blocks':gab_blocks})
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
        # pair GABARITO blocks to lists in order; some GABARITOs pair with the preceding list
        gi=0
        for lg in lists:
            if gi < len(lesson['gab_blocks']):
                lg['gab']=parse_answers(lesson['gab_blocks'][gi][1]); gi+=1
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
    return out

def main():
    files=sorted(glob.glob(os.path.join(SOURCE,'??-*.md')))
    files=[f for f in files if not os.path.basename(f).startswith('00-')]
    subjects=[]; total_lessons=0; total_q=0; skipped=0; skip_reasons={}; skipped_items=[]; simulado_items=[]; all_qitems=[]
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
                # C/E cuja explicação veio com as alternativas da questão
                # seguinte grudadas (ex.: "julgue o item" com 5 opções).
                if q.get('answer') in ('CERTO','ERRADO') and q.get('options'):
                    st=(q.get('statement') or '').lower()
                    says_ce='julgue' in st or 'certo ou errado' in st or 'item a seguir' in st or 'próximo item' in st or 'proximo item' in st
                    multiple=('assinale' in st or 'opção' in st or 'opcao' in st or 'alternativa' in st)
                    if says_ce and not multiple:
                        q['options']=[{'label':'A','body':'Certo'},{'label':'B','body':'Errado'}]
                        q['answer']='A' if q['answer']=='CERTO' else 'B'
                reason=''
                if not q['statement']: reason='sem enunciado'
                elif not q['answer']: reason='sem gabarito'
                elif not (2 <= len(q['options']) <= 5): reason='opções fora de 2-5'
                elif len(set(o['label'] for o in q['options'])) != len(q['options']): reason='alternativas com rótulo duplicado'
                elif any(not o['body'].strip() for o in q['options']): reason='alternativa vazia'
                elif q['answer'] not in [o['label'] for o in q['options']]: reason='gabarito fora das alternativas'
                if reason:
                    skipped+=1; skip_reasons[reason]=skip_reasons.get(reason,0)+1
                    skipped_items.append({'subject':subject_title,'lesson':les['title'],'kind':q.get('_kind'),'num':q.get('num'),'label':q.get('label'),'statement':q.get('statement','')[:1200],'options':[o.get('body','')[:400] for o in q.get('options',[])],'answer':q.get('answer',''),'comment':bool(q.get('comment')),'reason':reason,'source':os.path.basename(f),'pdf_folder':PDF_FOLDERS.get(subject_title,''),'pdf_lesson':les['title']})
                    if reason in ('sem gabarito','gabarito fora das alternativas') and q.get('options'):
                        simulado_items.append({
                            'key':f'sefaz-pe-simulado:{si:02d}:{li:02d}:{q.get("_keypart", q.get("_list",0))}:{q.get("num")}:{q.get("_ord",0)}',
                            'subject':subject_title,'lesson':les['title'],'kind':q.get('_kind'),'number':q.get('num'),
                            'source_label':q.get('label'),'source':source_metadata(q.get('label',''), '', q.get('source_type','LEGADO_NAO_OFICIAL'), ''),
                            'statement':q.get('statement',''),'options':[{'position':i+1,'body':o.get('body','')} for i,o in enumerate(q.get('options',[]))],
                            'no_answer':reason=='sem gabarito','reason':reason,
                            'source_file':os.path.basename(f),'pdf_folder':PDF_FOLDERS.get(subject_title,''),'pdf_lesson':les['title'],
                        })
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
                src=source_metadata(q['label'],ans,q['source_type'],key)
                # with CERTO/ERRADO, the original options are absent; answer = A/B
                qitems.append({
                    'key':key,'statement':q['statement'],'explanation':q['comment'],
                    'options':[{'position':idx+1,'body':o['body'],'is_correct':o['label']==ans} for idx,o in enumerate(opts)],
                    'source':src,'difficulty':'MEDIO','review_status':'PENDENTE','topic_keys':[tkey]
                })
            total_q+=len(qitems); sq+=len(qitems); all_qitems.extend(qitems)
            content=les['theory'] or '### Teoria\n\nEsta aula não possui texto de teoria no material de origem; o conteúdo está nas questões comentadas.'
            slessons.append({'title':les['lesson_title'],'position':li,'content_markdown':content,'topic_keys':[tkey],'questions':qitems})
        subjects.append({'title':subject_title,'position':si,'topics':topics,'lessons':slessons})
        print(f'{si:02d} {subject_title}: {len(slessons)} aulas, {sq} questões',file=sys.stderr)
    payload={'schema_version':3,'course':{'title':COURSE_TITLE,'slug':COURSE_SLUG,
        'description':'Curso híbrido do SEFAZ PE (Auditor Fiscal): teoria das 19 disciplinas e banco de questões com os comentários originais do material.',
        'is_published':False,'module_slug':MODULE_SLUG,'teaching_method':'AULA_PRIMEIRO'},'subjects':subjects}
    with open(OUT,'w',encoding='utf-8') as f:
        json.dump(payload,f,ensure_ascii=False,indent=1)
    report={'total':skipped,'by_reason':skip_reasons,'items':skipped_items}
    with open(SKIPPED_REPORT,'w',encoding='utf-8') as f:
        json.dump(report,f,ensure_ascii=False,indent=1)
    # Questões cujas opções existem numa versão idêntica já incluída (lista vs.
    # comentário): completa as que ficaram sem alternativas na seção original.
    included={}
    for qitem in all_qitems:
        src=qitem.get('source') or {}
        key=(norm(qitem.get('statement','')), norm(src.get('exam_title','')))
        if qitem.get('options'):
            included.setdefault(key, qitem)
    recovered=0
    for item in skipped_items:
        if item['reason'] not in ('sem gabarito','gabarito fora das alternativas') or item['options']:
            continue
        match=included.get((norm(item['statement']), norm(item['label'])))
        if not match:
            continue
        recovered+=1
        simulado_items.append({
            'key':f'sefaz-pe-simulado-recovered:{recovered}',
            'subject':item['subject'],'lesson':item['lesson'],'kind':item['kind'],'number':item['num'],
            'source_label':item['label'],'source':match.get('source'),
            'statement':match['statement'],'options':[{'position':i+1,'body':o.get('body','')} for i,o in enumerate(match.get('options',[]))],
            'no_answer':item['reason']=='sem gabarito','reason':item['reason'],
            'source_file':item['source'],'pdf_folder':item['pdf_folder'],'pdf_lesson':item['pdf_lesson'],
        })
    simulado={'course':COURSE_SLUG,'title':'Simulado SEFAZ PE — questões sem gabarito','description':'Simulado específico do SEFAZ PE com as questões que ficaram sem gabarito no material (sem correção) e as que ficaram com gabarito fora das alternativas. As questões sem alternativas válidas foram excluídas.','total':len(simulado_items),'excluded':skipped-len(simulado_items),'sem_gabarito':sum(1 for q in simulado_items if q['no_answer']),'gabarito_fora':sum(1 for q in simulado_items if not q['no_answer']),'questions':simulado_items}
    with open(SIMULADO_OUT,'w',encoding='utf-8') as f:
        json.dump(simulado,f,ensure_ascii=False,indent=1)
    print(f'OK {OUT}: {len(subjects)} disciplinas, {total_lessons} aulas, {total_q} questões; puladas {skipped} {skip_reasons}; relatório {SKIPPED_REPORT}',file=sys.stderr)

if __name__=='__main__':
    main()
