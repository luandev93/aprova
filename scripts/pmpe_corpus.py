#!/usr/bin/env python3
"""Check research references and derive counts; this does not certify content."""
import json
import re
from collections import Counter
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC_PATH = Path('docs/pmpe-qom-clinica-geral-2026')
GATES = {f'P{i}' for i in range(1, 14)}
GATE_STATES = {'PENDING', 'BLOCKED', 'FAIL', 'PASS_DOCUMENTARY', 'PASS'}
# Topics explicitly about laws, regulated SUS structures or named policies in
# the current PMPE matrix. General theory/history may use NOT_APPLICABLE only
# after review; PENDING never represents a completed normative review.
NORMATIVE_TOPICS = {
    'CE-20', 'GS-01', 'GS-03', 'GS-04', 'GS-05', 'GS-08', 'GS-12',
    'GS-15', 'GS-16', 'GS-17', 'GS-19',
    'SP-02', 'SP-03', 'SP-04', 'SP-05', 'SP-07', 'SP-08', 'SP-09',
    'SP-10', 'SP-11', 'SP-12', 'SP-13',
}


def has_review_evidence(value):
    """Require an actual evidence description, not a truthy placeholder."""
    if not isinstance(value, str) or not value.strip():
        return False
    return not re.search(r'\b(PENDING|NOT_RUN|TODO|TBD|UNKNOWN)\b', value, re.I)


