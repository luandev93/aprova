#!/usr/bin/env python3
"""Extract numbered items from the supplied PMGO multi-booklet PDF, without answers."""
import argparse,hashlib,json,re,unicodedata,zipfile
from pathlib import Path
from collections import Counter
import pdfplumber

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('source',type=Path)
parser.add_argument('--output',type=Path,default=Path('pmgo-extracted'))
args=parser.parse_args()
SOURCE=args.source
OUT=args.output;OUT.mkdir(parents=True,exist_ok=True)
COLUMNS=[('esquerda',(40,50,290,788)),('direita',(309,50,556,788))]

def tidy(text):
    # Preserve wording, hyphenation and printed line breaks; remove whitespace only.
    return '\n'.join(line.rstrip() for line in text.replace('\u00ad','').splitlines()).strip()

def normalize(text):
    # Line wrapping and soft hyphens must not create new questions.
    t=unicodedata.normalize('NFKC',text).casefold()
    t=re.sub(r'(?<=\w)-\s*\n\s*(?=\w)','',t)
    return re.sub(r'\s+','',t)

def collect_underlines(page, bbox):
    result=[]
    for rect in page.rects:
        if not (.6 <= rect['height'] <= .9 and 1 <= rect['width'] <= 245):continue
        if not (bbox[0] <= rect['x0'] and rect['x1'] <= bbox[2] and bbox[1] <= rect['top'] < bbox[3]):continue
        chars=[c for c in page.chars if rect['x0']-.5 <= (c['x0']+c['x1'])/2 <= rect['x1']+.5 and abs(c['bottom']-rect['bottom'])<1.6]
        if chars:
            phrase=pdfplumber.utils.extract_text(chars,y_tolerance=5).strip()
            result.append({'text':phrase,'bbox':[rect['x0'],rect['top'],rect['x1'],rect['bottom']]})
    return result

def parse_question(text,number,typ,page,col,underlines):
    matches=list(re.finditer(r'(?m)^\(([A-E])\)\s*',text))
    if [m.group(1) for m in matches]!=list('ABCDE'):
        raise ValueError(f'Tipo{typ} Q{number} p{page}: alternatives not A-E: {[m.group(1) for m in matches]}')
    stem=text[:matches[0].start()].strip()
    options=[{'letter':m.group(1),'text':text[m.end():matches[i+1].start() if i+1<len(matches) else len(text)].strip()} for i,m in enumerate(matches)]
    assert stem and all(o['text'] for o in options)
    highlights=[]
    for u in underlines:
        pattern=r'\s+'.join(re.escape(w) for w in u['text'].split())
        fields=[('statement',None,stem)]+[('option',o['letter'],o['text']) for o in options]
        found=False
        for field,letter,value in fields:
            m=re.search(pattern,value)
            if m:
                highlights.append(dict(u,field=field,option_letter=letter,start=m.start(),end=m.end()))
                found=True;break
        if not found:raise ValueError(f'Underline not matched: type{typ} Q{number} {u}')
    return {'underlined_spans':highlights,'id':f'PMGO-2022-CG-T{typ}-Q{number:03d}','booklet_type':typ,'question_number':number,'source_pdf_page':page,'source_column':col,'subject':('Língua Portuguesa' if number<=8 else 'Realidade do Estado de Goiás' if number<=10 else 'Conhecimentos Específicos'),'statement':stem,'options':options,'shared_text_id':f'TEXTO-PT-T{typ}' if number<=7 else None,'answer':None,'answer_status':'NOT_IN_UPLOADED_PDF','extraction_status':'EXTRACTED_STRUCTURE_CHECKED_NOT_EDITORIALLY_VALIDATED'}

