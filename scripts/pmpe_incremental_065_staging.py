#!/usr/bin/env python3
"""Build/check the40-question cycle-closing IBFC editorial checkpoint, never a release."""
import argparse
import hashlib
from collections import Counter
from pmpe_pmrn_staging import ROOT, DOC, STAGING, read, encoded, signature


def build():
    data = read(DOC/'research-batch-065.json')
    comments = {r['reference_id']: r for r in read(DOC/'review-batch-065.json')['references']}
    refs = {r['id']: r for r in read(DOC/'past-question-references.json')['references']}
    exams = {r['id']: r for r in read(DOC/'past-exams.json')['exams']}
    topics = {r['topic_id']: r for r in read(DOC/'edital-topics.json')['topics']}
    sources = {r['source_id'] for r in read(DOC/'review-sources-065.json')['sources']}
    assert len(data['references'])==40 and data['new_references']==19 and data['previous_references_newly_commented']==21
    for item in data['references']:
        assert [o['letter'] for o in item['options']]==list('ABCDE')
        assert item['statement'].strip() and all(o['text'].strip() for o in item['options'])
        assert item['full_content_sha256']==hashlib.sha256(signature(item['statement'],item['options']).encode()).hexdigest()
        assert item['historical_final_answer']==refs[item['id']]['final_answer'] and not refs[item['id']]['annulled']
    previous = {}
    for name in ('pmgo-2022.json','pmrn-2022.json','ibfc-2023.json','iaupe-2018-hp.json','incremental-061.json','incremental-062.json','incremental-063.json','incremental-064.json'):
        for s in read(STAGING/name)['subjects']:
            for l in s['lessons']:
                for q in l['questions']:
                    previous[signature(q['statement'],[{'text':o['body']} for o in q['options']])]=q['source']['question_ref']
    subjects = {}; records = []; seen = set()
    for q in data['references']:
        if q['id'] not in comments: continue
        ref=refs[q['id']]; review=comments[q['id']]; exam=exams[q['exam_id']]
        a=q['historical_final_answer']; topic=q['topic_candidate']; sk=topic.split('-')[0]
        assert ref['answer_pairing_status']=='HISTORICAL_FINAL_KEY_PAIRED' and exam['final_key_paired'] and ref['answer_key_primary_verified']
        assert a==ref['final_answer']==review['historical_final_answer'] and not ref['annulled']
        assert topic==ref['topic']==review['topic_candidate'] and ref['answer_key_version']=='FINAL'
        assert [o['letter'] for o in q['options']]==list('ABCDE')
        assert [o['letter'] for o in review['option_analysis']]==list('ABCDE')
        assert q['statement'].strip() and all(o['text'].strip() for o in q['options'])
        assert review['commentary'].strip() and all(o['rationale'].strip() for o in review['option_analysis'])
        assert all(o['supporting_source_ids'] and set(o['supporting_source_ids']) <= sources and o['source_locator'].strip() for o in review['option_analysis'])
        sig=signature(q['statement'],q['options'])
        assert q['full_content_sha256']==hashlib.sha256(sig.encode()).hexdigest()
        assert sig not in seen and sig not in previous, q['id'];seen.add(sig)
        tk=topic if q['priority']=='OFICIAL' else topic+'-COMPLEMENTAR'
        if sk not in subjects:
            subjects[sk]=dict(title={'GS':'Gestão de Saúde','SP':'Saúde Pública','CE':'Conhecimentos Específicos — Clínica Geral'}[sk],position=len(subjects)+1,topics=[],lessons=[])
        s=subjects[sk]
        if topic not in {t['key'] for t in s['topics']}:
            s['topics'].append(dict(key=topic,title=topics[topic]['text'],position=len(s['topics'])+1,priority='OFICIAL'))
        if tk not in {t['key'] for t in s['topics']}:
            s['topics'].append(dict(key=tk,parent_key=topic,title='Complementar: '+topics[topic]['text'],position=len(s['topics'])+1,priority='COMPLEMENTAR'))
        lesson=next((l for l in s['lessons'] if l['topic_keys']==[tk]),None)
        if lesson is None:
            lesson=dict(title=('Complementar — ' if tk!=topic else '')+topics[topic]['text'],position=len(s['lessons'])+1,topic_keys=[tk],content_markdown='## Anteriores IBFC — checkpoint parcial065\n\nGabaritos históricos conciliados. Comentários em primeira autoria; fontes primárias selecionadas por alternativa; confronto normativo integral e revisão independente pendentes. Não publicado.',questions=[])
            s['lessons'].append(lesson)
        explanation='Comentário em revisão — gabarito histórico: '+a+'.\n\n'+review['commentary']+'\n\n'+'\n'.join(o['letter']+') '+o['rationale']+' [Fonte: '+', '.join(o['supporting_source_ids'])+'; '+o['source_locator']+']' for o in review['option_analysis'])+'\n\nRessalva: '+review['open_issue']
        lesson['questions'].append(dict(statement=q['statement'],explanation=explanation,options=[dict(body=o['text'],position=i,is_correct=o['letter']==a) for i,o in enumerate(q['options'],1)],source=dict(source_type='OFICIAL_OUTRA_BANCA',board='IBFC',exam_title=exam['contest']+' — '+exam['exam'],organization=exam['institution'],role=exam['specialty'],exam_year=exam['year'],question_ref=q['id'],source_url=q['source_url'],definitive_answer=a,notes=f'Fontes {q["source_id"]} p.{q["source_pdf_page"]}/{q["final_key_source_id"]} p.{q["answer_document_page"]}; Caderno e gabarito primários. Gabarito histórico, não resposta médica atual validada. Dificuldade provisória; direitos, confronto normativo integral e revisão independente pendentes.'),difficulty=review['difficulty_candidate'],review_status='BLOQUEADA',topic_keys=[tk]))
        records.append(dict(reference_id=q['id'],topic_candidate=topic,source_pdf_page=q['source_pdf_page'],historical_final_answer=a,priority=q['priority'],full_content_sha256=hashlib.sha256(sig.encode()).hexdigest(),commentary_status=review['commentary_status'],open_issue=review['open_issue'],disposition='INCLUDED_BLOCKED',review_status='BLOQUEADA',independent_review='NOT_RUN',countable=False))
    assert len(records)==40 and len(comments)==40
    manifest=dict(schema_version=3,course=dict(title='PMPE QOM — Checkpoint parcial IBFC065',slug='pmpe-qom-clinica-geral-2026-incremental-065',description='Quarenta anteriores IBFC em elaboração; fecha o ciclo100 após244.',is_published=False),subjects=list(subjects.values()))
    audit=dict(checkpoint='065',status='EDITORIAL_STAGING_NOT_RELEASE',records=records,summary=dict(questions_in_manifest=40,options_in_manifest=200,commentaries_drafted=40,alternative_analyses_drafted=200,commentaries_not_drafted=0,explicit_theme_pending_review=sum(r['priority']=='OFICIAL' for r in records),complementary_pending_review=sum(r['priority']=='COMPLEMENTAR' for r in records),by_subject=dict(Counter(q['topic_candidate'].split('-')[0] for q in data['references'] if q['id'] in comments)),approved=0),deduplication=dict(compared_with=304,exact_duplicates=[],near_duplicates_review='NOT_RUN'),published=False,database_import='NOT_RUN')
    return {STAGING/'incremental-065.json':manifest,DOC/'incremental-staging-audit-065.json':audit}


def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--write',action='store_true');args=p.parse_args()
    for path,data in build().items():
        text=encoded(data)
        if args.write:path.write_text(text)
        elif not path.exists() or path.read_text()!=text:raise SystemExit(f'Stale incremental output: {path}')
    print('PASS: IBFC40 questions/200 options/40 commentaries; all blocked,0 approved.')


if __name__=='__main__':main()
