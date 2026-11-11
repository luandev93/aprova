#!/usr/bin/env python3
"""Build/check nine blocked HP questions from primary IAUPE documents."""
import argparse
import hashlib
import re
from pmpe_pmrn_staging import DOC, STAGING, SOURCES, read, encoded, signature


def build():
    source = read(SOURCES / 'iaupe-2018-hp-extracted.json')
    key = read(SOURCES / 'iaupe-2018-hp-final-key.json')
    answers = {r['question_number']: r['symbol'] for r in key['answers']}
    assert key['answer_key_version'] == 'FINAL' and key['booklet'] == '01'
    assert answers[36] == 'NULA' and answers[38] == 'D'
    reviews = {r['reference_id']: r for r in read(DOC / 'history-review-batch-001.json')['references']}
    refs = {r['id']: r for r in read(DOC / 'past-question-references.json')['references']}
    topics = {r['topic_id']: r for r in read(DOC / 'edital-topics.json')['topics']}
    markdown = (DOC / 'HISTORY_REVIEW_BATCH_001.md').read_text()
    previous = {}
    for name in ('pmgo-2022.json', 'pmrn-2022.json', 'ibfc-2023.json'):
        for s in read(STAGING / name)['subjects']:
            for l in s['lessons']:
                for q in l['questions']:
                    previous[signature(q['statement'], [{'text': o['body']} for o in q['options']])] = q['source']['question_ref']
    subject = dict(title='História de Pernambuco', position=1, topics=[], lessons=[])
    records = []
    seen = set()
    assert [q['question_number'] for q in source['objective_questions']] == [33, 37, 39, 40, 41, 42, 43, 44, 45]
    for q in source['objective_questions']:
        n = q['question_number']; ref = refs[q['id']]; review = reviews[q['id']]
        answer = answers[n]; topic = ref['topic']
        assert answer == ref['final_answer'] == review['historical_final_answer']
        assert not ref['annulled'] and ref['booklet_primary_verified'] and ref['answer_key_primary_verified']
        assert topic == review['topic_candidate'] and topic.startswith('HP-')
        assert q['statement'].strip() and [o['letter'] for o in q['options']] == list('ABCDE')
        assert all(o['text'].strip() for o in q['options'])
        assert [o['letter'] for o in review['option_analysis']] == list('ABCDE')
        sig = signature(q['statement'], q['options'])
        assert sig not in seen and sig not in previous, f'Duplicate: {q["id"]}'
        seen.add(sig)
        section = re.search(rf'### Q{n} .*?\n\n(.*?)(?=\n<a id=|\n### |\n## |\Z)', markdown, re.S)[1]
        body = section.split('**', 2)[-1].strip()
        explanation = ('Comentário em revisão — gabarito histórico: ' + answer + '.\n\n' + body + '\n\n' +
                       '\n'.join(o['letter'] + ') ' + o['rationale'] for o in review['option_analysis']) +
                       '\n\nPrimeira autoria; revisão independente e direitos pendentes. Ressalvas da fonte preservadas.')
        if topic not in {t['key'] for t in subject['topics']}:
            subject['topics'].append(dict(key=topic, title=topics[topic]['text'], position=len(subject['topics'])+1, priority='OFICIAL'))
        lesson = next((l for l in subject['lessons'] if l['topic_keys'] == [topic]), None)
        if lesson is None:
            lesson = dict(title=topics[topic]['text'], position=len(subject['lessons'])+1, topic_keys=[topic],
                          content_markdown='## História de Pernambuco — anteriores IAUPE\n\nLote editorial com gabarito histórico. Aderência e comentários em revisão. Não publicado.', questions=[])
            subject['lessons'].append(lesson)
        lesson['questions'].append(dict(statement=q['statement'], explanation=explanation,
            options=[dict(body=o['text'], position=i, is_correct=o['letter']==answer) for i,o in enumerate(q['options'],1)],
            source=dict(source_type='OFICIAL_OUTRA_BANCA', board='IAUPE', exam_title='PMPE Soldado — Caderno 01 — 2018',
                        organization='PMPE', role='Soldado', exam_year=2018, question_ref=q['id'], source_url=source['source_url'],
                        definitive_answer=answer, notes=f'Fontes primárias SRC-020 p.{q["source_pdf_page"]}/SRC-021 p.1. Recurso para História PE; não calibra estilo AOCP. Direitos, dificuldade e revisão independente pendentes.'),
            difficulty='MEDIO', review_status='BLOQUEADA', topic_keys=[topic]))
        records.append(dict(reference_id=q['id'], question_number=n, source_pdf_page=q['source_pdf_page'], topic_candidate=topic,
                            priority='OFICIAL', disposition='INCLUDED_BLOCKED', historical_final_answer=answer,
                            full_content_sha256=hashlib.sha256(sig.encode()).hexdigest(), commentary_status=review['commentary_status'],
                            supporting_source_ids=review['supporting_source_ids'], open_issue_ids=review['open_issue_ids'],
                            review_status='BLOQUEADA', independent_review='NOT_RUN', rights_status='REVIEW_REQUIRED', countable=False))
    manifest = dict(schema_version=3, course=dict(title='PMPE QOM — Lote editorial História IAUPE 2018',
                    slug='pmpe-qom-clinica-geral-2026-iaupe-hp-editorial', description='História de Pernambuco: questões anteriores em revisão.', is_published=False), subjects=[subject])
    audit = dict(checkpoint='059', status='EDITORIAL_STAGING_NOT_RELEASE', records=records,
                 booklet_sha256=source['source_sha256'], final_key_sha256=key['source_sha256'],
                 summary=dict(questions_in_manifest=9, options_in_manifest=45, commentaries_drafted=9, commentaries_not_drafted=0,
                              explicit_theme_pending_review=9, complementary_pending_review=0, approved=0),
                 excluded=source['excluded'], deduplication=dict(compared_with=135, exact_duplicates=[], near_duplicates_review='NOT_RUN'),
                 database_import='NOT_RUN', published=False)
    return {STAGING / 'iaupe-2018-hp.json': manifest, DOC / 'iaupe-staging-audit.json': audit}


def main():
    ap = argparse.ArgumentParser(description=__doc__); ap.add_argument('--write', action='store_true'); args = ap.parse_args()
    for p, data in build().items():
        text = encoded(data)
        if args.write: p.write_text(text)
        elif not p.exists() or p.read_text() != text: raise SystemExit(f'Stale IAUPE output: {p}; run --write')
    state = read(DOC / 'status.json')
    questions = []
    for path in state['staging_manifests']:
        manifest = read(DOC.parents[1] / path)
        assert manifest['course']['is_published'] is False
        questions.extend(q for s in manifest['subjects'] for l in s['lessons'] for q in l['questions'])
    assert len(questions) == state['staging_questions']
    assert sum(len(q['options']) for q in questions) == state['staging_options']
    assert sum(bool(q['explanation'].strip()) for q in questions) == state['staging_commentaries_drafted']
    assert len({q['source']['question_ref'] for q in questions}) == len(questions)
    assert all(q['review_status'] == 'BLOQUEADA' and sum(o['is_correct'] for o in q['options']) == 1 for q in questions)
    print('IAUPE consistent: 9 questions/45 options, historical comments; Q36 annulled and Q38 figure excluded; 0 approved.')


if __name__ == '__main__': main()