booklets=[]
with pdfplumber.open(SOURCE) as pdf:
    current=None
    for pi,page in enumerate(pdf.pages,1):
        full=page.extract_text(y_tolerance=5) or ''
        cover=re.search(r'T([1-4])827002N',full)
        if cover:
            typ=f'{int(cover.group(1)):02d}'
            current={'type':typ,'cover_code':cover.group(0),'cover_pdf_page':pi,'objective_questions':[],'shared_texts':[],'discursive_questions':[]}
            booklets.append(current);continue
        if not current or not full.strip():continue
        if 'Instruções para Prova Discursiva' in full:continue
        if re.search(r'(?m)^Discursiva\s*$',full):
            # Essay statement spans the full page; stop at the first ruled answer line.
            text=tidy(page.crop((40,50,556,788)).extract_text(y_tolerance=5) or '')
            text=re.sub(r'^Discursiva\s*\n1\s*\n','',text)
            end=re.search(r'(?m)^1\s*\n[-–]{5,}',text)
            if end:text=text[:end.start()].strip()
            current['discursive_questions'].append({'number':1,'source_pdf_page':pi,'statement':text,'answer':None});continue
        words=page.extract_words(extra_attrs=['fontname','size'],y_tolerance=3)
        markers=[w for w in words if w['text'].isdigit() and 1<=int(w['text'])<=50 and 'Bold' in w['fontname'] and abs(w['size']-11.04)<.15 and min(abs(w['x0']-42.6),abs(w['x0']-311.69))<1 and 50<w['top']<788]
        # Text-base occurs on the first objective page of each type.
        base_parts=[]
        for col,bbox in COLUMNS:
            ms=sorted([w for w in markers if bbox[0]<=w['x0']<bbox[2]],key=lambda w:w['top'])
            if pi==current['cover_pdf_page']+1:
                pre_end=ms[0]['top']-.5 if ms else bbox[3]
                pre=tidy(page.crop((bbox[0],bbox[1],bbox[2],pre_end)).extract_text(y_tolerance=5) or '')
                if pre:base_parts.append(pre)
            for mi,m in enumerate(ms):
                bottom=ms[mi+1]['top']-1 if mi+1<len(ms) else bbox[3]
                text=tidy(page.crop((bbox[0],m['bottom']+.5,bbox[2],bottom)).extract_text(y_tolerance=5) or '')
                current['objective_questions'].append(parse_question(text,int(m['text']),current['type'],pi,col,collect_underlines(page,(bbox[0],m['bottom']+.5,bbox[2],bottom))))
        if base_parts:
            base=tidy('\n'.join(base_parts))
            base=re.sub(r'^Língua Portuguesa\s*\n','',base)
            current['shared_texts'].append({'id':f"TEXTO-PT-T{current['type']}",'question_numbers':list(range(1,8)),'text':base,'source_pdf_page':pi})
    total_pages=len(pdf.pages)

for b in booklets:
    nums=[q['question_number'] for q in b['objective_questions']]
    assert nums==list(range(1,51)),(b['type'],nums)
    assert len(b['shared_texts'])==len(b['discursive_questions'])==1
    assert b['discursive_questions'][0]['statement'].startswith('Pneumonia é definida')

canonical=[];groups={}
for b in booklets:
    for q in b['objective_questions']:
        signature=normalize(q['statement'])+'|'+ '|'.join(sorted(normalize(o['text']) for o in q['options']))
        qhash=hashlib.sha256(signature.encode()).hexdigest()
        if signature not in groups:
            cq={k:v for k,v in q.items() if k not in ['booklet_type','question_number','source_pdf_page','source_column','shared_text_id']}
            cq['canonical_id']=f'PMGO-CG-2022-U{len(canonical)+1:03d}'
            cq['content_fingerprint_sha256']=qhash;cq['occurrences']=[];canonical.append(cq);groups[signature]=cq
        cq=groups[signature]
        occurrence={k:q[k] for k in ['id','booklet_type','question_number','source_pdf_page','source_column','shared_text_id']}
        occurrence['option_correspondence_to_canonical']={o['letter']:next(a['letter'] for a in cq['options'] if normalize(a['text'])==normalize(o['text'])) for o in q['options']}
        cq['occurrences'].append(occurrence);q['canonical_id']=cq['canonical_id']

essay_groups={}
for b in booklets:
    e=b['discursive_questions'][0];sig=normalize(e['statement'])
    essay_groups.setdefault(sig,{'canonical_id':'PMGO-CG-2022-DISC-001','statement':e['statement'],'occurrences':[]})['occurrences'].append({'booklet_type':b['type'],'source_pdf_page':e['source_pdf_page'],'number':1})
