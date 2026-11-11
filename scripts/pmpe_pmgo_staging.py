#!/usr/bin/env python3
"""Build/check unpublished PMGO editorial content against the PMPE topic matrix.

This prepares existing questions, never approves clinical content or writes a DB.
"""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/pmpe-qom-clinica-geral-2026'
STAGING = ROOT / 'content/pmpe-qom-clinica-geral-2026/staging'
KEY = 'D A E B A C D B C E B D C C C D D A E B C A C X X E C X C B D E D A D A A E D D E C E A A B C D A E'.split()
IMAGE_SHA = '26d0218ca5ad368c56bc9391e9b4c163b5ffae29e4c738a0b638b130cfc825af'


def read(path):
    return json.loads(path.read_text())


def encoded(data):
    return json.dumps(data, ensure_ascii=False, indent=2) + '\n'


def build():
    source_path = STAGING / 'sources/pmgo-2022-extracted.json'
    source = read(source_path)
    refs = {r['id']: r for r in read(DOC / 'past-question-references.json')['references']}
    topics = {t['topic_id']: t for t in read(DOC / 'edital-topics.json')['topics']}
    reviews = {}
    for number in (1, 2, 3, 4):
        for r in read(DOC / f'clinical-review-batch-{number:03}.json')['references']:
            reviews[r['reference_id']] = r
    subject = {'title': 'Conhecimentos Específicos — Clínica Geral', 'position': 1, 'topics': [], 'lessons': []}
    audit = {'checkpoint': '048', 'status': 'EDITORIAL_STAGING_NOT_RELEASE',
             'manifest': 'content/pmpe-qom-clinica-geral-2026/staging/pmgo-2022.json',
             'uploaded_pdf_sha256': source['metadata']['source_sha256'],
             'extraction_sha256': hashlib.sha256(source_path.read_bytes()).hexdigest(),
             'uploaded_key_source_id': 'SRC-105', 'uploaded_key_sha256': IMAGE_SHA,
             'uploaded_key_proves_final_version': False,
             'historical_final_key_source_id': 'SRC-006',
             'key_comparison': 'ALL_50_MATCH_CATALOGED_PRIMARY_FINAL_KEY',
             'edital_source_ids': ['SRC-001', 'SRC-015'], 'matrix_status': 'NOT_FROZEN',
             'independent_review': 'NOT_RUN', 'clinical_currency': 'PENDING',
             'rights_status': 'REVIEW_REQUIRED', 'difficulty_status': 'PROVISIONAL_UNCALIBRATED',
             'database_import': 'NOT_RUN', 'published': False, 'approved_count': 0,
             'records': []}
    groups = {}
    for q in source['objective_questions']:
        n = int(q['id'][-3:]); ref = refs[q['id']]; answer = KEY[n-1]
        assert answer == ref['answer_key_symbol'], (n, answer, ref['answer_key_symbol'])
        assert ref['answer_key_version'] == 'FINAL'
        assert (answer == 'X') == ref['annulled']
        disposition = ('ANNULLED_EXCLUDED' if answer == 'X' else
                       'PORTUGUESE_PENDING_OFFICIAL_SCOPE' if n <= 8 else
                       'GOIAS_OUTSIDE_PMPE_SCOPE' if n <= 10 else 'INCLUDED_BLOCKED')
        record = {'reference_id': q['id'], 'canonical_id': q['canonical_id'],
                  'question_number': n, 'historical_answer': answer,
                  'uploaded_key_answer': answer, 'key_matches': True,
                  'disposition': disposition, 'content_fingerprint_sha256': q['content_fingerprint_sha256'],
                  'occurrences': q['occurrences'], 'underlined_spans': q['underlined_spans'],
                  'countable': False}
        audit['records'].append(record)
        if disposition != 'INCLUDED_BLOCKED':
            continue
        review = reviews.get(q['id'])
        official_key = ref['topic']
        broad = ref['scope_fit_candidate'] == 'BROAD_OR_CONTEXT_REVIEW'
        key = f'{official_key}-COMPLEMENTAR' if broad else official_key
        record.update(topic_candidate=official_key, imported_topic_key=key,
                      scope_fit=ref['scope_fit_candidate'], priority='COMPLEMENTAR' if broad else 'OFICIAL',
                      clinical_currency='PENDING', independent_review='NOT_RUN', rights_status='REVIEW_REQUIRED',
                      difficulty_status='PROVISIONAL_UNCALIBRATED',
                      commentary_status=review['commentary_status'] if review else 'NOT_DRAFTED',
                      open_issue=review['open_issue'] if review else 'Redigir comentário fundamentado e análise das cinco alternativas; revisão médica independente pendente.',
                      current_medical_answer=None, supporting_source_ids=review['supporting_source_ids'] if review else [])
        if key not in groups:
            groups[key] = {'title': ('Complementar — ' if broad else '') + topics[official_key]['text'],
                           'position': len(groups)+1,
                           'content_markdown': '## Questões anteriores de Clínica Geral\n\nResolva os itens e compare as cinco alternativas. As respostas registradas correspondem ao gabarito histórico da prova PMGO 2022, tipo 01. Os comentários deste lote estão em revisão clínica.\n\n' + ('Este conjunto tem aderência ampla e foi separado como complementar ao programa PMPE.' if broad else 'Tema vinculado ao texto do programa PMPE; a matriz permanece em revisão.'),
                           'topic_keys': [key], 'questions': []}
            if official_key not in {t['key'] for t in subject['topics']}:
                subject['topics'].append({'key': official_key, 'title': topics[official_key]['text'], 'position': len(subject['topics'])+1, 'priority': 'OFICIAL'})
            if broad:
                subject['topics'].append({'key': key, 'parent_key': official_key, 'title': 'Complementar: ' + topics[official_key]['text'], 'position': len(subject['topics'])+1, 'priority': 'COMPLEMENTAR'})
        explanation = ''
        if review:
            explanation = 'Comentário em revisão — gabarito histórico: ' + answer + '.\n\n' + review['commentary']
            explanation += '\n\n' + '\n'.join(f"{o['letter']}) {o['rationale']}" for o in review['option_analysis'])
            explanation += '\n\nRessalva de revisão: ' + review['open_issue']
        difficulty = 'DIFICIL' if n in (11,14,36,37,48) else 'FACIL' if n in (16,17,20,21,22,23,29,30,41,42,43) else 'MEDIO'
        groups[key]['questions'].append({'statement': q['statement'], 'explanation': explanation,
            'options': [{'body': o['text'], 'is_correct': o['letter'] == answer, 'position': i} for i,o in enumerate(q['options'],1)],
            'source': {'source_type': 'OFICIAL_OUTRA_BANCA', 'board': 'Instituto AOCP', 'exam_title': 'PMGO 2022 — Tipo 01 — Edital 003/2022',
                       'organization': 'PMGO', 'role': '2º Tenente QOS — Oficial Médico Clínica Geral', 'exam_year': 2022,
                       'question_ref': q['id'], 'source_url': ref['source_url'], 'definitive_answer': answer,
                       'notes': f'SRC-104: PDF enviado. SRC-006: definitivo histórico; imagem SRC-105 concordante. {ref["scope_fit_candidate"]}. Dificuldade provisória não calibrada. Clínica, aderência, direitos e revisão independente pendentes; não publicar.'},
            'difficulty': difficulty, 'review_status': 'BLOQUEADA', 'topic_keys': [key]})
    subject['lessons'] = list(groups.values())
    manifest = {'schema_version': 3, 'course': {'title': 'PMPE QOM — Clínica Geral — Lote editorial PMGO 2022',
                'slug': 'pmpe-qom-clinica-geral-2026-pmgo-editorial',
                'description': 'Lote de questões anteriores em preparação editorial, vinculado à matriz provisória PMPE. Não representa o curso completo nem conteúdo aprovado.', 'is_published': False},
                'subjects': [subject]}
    included = [r for r in audit['records'] if r['disposition'] == 'INCLUDED_BLOCKED']
    audit['summary'] = {'key_entries_matched': 50, 'questions_in_manifest': len(included), 'options_in_manifest': len(included)*5,
                        'explicit_theme_pending_review': sum(r['priority']=='OFICIAL' for r in included),
                        'complementary_pending_review': sum(r['priority']=='COMPLEMENTAR' for r in included),
                        'annulled_excluded': 3, 'portuguese_pending_scope': 8, 'goias_outside_scope': 2,
                        'draft_commentaries_reused': sum(r['reference_id'] in reviews for r in included),
                        'commentaries_not_drafted': sum(r['reference_id'] not in reviews for r in included)}
    assert audit['summary']['questions_in_manifest'] == 37
    assert audit['summary']['explicit_theme_pending_review'] == 28
    assert audit['summary']['complementary_pending_review'] == 9
    assert audit['summary']['draft_commentaries_reused'] == 37
    assert len({r['canonical_id'] for r in included}) == 37
    return {STAGING / 'pmgo-2022.json': manifest, DOC / 'pmgo-staging-audit.json': audit}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    for path, data in build().items():
        expected = encoded(data)
        if args.write:
            path.write_text(expected)
        elif not path.exists() or path.read_text() != expected:
            raise SystemExit(f'Stale staging file: {path}; run --write')
    print('PMGO staging consistent: 37 questions, 185 options; 28 explicit / 9 complementary; 50 key entries matched; 0 approved.')


if __name__ == '__main__':
    main()
