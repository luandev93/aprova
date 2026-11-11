#!/usr/bin/env python3
"""Build/check blocked PMRN content, preserving shared cases and historical key."""
import argparse
import hashlib
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT/'docs/pmpe-qom-clinica-geral-2026'
STAGING = ROOT/'content/pmpe-qom-clinica-geral-2026/staging'
SOURCES = STAGING/'sources'


def read(p):
    return json.loads(p.read_text())


def encoded(d):
    return json.dumps(d, ensure_ascii=False, indent=2)+'\n'


def signature(statement, options):
    def norm(s):
        s=unicodedata.normalize('NFKC',s).casefold()
        return re.sub(r'\s+','',re.sub(r'(?<=\w)-\s*\n\s*(?=\w)','',s))
    return norm(statement)+'|'+'|'.join(sorted(norm(o['text']) for o in options))


def build():
    source=read(SOURCES/'pmrn-2022-extracted.json')
    key=read(SOURCES/'pmrn-2022-final-key.json')
    mapping={r['question_number']:r for r in read(DOC/'pmrn-scope.json')['records']}
    topics={r['topic_id']:r for r in read(DOC/'edital-topics.json')['topics']}
    refs={r['id']:r for r in read(DOC/'past-question-references.json')['references']}
    reviews={}
    for batch in ('public-health-review-batch-001.json','clinical-review-pmrn-batch-001.json','clinical-review-pmrn-batch-002.json','clinical-review-pmrn-batch-003.json','clinical-review-pmrn-batch-004.json'):
        for review in read(DOC/batch)['references']:
            assert review['reference_id'] not in reviews, 'Duplicate commentary reference'
            reviews[review['reference_id']]=review
    shared={r['id']:r['text'] for r in source['shared_texts']}
    answers={r['question_number']:r['symbol'] for r in key['answers']}
    assert sorted(answers)==list(range(1,81)) and answers[66]=='E'
    assert len(source['objective_questions'])==80 and len(mapping)==60
    previous=read(SOURCES/'pmgo-2022-extracted.json')['objective_questions']
    previous_signatures={signature(q['statement'],q['options']):q['id'] for q in previous}
    seen=set();duplicates=[];subjects={};records=[]
    for q in source['objective_questions']:
        n=q['question_number'];ref=refs[q['id']];answer=answers[n]
        assert ref['final_answer']==answer and ref['answer_key_version']=='FINAL'
        assert len(q['options'])==5 and [o['letter'] for o in q['options']]==list('ABCDE')
        context='\n\n'.join(shared[k] for k in q['shared_text_ids'])
        statement='\n\n'.join(x for x in [context,q['statement']] if x)
        sig=signature(statement,q['options'])
        assert sig not in seen, f'Duplicate within PMRN: {n}'
        seen.add(sig)
        if sig in previous_signatures:
            duplicates.append({'new_id':q['id'],'previous_id':previous_signatures[sig]})
        included=n in mapping and sig not in previous_signatures
        record={'reference_id':q['id'],'question_number':n,'source_pdf_page':q['source_pdf_page'],
                'shared_text_ids':q['shared_text_ids'],'final_historical_answer':answer,
                'answer_key_primary_verified':False,'answer_page':4,'review_status':'BLOQUEADA',
                'countable':False,'disposition':'INCLUDED_BLOCKED' if included else 'EXACT_DUPLICATE_EXCLUDED' if sig in previous_signatures else 'PORTUGUESE_PENDING_OFFICIAL_SCOPE' if n<=10 else 'LOGIC_OUTSIDE_PMPE_SCOPE',
                'full_content_sha256':hashlib.sha256(sig.encode()).hexdigest()}
        records.append(record)
        if not included:continue
        m=mapping[n];subject_key=m['topic'].split('-')[0]
        review=reviews.get(q['id'])
        record.update(topic_candidate=m['topic'],priority=m['priority'],scope_fit=m['scope_fit'],
                      clinical_review_priority=m['clinical_review_priority'],commentary_status=review['commentary_status'] if review else 'NOT_DRAFTED',
                      independent_review='NOT_RUN',clinical_currency=review['clinical_currency'] if review else 'PENDING' if subject_key=='CE' else 'NOT_APPLICABLE',
                      normative_currency='PENDING',rights_status='REVIEW_REQUIRED',difficulty_status='PROVISIONAL_UNCALIBRATED',
                      current_medical_answer=None)
        if subject_key not in subjects:
            subjects[subject_key]={'title':{'CE':'Conhecimentos Específicos — Clínica Geral','GS':'Conhecimentos Gerais em Saúde','SP':'Conhecimentos em Saúde Pública'}[subject_key], 'position':len(subjects)+1,'topics':[],'lessons':[]}
        subject=subjects[subject_key];official=m['topic'];topic_key=official if m['priority']=='OFICIAL' else official+'-COMPLEMENTAR'
        record['imported_topic_key']=topic_key
        if official not in {t['key'] for t in subject['topics']}:
            subject['topics'].append({'key':official,'title':topics[official]['text'],'position':len(subject['topics'])+1,'priority':'OFICIAL'})
        if topic_key not in {t['key'] for t in subject['topics']}:
            subject['topics'].append({'key':topic_key,'parent_key':official,'title':'Complementar: '+topics[official]['text'],'position':len(subject['topics'])+1,'priority':'COMPLEMENTAR'})
        lesson=next((l for l in subject['lessons'] if l['topic_keys']==[topic_key]),None)
        if lesson is None:
            lesson={'title':('Complementar — ' if m['priority']=='COMPLEMENTAR' else '')+topics[official]['text'],
                    'position':len(subject['lessons'])+1,'topic_keys':[topic_key],
                    'content_markdown':'## Questões anteriores — PMRN 2022\n\nLeia o caso e compare as cinco alternativas. As respostas registradas são históricas, conforme o gabarito pós-recursos da prova tipo 01. Os comentários e a revisão atual deste lote estão em preparação.\n\n'+('Conteúdo complementar ao texto expresso do edital PMPE.' if m['priority']=='COMPLEMENTAR' else 'Vínculo temático com a matriz provisória PMPE, sujeito à revisão de aderência.'),
                    'questions':[]}
            subject['lessons'].append(lesson)
        explanation=''
        if review:
            explanation='Comentário em revisão — gabarito histórico: '+answer+'.\n\n'+review['commentary']
            explanation+='\n\n'+'\n'.join(f"{o['letter']}) {o['rationale']}" for o in review['option_analysis'])
            explanation+='\n\nRessalva de revisão: '+review['open_issue']
            record.update(open_issue=review['open_issue'],supporting_source_ids=review['supporting_source_ids'])
        lesson['questions'].append({'statement':statement,'explanation':explanation,
            'options':[{'body':o['text'],'position':i,'is_correct':o['letter']==answer} for i,o in enumerate(q['options'],1)],
            'source':{'source_type':'OFICIAL_OUTRA_BANCA','board':'Instituto Consulplan','exam_title':'PMRN 2022 — Tipo 01 — Branca — Edital 01/2022',
                      'organization':'PMRN','role':'QOSPM — Médico — Clínica Médica','exam_year':2022,'question_ref':q['id'],
                      'source_url':ref['source_url'],'definitive_answer':answer,
                      'notes':f'SRC-106: PDF enviado; SRC-108: gabarito pós-recursos espelhado p.4, fonte primária pendente; SRC-107 imagem concordante 80/80. {m["scope_fit"]}. Comentários, dificuldade, clínica/normas, direitos e revisão independente pendentes. '+('Q66: resposta alterada para E no pós-recursos.' if n==66 else '')},
            'difficulty':'DIFICIL' if m['clinical_review_priority']=='HIGH' else 'MEDIO','review_status':'BLOQUEADA','topic_keys':[topic_key]})
    manifest={'schema_version':3,'course':{'title':'PMPE QOM — Lote editorial PMRN 2022','slug':'pmpe-qom-clinica-geral-2026-pmrn-editorial',
               'description':'Questões anteriores organizadas pela matriz provisória PMPE. Lote em preparação, com gabarito histórico; não é o curso completo nem conteúdo aprovado.', 'is_published':False},'subjects':list(subjects.values())}
    included=[r for r in records if r['disposition']=='INCLUDED_BLOCKED']
    assert len(included)==60 and sum(r['priority']=='OFICIAL' for r in included)==45
    assert not duplicates
    assert len(reviews)==60 and set(reviews)<={r['reference_id'] for r in included}
    audit={'checkpoint':'053','status':'EDITORIAL_STAGING_NOT_RELEASE','records':records,
           'summary':{'extracted_questions':80,'extracted_options':400,'image_pdf_answers_matched':80,'questions_in_manifest':len(included),
                      'options_in_manifest':len(included)*5,'explicit_theme_pending_review':45,'complementary_pending_review':15,
                      'portuguese_pending_scope':10,'logic_outside_scope':10,'annulled_in_key_section':0,'commentaries_drafted':len(reviews),'commentaries_not_drafted':len(included)-len(reviews),'approved':0},
           'deduplication':{'method':'NFKC/casefold/whitespace and line-break hyphen normalization; effective shared context plus unordered options',
                            'full_text_questions_compared':130,'exact_duplicates':duplicates,'near_duplicates_review':'NOT_RUN','remaining_catalog_full_text_comparison':'PENDING'},
           'final_key_provenance':'FINAL_MIRROR_PRIMARY_PENDING','booklet_primary_verified':False,'independent_review':'NOT_RUN',
           'matrix_status':'NOT_FROZEN','database_import':'NOT_RUN','published':False}
    return {STAGING/'pmrn-2022.json':manifest,DOC/'pmrn-staging-audit.json':audit}


def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--write',action='store_true');args=ap.parse_args()
    for path,data in build().items():
        expected=encoded(data)
        if args.write:path.write_text(expected)
        elif not path.exists() or path.read_text()!=expected:raise SystemExit(f'Stale PMRN output: {path}; run --write')
    print('PMRN staging consistent: 60 questions / 300 options; 45 explicit, 15 complementary; key 80/80; 0 approved.')


if __name__=='__main__':main()