def has_review_date(value):
    """Accept a calendar date in the documented YYYY-MM-DD format."""
    if not isinstance(value, str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', value):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True


def validate_corpus(root=ROOT):
    doc = root / DOC_PATH
    errors = []
    try:
        rows = json.loads((doc / 'past-question-references.json').read_text())['references']
        exams = json.loads((doc / 'past-exams.json').read_text())['exams']
        topics = json.loads((doc / 'edital-topics.json').read_text())['topics']
        state = json.loads((doc / 'status.json').read_text())
        source_ids = set(re.findall(r'SRC-\d{3}', (doc / 'SOURCE_LEDGER.md').read_text()))
    except (OSError, ValueError, KeyError) as exc:
        return [f'Cannot read corpus: {exc}'], {}
    if not isinstance(rows, list) or not isinstance(exams, list) or not isinstance(topics, list):
        return ['Corpus collections must be lists'], {}
    if any(not isinstance(r, dict) for r in rows + exams + topics):
        return ['Corpus records must be objects'], {}
    exam_ids = [e.get('id') for e in exams]
    if any(not isinstance(i, str) or not i for i in exam_ids) or len(set(exam_ids)) != len(exam_ids):
        return ['Invalid or duplicate exam IDs'], {}
    registry = {e['id']: e for e in exams}
    topic_ids = {t.get('topic_id') for t in topics}
    seen_ids, seen_positions = set(), set()
    for exam in exams:
        for field in ('booklet_source_id', 'answer_source_id', 'exam_date_evidence'):
            if exam.get(field) not in source_ids:
                errors.append(f"{exam['id']}: unknown source {field}")
        for field in ('booklet_source_url', 'answer_source_url'):
            if not isinstance(exam.get(field), str) or not exam[field].startswith('https://'):
                errors.append(f"{exam['id']}: missing registered HTTPS {field}")
    for index, row in enumerate(rows):
        rid = row.get('id')
        label = rid if isinstance(rid, str) and rid else f'row {index}'
        if not isinstance(rid, str) or not rid or rid in seen_ids:
            errors.append(f'{label}: invalid or duplicate ID')
        seen_ids.add(rid if isinstance(rid, str) else None)
        exam = registry.get(row.get('exam_id')) if isinstance(row.get('exam_id'), str) else None
        if exam is None:
            errors.append(f'{label}: unregistered exam')
            continue
        number = row.get('question_number')
        count = exam.get('question_count')
        if type(number) is not int or type(count) is not int or not 1 <= number <= count:
            errors.append(f'{label}: invalid question number')
        else:
            position = (exam['id'], row.get('exam'), number)
            if position in seen_positions:
                errors.append(f'{label}: duplicate exam/type/number')
            seen_positions.add(position)
        for field in ('board', 'institution', 'year', 'contest', 'exam', 'specialty'):
            if row.get(field) != exam.get(field):
                errors.append(f'{label}: inconsistent {field}')
        for row_field, exam_field in (
                ('source_id', 'booklet_source_id'), ('answer_source_id', 'answer_source_id'),
                ('source_url', 'booklet_source_url'), ('answer_source_url', 'answer_source_url'),
                ('source_document', 'booklet_description'),
                ('booklet_primary_verified', 'booklet_primary_verified'),
                ('answer_key_primary_verified', 'answer_key_primary_verified')):
            if row.get(row_field) != exam.get(exam_field):
                errors.append(f'{label}: inconsistent source provenance {row_field}')
        if row.get('subject_candidate') != 'CE' and row.get('case_based_candidate') is not None:
            errors.append(f'{label}: clinical case coding requires CE subject')
        for field in ('countable', 'verified', 'publishable', 'booklet_primary_verified', 'answer_key_primary_verified'):
            if type(row.get(field)) is not bool:
                errors.append(f'{label}: {field} must be boolean')
        if row.get('annulled') is None:
            if row.get('annulation_review_status') != 'PENDING':
                errors.append(f'{label}: unknown annulment requires pending review')
        elif type(row.get('annulled')) is not bool:
            errors.append(f'{label}: annulled must be boolean or unknown')
        for field in ('source_url', 'answer_source_url'):
            if not isinstance(row.get(field), str) or not row[field].startswith('https://'):
                errors.append(f'{label}: missing HTTPS {field}')
        if row.get('topic') is not None and row['topic'] not in topic_ids:
            errors.append(f'{label}: unknown topic')
        elif row.get('topic') is not None and row['topic'].split('-')[0] != row.get('subject_candidate'):
            errors.append(f'{label}: topic and subject disagree')
        if row.get('official_answer') != row.get('final_answer'):
            errors.append(f'{label}: historical answers disagree')
        if row.get('answer_key_version') == 'PRELIMINARY' and (row.get('final_answer') is not None or row.get('official_answer') is not None):
            errors.append(f'{label}: preliminary answer must remain separate from final answer')
        if row.get('final_answer') is not None:
            if row.get('answer_key_version') != 'FINAL':
                errors.append(f'{label}: final answer requires confirmed FINAL version')
            if row.get('answer_pairing_status') != 'HISTORICAL_FINAL_KEY_PAIRED' or exam.get('final_key_paired') is not True:
                errors.append(f'{label}: final answer requires registered final-key pairing')
        if row.get('answer_pairing_status') == 'TEXT_MIRROR_POST_RESOURCE_TRANSCRIBED':
            symbol = row.get('transcribed_post_resource_symbol')
            if symbol not in ('A', 'B', 'C', 'D', 'E', 'X') or row.get('transcribed_post_resource_answer') != (None if symbol == 'X' else symbol):
                errors.append(f'{label}: invalid text mirror transcription')
            if row.get('final_answer') is not None or row.get('answer_key_version') != 'UNKNOWN' or row.get('answer_key_primary_verified'):
                errors.append(f'{label}: text mirror cannot certify final answer')
            if symbol == 'X' and row.get('annulled') is not True:
                errors.append(f'{label}: text mirror X must be quarantined as annulled')
        if row.get('annulled'):
            if row.get('final_answer') is not None or row.get('answer_key_symbol') != 'X':
                errors.append(f'{label}: annulled item must have null answer and X')
            if any(row.get(f) for f in ('countable', 'verified', 'publishable')):
                errors.append(f'{label}: annulled item cannot enter bank counts')
        elif row.get('final_answer') not in ('A', 'B', 'C', 'D', 'E', None):
            errors.append(f'{label}: invalid final answer')
        if row.get('answer_pairing_status') == 'HISTORICAL_FINAL_KEY_PAIRED':
            if row.get('answer_key_version') != 'FINAL':
                errors.append(f'{label}: preliminary key cannot be treated as final')
            if not row.get('annulled') and row.get('final_answer') is None:
                errors.append(f'{label}: paired answer missing')
            if row.get('answer_key_symbol') != (row.get('final_answer') or 'X'):
                errors.append(f'{label}: key symbol does not match answer')
        gates = row.get('verification_gates')
        if not isinstance(gates, dict) or set(gates) != GATES or any(not isinstance(v, str) or v not in GATE_STATES for v in gates.values()):
            errors.append(f'{label}: incomplete or invalid P1-P13 states')
            gates = {}
        if row.get('verified'):
            if not row.get('answer_key_primary_verified') or not exam.get('answer_key_primary_verified'):
                errors.append(f'{label}: verified requires primary final key')
            if row.get('annulled') is not False or row.get('answer_key_version') != 'FINAL' or not exam.get('final_key_paired'):
                errors.append(f'{label}: verified requires final key and resolved annulment')
            evidence = row.get('gate_evidence', {})
            if any(gates.get(g) != 'PASS' for g in GATES):
                errors.append(f'{label}: verified requires all P1-P13 PASS')
            if not isinstance(evidence, dict) or any(not has_review_evidence(evidence.get(g)) for g in GATES):
                errors.append(f'{label}: verified requires evidence for each gate')
            if not row.get('booklet_primary_verified') or not has_review_date(row.get('verified_at')) or not has_review_evidence(row.get('verification_reviewer')):
                errors.append(f'{label}: verified requires primary booklet and review provenance')
            if row.get('pmpe_match') != 'CONFIRMED' or row.get('topic') is None:
                errors.append(f'{label}: verified requires confirmed syllabus/topic')
            if row.get('clinical_currency') not in ('CURRENT', 'NOT_APPLICABLE'):
                errors.append(f'{label}: clinical review is unresolved')
            elif row.get('subject_candidate') == 'CE' and row.get('topic') != 'CE-20' and row.get('clinical_currency') != 'CURRENT':
                errors.append(f'{label}: CE verification requires current clinical review')
            if row.get('topic') == 'CE-20' and row.get('normative_currency') != 'CURRENT':
                errors.append(f'{label}: CE-20 verification requires current normative review')
            if row.get('normative_currency') not in ('CURRENT', 'NOT_APPLICABLE'):
                errors.append(f'{label}: normative review is unresolved')
            elif row.get('topic') in NORMATIVE_TOPICS and row.get('normative_currency') != 'CURRENT':
                errors.append(f'{label}: normative topic requires current normative review')
        if row.get('publishable'):
            if not row.get('verified') or row.get('publication_permission_status') != 'APPROVED' or not has_review_evidence(row.get('permission_evidence')):
                errors.append(f'{label}: publishable requires verification and publication rights')
        if row.get('countable') != row.get('publishable'):
            errors.append(f'{label}: countable must reflect publishable state')
        if row.get('subject_candidate') == 'LP' and row.get('countable') and state.get('portuguese_spec_status') != 'CONFIRMED':
            errors.append(f'{label}: Portuguese specification unresolved')
    counts = {'past_questions_found': len(rows),
              'past_questions_verified': sum(r.get('verified') is True for r in rows),
              'past_questions_publishable': sum(r.get('publishable') is True for r in rows)}
    for subject, field in (
            ('CE', 'clinical_references_thematically_coded'),
            ('GS', 'management_references_thematically_coded'),
            ('SP', 'public_health_references_thematically_coded'),
            ('HP', 'history_references_thematically_coded')):
        counts[field] = sum(r.get('subject_candidate') == subject and r.get('topic') in topic_ids for r in rows)
    paired = [r for r in rows if r.get('answer_pairing_status') == 'HISTORICAL_FINAL_KEY_PAIRED']
    counts['historical_key_entries_paired'] = len(paired)
    counts['primary_final_key_entries_paired'] = sum(r.get('answer_key_primary_verified') is True for r in paired)
    counts['mirror_final_key_entries_paired'] = sum(r.get('answer_key_primary_verified') is False for r in paired)
    counts['text_mirror_post_resource_entries_transcribed'] = sum(r.get('answer_pairing_status') == 'TEXT_MIRROR_POST_RESOURCE_TRANSCRIBED' for r in rows)
    counts['aocp_references_found'] = sum(r.get('board') == 'Instituto AOCP' for r in rows)
    counts['other_board_references_found'] = len(rows) - counts['aocp_references_found']
    for field, value in counts.items():
        if state.get(field) != value:
            errors.append(f'{field}: status={state.get(field)} ledger={value}')
    counts['annulled_references'] = sum(r.get('annulled') is True for r in rows)
    counts['references_by_subject_candidate'] = dict(sorted(Counter(r.get('subject_candidate', 'UNKNOWN') for r in rows).items()))
    return errors, counts


if __name__ == '__main__':
    errors, counts = validate_corpus()
    print(json.dumps({'errors': errors, 'counts': counts}, ensure_ascii=False, indent=2))
    raise SystemExit(bool(errors))
