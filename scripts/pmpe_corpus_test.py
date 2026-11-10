"""Regression checks for inflated corpus counts and silent approval."""
import copy
import json
import tempfile
import unittest
from pathlib import Path
from pmpe_corpus import DOC_PATH, ROOT, validate_corpus
from pmpe_coverage import build_coverage, coverage_errors, expected_files
from pmpe_progress import build_progress, metric, progress_errors, expected_files as expected_progress
from pmpe_checkpoint import original_authoring_errors, MILESTONE_1_GATES


class OriginalAuthoringGateTest(unittest.TestCase):
    def approved_fixture(self):
        return dict(original_questions_drafted=1, original_questions_validated=0,
                    portuguese_spec_status='CONFIRMED', retification_status='RECONCILED',
                    edital_matrix_status='FROZEN', corpus_capacity_status='DEMONSTRATED',
                    anchors_verified=1, milestone_1_review=dict(status='APPROVED',
                    reviewer='Synthetic fixture reviewer', reviewed_at='2026-10-06',
                    gates={name: dict(status='PASS', evidence=f'Synthetic evidence for {name}')
                           for name in MILESTONE_1_GATES}))

    def test_original_draft_requires_milestone_review(self):
        self.assertTrue(original_authoring_errors({'original_questions_drafted': 1}))
        self.assertTrue(original_authoring_errors({'original_questions_validated': 1}))
        self.assertEqual(original_authoring_errors({'original_questions_drafted': 0}), [])

    def test_claimed_approval_cannot_override_unresolved_requirements(self):
        for field, value in [('portuguese_spec_status', 'BLOCKED_PENDING_OFFICIAL_CONFIRMATION'),
                             ('retification_status', 'INCOMPLETE'), ('edital_matrix_status', 'NOT_FROZEN'),
                             ('corpus_capacity_status', 'NOT_DEMONSTRATED'), ('anchors_verified', 0),
                             ('anchors_verified', True)]:
            with self.subTest(field=field, value=value):
                state = self.approved_fixture(); state[field] = value
                self.assertTrue(original_authoring_errors(state))

    def test_each_milestone_gate_and_review_evidence_is_required(self):
        for name in MILESTONE_1_GATES:
            for value in [None, {'status': 'PENDING', 'evidence': 'Recorded evidence'},
                          {'status': 'PASS', 'evidence': 'NOT_RUN'},
                          {'status': 'PASS', 'evidence': True}]:
                with self.subTest(gate=name, value=value):
                    state = self.approved_fixture(); state['milestone_1_review']['gates'][name] = value
                    self.assertTrue(original_authoring_errors(state))
        for field, value in [('reviewer', 'PENDING'), ('reviewed_at', '2026-02-30'), ('status', 'BLOCKED')]:
            state = self.approved_fixture(); state['milestone_1_review'][field] = value
            self.assertTrue(original_authoring_errors(state))

    def test_complete_synthetic_milestone_is_accepted(self):
        self.assertEqual(original_authoring_errors(self.approved_fixture()), [])


class CorpusIntegrityTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.doc = self.root / DOC_PATH
        self.doc.mkdir(parents=True)
        for name in ('past-question-references.json', 'past-exams.json',
                     'edital-topics.json', 'status.json', 'SOURCE_LEDGER.md'):
            (self.doc / name).write_bytes((ROOT / DOC_PATH / name).read_bytes())
        self.data = json.loads((self.doc / 'past-question-references.json').read_text())

    def tearDown(self):
        self.tmp.cleanup()

    def errors(self):
        (self.doc / 'past-question-references.json').write_text(json.dumps(self.data))
        return validate_corpus(self.root)[0]

    def synthetic_verified_record(self):
        """A temporary fixture, never an approval of the real corpus."""
        path = self.doc / 'past-exams.json'
        data = json.loads(path.read_text())
        data['exams'][0]['booklet_primary_verified'] = True
        path.write_text(json.dumps(data))
        for row in self.data['references']:
            if row['exam_id'] == data['exams'][0]['id']:
                row['booklet_primary_verified'] = True
        row = self.data['references'][10]
        row.update(verified=True, verified_at='2026-10-04', verification_reviewer='synthetic fixture reviewer',
                   pmpe_match='CONFIRMED', clinical_currency='CURRENT', normative_currency='CURRENT')
        row['verification_gates'] = {f'P{i}': 'PASS' for i in range(1, 14)}
        row['gate_evidence'] = {f'P{i}': f'Synthetic fixture evidence P{i}' for i in range(1, 14)}
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state['past_questions_verified'] = 1
        path.write_text(json.dumps(state))
        return row

    def test_complete_synthetic_verification_is_accepted(self):
        self.synthetic_verified_record()
        self.assertEqual(self.errors(), [])

    def test_placeholder_reviewer_is_rejected(self):
        row = self.synthetic_verified_record()
        for value in (True, '  ', 'PENDING', 'reviewer TODO'):
            with self.subTest(value=value):
                row['verification_reviewer'] = value
                self.assertTrue(any('review provenance' in e for e in self.errors()))

    def test_invalid_review_date_is_rejected(self):
        row = self.synthetic_verified_record()
        for value in (True, 'PENDING', '2026-02-30', '20261004', '2026-10-04T12:00:00Z'):
            with self.subTest(value=value):
                row['verified_at'] = value
                self.assertTrue(any('review provenance' in e for e in self.errors()))

    def test_clinical_review_cannot_be_not_applicable_for_ce(self):
        row = self.synthetic_verified_record()
        row['clinical_currency'] = 'NOT_APPLICABLE'
        self.assertTrue(any('CE verification requires current clinical review' in e for e in self.errors()))

    def test_legislation_topic_accepts_current_normative_review(self):
        row = self.synthetic_verified_record()
        row.update(topic='CE-20', case_based_candidate=None,
                   clinical_currency='NOT_APPLICABLE', normative_currency='CURRENT')
        self.assertEqual(self.errors(), [])

    def test_legislation_topic_cannot_skip_normative_review(self):
        row = self.synthetic_verified_record()
        row.update(topic='CE-20', case_based_candidate=None,
                   clinical_currency='NOT_APPLICABLE', normative_currency='PENDING')
        self.assertTrue(any('CE-20 verification requires current normative review' in e for e in self.errors()))

    def test_nonclinical_verification_accepts_not_applicable(self):
        row = self.synthetic_verified_record()
        row.update(subject_candidate='GS', topic='GS-01', case_based_candidate=None,
                   clinical_currency='NOT_APPLICABLE')
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state['clinical_references_thematically_coded'] -= 1
        state['management_references_thematically_coded'] += 1
        path.write_text(json.dumps(state))
        self.assertEqual(self.errors(), [])

    def synthetic_nonclinical_record(self, subject, topic):
        row = self.synthetic_verified_record()
        row.update(subject_candidate=subject, topic=topic, case_based_candidate=None,
                   clinical_currency='NOT_APPLICABLE')
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state['clinical_references_thematically_coded'] -= 1
        field = {'GS': 'management_references_thematically_coded',
                 'SP': 'public_health_references_thematically_coded'}[subject]
        state[field] += 1
        path.write_text(json.dumps(state))
        return row

    def test_verified_cannot_keep_unresolved_normative_review(self):
        row = self.synthetic_verified_record()
        for value in ('PENDING', 'UNKNOWN', 'NOT_RUN', None, True):
            with self.subTest(value=value):
                row['normative_currency'] = value
                self.assertTrue(any('normative review is unresolved' in e for e in self.errors()))

    def test_home_care_policy_cannot_skip_normative_review(self):
        row = self.synthetic_nonclinical_record('SP', 'SP-10')
        row['normative_currency'] = 'NOT_APPLICABLE'
        self.assertTrue(any('normative topic requires current normative review' in e for e in self.errors()))

    def test_procurement_law_cannot_skip_normative_review(self):
        row = self.synthetic_nonclinical_record('GS', 'GS-17')
        row['normative_currency'] = 'NOT_APPLICABLE'
        self.assertTrue(any('normative topic requires current normative review' in e for e in self.errors()))

    def test_policy_with_complete_synthetic_normative_review_is_accepted(self):
        self.synthetic_nonclinical_record('SP', 'SP-10')
        self.assertEqual(self.errors(), [])

    def test_project_theory_can_use_reviewed_normative_not_applicable(self):
        row = self.synthetic_nonclinical_record('GS', 'GS-20')
        row['normative_currency'] = 'NOT_APPLICABLE'
        self.assertEqual(self.errors(), [])

    def test_pass_gates_with_pending_evidence_are_rejected(self):
        row = self.synthetic_verified_record()
        row['gate_evidence']['P10'] = 'PENDING'
        self.assertTrue(any('requires evidence for each gate' in e for e in self.errors()))

    def test_truthy_nontext_evidence_is_rejected(self):
        row = self.synthetic_verified_record()
        row['gate_evidence']['P10'] = True
        self.assertTrue(any('requires evidence for each gate' in e for e in self.errors()))

    def test_whitespace_evidence_is_rejected(self):
        row = self.synthetic_verified_record()
        row['gate_evidence']['P10'] = '  '
        self.assertTrue(any('requires evidence for each gate' in e for e in self.errors()))

    def synthetic_publishable_record(self):
        row = self.synthetic_verified_record()
        row.update(publishable=True, countable=True, publication_permission_status='APPROVED',
                   permission_evidence='Synthetic fixture permission record')
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state.update(past_questions_publishable=1, total_validated=1)
        path.write_text(json.dumps(state))
        return row

    def test_complete_synthetic_publication_permission_is_accepted(self):
        self.synthetic_publishable_record()
        self.assertEqual(self.errors(), [])

    def test_placeholder_publication_permission_is_rejected(self):
        row = self.synthetic_publishable_record()
        for value in ('PENDING', 'NOT_RUN', 'TODO', 'TBD', 'UNKNOWN', True, '  '):
            with self.subTest(value=value):
                row['permission_evidence'] = value
                self.assertTrue(any('publication rights' in e for e in self.errors()))

    def test_annulled_only_topic_is_a_collection_gap(self):
        matrix = {'document_status': 'NOT_FROZEN', 'portuguese_status': 'BLOCKED',
                  'topics': [{'topic_id': 'HP-01', 'text': 'Fixture'}]}
        rows = [{'id': 'fixture', 'topic': 'HP-01', 'annulled': True}]
        report = build_coverage(matrix, rows)
        self.assertEqual(report['topics_without_candidates'], ['HP-01'])
        self.assertEqual(report['topics'][0]['references_found'], 1)
        self.assertEqual(report['topics'][0]['non_annulled_candidates'], 0)

    def test_unmapped_references_do_not_cover_topics(self):
        matrix = {'document_status': 'NOT_FROZEN', 'portuguese_status': 'BLOCKED',
                  'topics': [{'topic_id': 'HP-01', 'text': 'Fixture'}]}
        rows = [{'id': 'fixture', 'topic': None, 'subject_candidate': 'LP'}]
        report = build_coverage(matrix, rows)
        self.assertEqual(report['topics_with_candidates'], 0)
        self.assertEqual(len(report['unmapped_references']), 1)

    def test_stale_topic_coverage_is_rejected(self):
        for name, text in expected_files(self.root).items():
            (self.doc / name).write_text(text)
        self.assertEqual(coverage_errors(self.root), [])
        path = self.doc / 'TOPIC_COVERAGE.md'
        path.write_text(path.read_text() + 'stale')
        self.assertTrue(any('Stale/missing' in e for e in coverage_errors(self.root)))

    def test_research_does_not_inflate_bank_progress(self):
        state = json.loads((self.doc / 'status.json').read_text())
        report = build_progress(state, {'topics_with_candidates': 41, 'topics_total': 62})
        self.assertEqual(report['bank']['percent'], 0)
        self.assertEqual(report['collection']['percent'], 66.1)
        self.assertEqual(report['bank']['remaining'], 2200)

    def test_remaining_goal_ignores_editorial_drafts(self):
        state = json.loads((self.doc / 'status.json').read_text())
        state.update(staging_questions=2999, staging_commentaries_drafted=2500,
                     staging_commentaries_not_drafted=499)
        report = build_progress(state, {'topics_with_candidates': 62, 'topics_total': 62})
        self.assertEqual(report['bank']['remaining'], 2200)
        self.assertFalse(report['editorial']['counts_toward_approved_goal'])

    def test_remaining_goal_preserves_cumulative_subtargets(self):
        state = json.loads((self.doc / 'status.json').read_text())
        state['checkpoint_reporting'].update(approved_goal=3000, historical_minimum=2000, original_minimum=1000)
        state.update(total_validated=3000, past_questions_publishable=2500,
                     original_questions_validated=500)
        report = build_progress(state, {'topics_with_candidates': 62, 'topics_total': 62})
        self.assertEqual(report['bank']['remaining'], 0)
        self.assertEqual(report['historical']['remaining'], 0)
        self.assertEqual(report['original']['remaining'], 500)
        self.assertEqual(metric('exceeded', 3100, 3000)['remaining'], 0)

    def test_revised_goal_leaves_unspecified_origin_targets_pending(self):
        state = json.loads((self.doc / 'status.json').read_text())
        report = build_progress(state, {'topics_with_candidates': 62, 'topics_total': 62})
        self.assertEqual(report['bank']['target'], 2200)
        self.assertEqual(sum(state['checkpoint_reporting']['subject_targets'].values()), 2200)
        self.assertIsNone(report['historical']['target'])
        self.assertIsNone(report['original']['remaining'])

    def test_empty_matrix_does_not_divide_by_zero(self):
        self.assertEqual(metric('fixture', 0, 0)['percent'], 0)

    def test_stale_progress_is_rejected(self):
        for name, text in expected_progress(self.root).items():
            (self.doc / name).write_text(text)
        self.assertEqual(progress_errors(self.root), [])
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state['checkpoint_batch'] = 'fixture-next'
        path.write_text(json.dumps(state))
        errors = progress_errors(self.root)
        self.assertTrue(any('progress.json' in e for e in errors))
        self.assertTrue(any('progress.svg' in e for e in errors))

    def test_final_mirror_cannot_be_verified(self):
        row = next(r for r in self.data['references'] if r.get('answer_key_primary_verified') is False)
        row['verified'] = True
        self.assertTrue(any('primary final key' in e for e in self.errors()))

    def test_current_ledger_is_consistent(self):
        self.assertEqual(self.errors(), [])

    def test_unknown_key_version_cannot_fill_final_answer(self):
        row = next(r for r in self.data['references'] if r.get('exam_id') == 'EXAM-ENARE-2023-ACESSO-DIRETO')
        row.update(final_answer='B', official_answer='B')
        self.assertTrue(any('final answer requires confirmed FINAL version' in e for e in self.errors()))

    def test_final_label_without_registered_pairing_is_rejected(self):
        row = next(r for r in self.data['references'] if r.get('exam_id') == 'EXAM-ENARE-2023-ACESSO-DIRETO')
        row.update(final_answer='B', official_answer='B', answer_key_version='FINAL', answer_pairing_status='HISTORICAL_FINAL_KEY_PAIRED', answer_key_symbol='B')
        self.assertTrue(any('final answer requires registered final-key pairing' in e for e in self.errors()))

    def test_unpaired_row_cannot_use_registered_final_key(self):
        row = next(r for r in self.data['references'] if r.get('answer_pairing_status') == 'HISTORICAL_FINAL_KEY_PAIRED' and r.get('final_answer') is not None)
        row['answer_pairing_status'] = 'NOT_PAIRED_CONTENT_UNAVAILABLE'
        self.assertTrue(any('final answer requires registered final-key pairing' in e for e in self.errors()))

    def test_text_mirror_cannot_be_promoted_to_final_key(self):
        row = next(r for r in self.data['references'] if r.get('transcribed_post_resource_symbol') == 'D')
        # The live SES corpus now has a paired PDF; recreate the HTML-only state.
        row.update(final_answer='D', official_answer='D', answer_key_version='FINAL',
                   answer_pairing_status='TEXT_MIRROR_POST_RESOURCE_TRANSCRIBED')
        self.assertTrue(any('text mirror cannot certify final answer' in e for e in self.errors()))

    def test_annulment_in_text_mirror_cannot_be_ignored(self):
        row = next(r for r in self.data['references'] if r.get('transcribed_post_resource_symbol') == 'X')
        row.update(annulled=False, answer_key_symbol=None,
                   answer_pairing_status='TEXT_MIRROR_POST_RESOURCE_TRANSCRIBED')
        self.assertTrue(any('text mirror X must be quarantined' in e for e in self.errors()))

    def test_answer_from_another_exam_is_rejected(self):
        self.data['references'][10]['answer_source_id'] = 'SRC-021'
        self.assertTrue(any('source provenance answer_source_id' in e for e in self.errors()))

    def test_booklet_url_from_another_exam_is_rejected(self):
        self.data['references'][10]['source_url'] = self.data['references'][-1]['source_url']
        self.assertTrue(any('source provenance source_url' in e for e in self.errors()))

    def test_copied_document_description_is_rejected(self):
        self.data['references'][-1]['source_document'] = self.data['references'][10]['source_document']
        self.assertTrue(any('source provenance source_document' in e for e in self.errors()))

    def test_primary_flag_cannot_override_exam_provenance(self):
        self.data['references'][50]['answer_key_primary_verified'] = True
        self.assertTrue(any('source provenance answer_key_primary_verified' in e for e in self.errors()))

    def test_clinical_case_metadata_cannot_leak_into_history(self):
        row = next(r for r in self.data['references'] if r.get('subject_candidate') == 'HP')
        row['case_based_candidate'] = True
        self.assertTrue(any('clinical case coding requires CE' in e for e in self.errors()))

    def test_topic_must_belong_to_candidate_subject(self):
        row = next(r for r in self.data['references'] if r.get('subject_candidate') == 'HP')
        row['topic'] = 'CE-01'
        self.assertTrue(any('topic and subject disagree' in e for e in self.errors()))

    def test_duplicate_reference_is_rejected_even_with_unique_id(self):
        duplicate = copy.deepcopy(self.data['references'][0])
        duplicate['id'] += '-duplicate'
        self.data['references'].append(duplicate)
        self.assertTrue(any('duplicate exam/type/number' in e for e in self.errors()))

    def test_annulled_cannot_count(self):
        row = next(r for r in self.data['references'] if r['annulled'])
        row.update(countable=True, publishable=True)
        self.assertTrue(any('annulled item cannot enter' in e for e in self.errors()))

    def test_verified_without_all_gates_is_rejected(self):
        self.data['references'][10]['verified'] = True
        self.assertTrue(any('all P1-P13 PASS' in e for e in self.errors()))

    def test_publishable_without_rights_is_rejected(self):
        self.data['references'][10].update(publishable=True, countable=True)
        self.assertTrue(any('publication rights' in e for e in self.errors()))

    def test_inflated_status_is_rejected(self):
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        state['past_questions_verified'] = 50
        path.write_text(json.dumps(state))
        self.assertTrue(any('status=50 ledger=0' in e for e in self.errors()))

    def test_inflated_primary_key_count_is_rejected(self):
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        actual = sum(r.get('answer_pairing_status') == 'HISTORICAL_FINAL_KEY_PAIRED'
                     and r.get('answer_key_primary_verified') is True
                     for r in self.data['references'])
        inflated = actual + 50
        state['primary_final_key_entries_paired'] = inflated
        path.write_text(json.dumps(state))
        expected = f'primary_final_key_entries_paired: status={inflated} ledger={actual}'
        self.assertTrue(any(expected in e for e in self.errors()))

    def test_stale_subject_coverage_count_is_rejected(self):
        path = self.doc / 'status.json'
        state = json.loads(path.read_text())
        actual = sum(r.get('subject_candidate') == 'GS' and r.get('topic') is not None
                     for r in self.data['references'])
        state['management_references_thematically_coded'] = actual - 2
        path.write_text(json.dumps(state))
        expected = f'management_references_thematically_coded: status={actual - 2} ledger={actual}'
        self.assertTrue(any(expected in e for e in self.errors()))

    def test_unknown_topic_and_wrong_type_are_rejected(self):
        self.data['references'][10].update(topic='CE-99', exam='Tipo 02')
        errors = self.errors()
        self.assertTrue(any('unknown topic' in e for e in errors))
        self.assertTrue(any('inconsistent exam' in e for e in errors))

    def test_key_cannot_be_assigned_to_annulled_question(self):
        row = next(r for r in self.data['references'] if r['annulled'])
        row.update(official_answer='A', final_answer='A', answer_key_symbol='A')
        self.assertTrue(any('null answer and X' in e for e in self.errors()))

    def test_preliminary_key_cannot_be_called_final(self):
        self.data['references'][10]['answer_key_version'] = 'PRELIMINARY'
        self.assertTrue(any('preliminary key cannot' in e for e in self.errors()))

    def test_preliminary_answer_cannot_populate_final_fields(self):
        self.data['references'][10].update(answer_key_version='PRELIMINARY',
                                          answer_pairing_status='PRELIMINARY_KEY_TRANSCRIBED',
                                          official_answer='A', final_answer='A')
        self.assertTrue(any('preliminary answer must remain separate' in e for e in self.errors()))

    def test_unknown_annulment_cannot_be_verified(self):
        self.data['references'][10].update(annulled=None, annulation_review_status='PENDING', verified=True)
        self.assertTrue(any('resolved annulment' in e for e in self.errors()))


if __name__ == '__main__':
    unittest.main()
