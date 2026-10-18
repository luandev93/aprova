#!/usr/bin/env python3
"""Derive provisional topic coverage from references, without certifying them."""
import argparse
import json
from pathlib import Path
from pmpe_corpus import ROOT, DOC_PATH


def build_coverage(matrix, references):
    topics = []
    for topic in matrix['topics']:
        rows = [r for r in references if r.get('topic') == topic['topic_id']]
        topics.append({
            'topic_id': topic['topic_id'], 'text': topic['text'],
            'references_found': len(rows),
            'annulled_references': sum(r.get('annulled') is True for r in rows),
            'non_annulled_candidates': sum(r.get('annulled') is not True for r in rows),
            'verified_references': sum(r.get('verified') is True for r in rows),
            'publishable_references': sum(r.get('publishable') is True for r in rows),
            'reference_ids': [r['id'] for r in rows],
        })
    mapped_ids = {t['topic_id'] for t in topics}
    unmapped = [r for r in references if r.get('topic') not in mapped_ids]
    return {
        'status': 'PROVISIONAL_RESEARCH_COVERAGE_NOT_BANK_APPROVAL',
        'matrix_status': matrix['document_status'],
        'portuguese_status': matrix['portuguese_status'],
        'topics_total': len(topics),
        'topics_with_candidates': sum(t['non_annulled_candidates'] > 0 for t in topics),
        'topics_without_candidates': [t['topic_id'] for t in topics if t['non_annulled_candidates'] == 0],
        'topics_with_publishable_references': sum(t['publishable_references'] > 0 for t in topics),
        'unmapped_references': [{'id': r['id'], 'subject_candidate': r['subject_candidate']} for r in unmapped],
        'topics': topics,
    }


def render_markdown(report):
    lines = ['# Cobertura por tópico — pesquisa provisória', '',
             'Gerado de edital-topics.json e past-question-references.json. Matriz NOT_FROZEN; Português bloqueado. '
             'Contagens descrevem a coleta e não medem frequência AOCP, prioridade de prova, qualidade ou disponibilidade comercial.', '',
             f"{report['topics_with_candidates']} de {report['topics_total']} tópicos têm candidatas não marcadas como anuladas; "
             f"{len(report['topics_without_candidates'])} não têm. {report['topics_with_publishable_references']} têm referências publicáveis.", '',
             '“Candidata” inclui anulação ainda desconhecida e match/revisões pendentes. Anulada não compõe esse subtotal. '
             'Uma candidata não demonstra cobertura suficiente de todos os subtemas de um tópico.', '',
             '| Tópico | Encontradas | Anuladas | Candidatas | Verificadas | Publicáveis |',
             '|---|---:|---:|---:|---:|---:|']
    for t in report['topics']:
        lines.append(f"| {t['topic_id']} | {t['references_found']} | {t['annulled_references']} | {t['non_annulled_candidates']} | {t['verified_references']} | {t['publishable_references']} |")
    lines += ['', '## Lacunas de coleta', '', ', '.join(report['topics_without_candidates']) + '.', '',
              f"{len(report['unmapped_references'])} referências sem tópico desta matriz ficam fora dos subtotais: "
              'Português aguarda programa confirmado; itens fora do escopo não cobrem o edital. '
              'IDs e títulos dos tópicos estão no [relatório estruturado](topic-coverage.json), com vínculo às referências.', '',
              'Este relatório não autoriza inéditas nem resolve o marco 1. Todas as aprovações dependem dos gates. '
              'Regerar com `python3 scripts/pmpe_coverage.py --write`; validar com `--check`.']
    return '\n'.join(lines) + '\n'


def expected_files(root=ROOT):
    doc = root / DOC_PATH
    matrix = json.loads((doc / 'edital-topics.json').read_text())
    references = json.loads((doc / 'past-question-references.json').read_text())['references']
    report = build_coverage(matrix, references)
    return {'topic-coverage.json': json.dumps(report, ensure_ascii=False, indent=2) + '\n',
            'TOPIC_COVERAGE.md': render_markdown(report)}


def coverage_errors(root=ROOT):
    try:
        expected = expected_files(root)
        return [f'Stale/missing topic coverage: {name}' for name, text in expected.items()
                if not (root / DOC_PATH / name).is_file() or (root / DOC_PATH / name).read_text() != text]
    except (OSError, ValueError, KeyError) as exc:
        return [f'Unable to derive topic coverage: {exc}']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--write', action='store_true')
    group.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if args.write:
        for name, text in expected_files().items():
            (ROOT / DOC_PATH / name).write_text(text)
        print('Generated provisional topic coverage; no approvals changed.')
        return 0
    errors = coverage_errors()
    print('\n'.join(errors) if errors else 'PASS: topic coverage matches research inputs.')
    return bool(errors)


if __name__ == '__main__':
    raise SystemExit(main())