metadata={'source_file':SOURCE.name,'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'source_size_bytes':SOURCE.stat().st_size,'pdf_pages':total_pages,'contest':'003/2022','institution':'PMGO','board':'Instituto AOCP','position':'2º Tenente QOS - Oficial Médico Clínica Geral','uploaded_file_is_primary_publication_verified':False,'extracted_at':'2026-10-17','method':'pdfplumber: font/coordinate question markers, column crops; native text, no OCR','normalization':'Whitespace only in extracted text; NFKC/casefold/line-break hyphen normalization for deduplication only; wording not medically corrected','underline_preservation':'Source underlined spans captured with coordinates; rendered as bold in Markdown/text','answers_in_source':False,'editorial_validation':'NOT_RUN','import_ready':False}
summary={'booklet_types':[b['type'] for b in booklets],'objective_occurrences':sum(len(b['objective_questions']) for b in booklets),'objective_unique':len(canonical),'alternative_occurrences':sum(len(q['options']) for b in booklets for q in b['objective_questions']),'unique_alternatives':sum(len(q['options']) for q in canonical),'discursive_occurrences':sum(len(b['discursive_questions']) for b in booklets),'discursive_unique':len(essay_groups),'unique_by_subject':dict(Counter(q['subject'] for q in canonical)),'occurrences_per_unique':dict(Counter(len(q['occurrences']) for q in canonical))}
all_data={'metadata':metadata,'summary':summary,'booklets':booklets}
unique={'metadata':metadata,'summary':summary,'shared_texts':booklets[0]['shared_texts'],'objective_questions':canonical,'discursive_questions':list(essay_groups.values())}
(OUT/'pmgo-2022-clinica-geral-todos-os-tipos.json').write_text(json.dumps(all_data,ensure_ascii=False,indent=2)+'\n')
(OUT/'pmgo-2022-clinica-geral-questoes-unicas.json').write_text(json.dumps(unique,ensure_ascii=False,indent=2)+'\n')

def marked(q,field,letter,value):
    spans=sorted([h for h in q['underlined_spans'] if h['field']==field and h['option_letter']==letter],key=lambda h:h['start'],reverse=True)
    for h in spans:value=value[:h['start']]+'**'+value[h['start']:h['end']]+'**'+value[h['end']:]
    return value

def md_questions(questions,title,base,essay):
    lines=[f'# {title}','','Extração fiel ao texto fornecido. Não corrige erros de redação ou conteúdo médico da prova. Sem gabarito incorporado. Sublinhados do original são marcados em negrito. As páginas citadas são as do PDF original, começando em1.','', '## Texto-base de Português (questões1–7)','',base['text'],'']
    for q in questions:
        number=q.get('question_number')
        occ=q.get('occurrences',[])
        label=f"Q{number:02}" if number is not None else q['canonical_id']
        locator=(f"Tipo {q['booklet_type']}, página PDF {q['source_pdf_page']}" if number is not None else '; '.join(f"Tipo {o['booklet_type']}: Q{o['question_number']:02}, p.{o['source_pdf_page']}" for o in occ))
        lines += [f"## {label} - {q['subject']}",'',locator,'',marked(q,'statement',None,q['statement']),'']
        for o in q['options']:lines += [f"**{o['letter']})** {marked(q,'option',o['letter'],o['text'])}",'']
    lines += ['## Questão discursiva','',essay['statement'],'']
    return '\n'.join(lines)
(OUT/'pmgo-2022-clinica-geral-questoes-unicas.md').write_text(md_questions(canonical,'PMGO2022 - Clínica Geral - Questões sem repetição',booklets[0]['shared_texts'][0],list(essay_groups.values())[0]))
for b in booklets:
    (OUT/f"pmgo-2022-clinica-geral-tipo-{b['type']}.md").write_text(md_questions(b['objective_questions'],f"PMGO2022 - Clínica Geral - Tipo {b['type']}",b['shared_texts'][0],b['discursive_questions'][0]))
# Plain UTF-8 version is convenient for copying or importing in text workflows.
(OUT/'pmgo-2022-clinica-geral-questoes-unicas.txt').write_text((OUT/'pmgo-2022-clinica-geral-questoes-unicas.md').read_text())
(OUT/'relatorio-extracao.json').write_text(json.dumps({'metadata':metadata,'summary':summary},ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,ensure_ascii=False,indent=2))
