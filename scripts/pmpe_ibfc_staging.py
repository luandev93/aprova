#!/usr/bin/env python3
"""Build/check the blocked IBFC lot from text, final key and provisional scope."""
import argparse
import hashlib
from pmpe_pmrn_staging import ROOT, DOC, STAGING, SOURCES, read, encoded, signature


def build():
    source = read(SOURCES/'ibfc-2023-extracted.json')
    key = read(SOURCES/'ibfc-2023-final-key.json')
    research = read(DOC/'expanded-boards-research.json')['ibfc']
    mapping = {r['question_number']: r for r in research['records']}
    answers = {r['question_number']: r['symbol'] for r in key['answers']}
    assert sorted(answers) == list(range(1, 61))
    assert [n for n, a in answers.items() if a == 'X'] == [56, 57]
    assert source['source_sha256'] == research['booklet_sha256']
    assert key['source_sha256'] == research['final_key_sha256']
    topics = {t['topic_id']: t for t in read(DOC/'edital-topics.json')['topics']}
    refs = {r['id']: r for r in read(DOC/'past-question-references.json')['references']}
    previous = {}
    for name in ('pmgo-2022.json', 'pmrn-2022.json'):
        for subject in read(STAGING/name)['subjects']:
            for lesson in subject['lessons']:
                for q in lesson['questions']:
                    previous[signature(q['statement'], [{'text':o['body']} for o in q['options']])] = q['source']['question_ref']
    reviews = {}
    for name in ('public-health-review-ibfc-batch-001.json', 'clinical-review-ibfc-batch-001.json'):
        for review in read(DOC/name)['references']:
            assert review['reference_id'] not in reviews
            reviews[review['reference_id']] = review
    assert len(reviews)==38
    subjects = {}; records = []; seen = set(); duplicates = []
    assert len(source['objective_questions']) == 40
    for q in source['objective_questions']:
        n = q['question_number']; m = mapping[n]; answer = answers[n]; ref = refs[q['id']]
        assert answer == m['historical_symbol'] == ref['answer_key_symbol']
        assert [o['letter'] for o in q['options']] == list('ABCDE')
        assert all(o['text'].strip() for o in q['options']) and q['statement'].strip()
        sig = signature(q['statement'], q['options']); assert sig not in seen; seen.add(sig)
        duplicate = previous.get(sig)
        if duplicate: duplicates.append({'new_id':q['id'], 'previous_id':duplicate})
        include = answer != 'X' and m['topic'] is not None and not duplicate
        priority = 'OFICIAL' if m['scope_fit_candidate'] == 'EXPLICIT_THEME_REVIEW_PENDING' else 'COMPLEMENTAR'
        record = dict(reference_id=q['id'], question_number=n, source_pdf_page=q['source_pdf_page'],
                      historical_final_answer=answer, final_key_primary_verified=True, booklet_primary_verified=False,
                      topic_candidate=m['topic'], priority=priority, scope_fit=m['scope_fit_candidate'],
                      disposition='INCLUDED_BLOCKED' if include else 'ANNULLED_EXCLUDED' if answer=='X' else 'DUPLICATE_EXCLUDED',
                      full_content_sha256=hashlib.sha256(sig.encode()).hexdigest(), review_status='BLOQUEADA', countable=False,
                      commentary_status='NOT_DRAFTED', independent_review='NOT_RUN', clinical_currency='PENDING' if n>=31 else 'NOT_APPLICABLE',
                      normative_currency='PENDING', current_medical_answer=None, rights_status='REVIEW_REQUIRED')
        review = reviews.get(q['id'])
        explanation = ''
        if review:
            assert review['historical_final_answer'] == answer
            explanation = 'Comentário em revisão — gabarito histórico: '+answer+'.\n\n'+review['commentary']+'\n\n'+'\n'.join(o['letter']+') '+o['rationale'] for o in review['option_analysis'])+'\n\nRessalva: '+review['open_issue']
            record.update(commentary_status=review['commentary_status'],open_issue=review['open_issue'],supporting_source_ids=review['supporting_source_ids'])
        records.append(record)
        if not include: continue
        official = m['topic']; subject_key = official.split('-')[0]
        if subject_key not in subjects:
            subjects[subject_key] = dict(title={'CE':'Conhecimentos Específicos — Clínica Geral','GS':'Conhecimentos Gerais em Saúde','SP':'Conhecimentos em Saúde Pública'}[subject_key],position=len(subjects)+1,topics=[],lessons=[])
        s = subjects[subject_key]; tk = official if priority=='OFICIAL' else official+'-COMPLEMENTAR'
        if official not in {t['key'] for t in s['topics']}:
            s['topics'].append(dict(key=official,title=topics[official]['text'],position=len(s['topics'])+1,priority='OFICIAL'))
        if tk not in {t['key'] for t in s['topics']}:
            s['topics'].append(dict(key=tk,parent_key=official,title='Complementar: '+topics[official]['text'],position=len(s['topics'])+1,priority='COMPLEMENTAR'))
        lesson = next((l for l in s['lessons'] if l['topic_keys']==[tk]),None)
        if lesson is None:
            lesson = dict(title=('Complementar — ' if priority=='COMPLEMENTAR' else '')+topics[official]['text'],position=len(s['lessons'])+1,topic_keys=[tk],content_markdown='## Questões anteriores — IBFC EBSERH 2023\n\nLote editorial com respostas históricas do gabarito pós-recursos. Comentários e revisão de atualidade pendentes. Vínculo à matriz provisória PMPE; não publicado.',questions=[])
            s['lessons'].append(lesson)
        lesson['questions'].append(dict(statement=q['statement'],explanation=explanation,options=[dict(body=o['text'],position=i,is_correct=o['letter']==answer) for i,o in enumerate(q['options'],1)],source=dict(source_type='OFICIAL_OUTRA_BANCA',board='IBFC',exam_title='EBSERH Nacional — Edital 2/2023 — IBFC_26',organization='EBSERH',role='Médico — Clínica Médica',exam_year=2023,question_ref=q['id'],source_url=source['source_url'],definitive_answer=answer,notes=f'Caderno espelhado, página PDF{q["source_pdf_page"]}; gabarito primário pós-recursos. {m["scope_fit_candidate"]}. Direitos, clínica/normas, dificuldade, comentários e revisão independente pendentes.'),difficulty='MEDIO',review_status='BLOQUEADA',topic_keys=[tk]))
    included = [r for r in records if r['disposition']=='INCLUDED_BLOCKED']
    assert len(included)==38 and not duplicates
    audit = dict(checkpoint='058',status='EDITORIAL_STAGING_NOT_RELEASE',records=records,
                 summary=dict(extracted_questions=40,extracted_options=200,final_key_answers_matched=60,questions_in_manifest=38,options_in_manifest=190,annulled_excluded=2,portuguese_not_transcribed=10,institutional_law_not_transcribed=10,explicit_theme_pending_review=sum(r['priority']=='OFICIAL' for r in included),complementary_pending_review=sum(r['priority']=='COMPLEMENTAR' for r in included),commentaries_drafted=len(reviews),commentaries_not_drafted=38-len(reviews),approved=0),
                 deduplication=dict(method='Normalized statement plus unordered alternatives; compared with all97 existing manifest questions',exact_duplicates=duplicates,near_duplicates_review='NOT_RUN'),database_import='NOT_RUN',published=False)
    manifest = dict(schema_version=3,course=dict(title='PMPE QOM — Lote editorial IBFC EBSERH 2023',slug='pmpe-qom-clinica-geral-2026-ibfc-editorial',description='Questões anteriores vinculadas à matriz provisória. Gabarito histórico; conteúdo não aprovado.',is_published=False),subjects=list(subjects.values()))
    return {STAGING/'ibfc-2023.json':manifest,DOC/'ibfc-staging-audit.json':audit}


def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--write',action='store_true');args=ap.parse_args()
    for p,data in build().items():
        text=encoded(data)
        if args.write:p.write_text(text)
        elif not p.exists() or p.read_text()!=text:raise SystemExit(f'Stale IBFC output: {p}; run --write')
    print('IBFC consistent:38 questions/190 options;40 extracted;key60/60;2 annulled excluded;0 approved.')

if __name__=='__main__':main()
