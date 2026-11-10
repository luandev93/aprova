#!/usr/bin/env python3
"""Render progress from checked records; research is not bank completion."""
import argparse
import json
from html import escape
from pmpe_corpus import ROOT, DOC_PATH
from pmpe_coverage import build_coverage


def metric(label, value, target):
    return {'label': label, 'value': value, 'target': target,
            'remaining': max(0, target - value) if target is not None else None,
            'percent': round(100 * value / target, 1) if target else 0}


def build_progress(state, coverage):
    goals = state['checkpoint_reporting']
    return {
        'checkpoint': state['checkpoint_batch'],
        'bank': metric('Questões aprovadas', state['total_validated'], goals['approved_goal']),
        'historical': metric('Anteriores publicáveis', state['past_questions_publishable'], goals['historical_minimum']),
        'original': metric('Inéditas validadas', state['original_questions_validated'], goals['original_minimum']),
        'collection': metric('Tópicos com candidatas', coverage['topics_with_candidates'], coverage['topics_total']),
        'references_found': state['past_questions_found'],
        'editorial': {
            'structured_questions': state.get('staging_questions', 0),
            'commentaries_drafted': state.get('staging_commentaries_drafted', 0),
            'commentaries_not_drafted': state.get('staging_commentaries_not_drafted', 0),
            'counts_toward_approved_goal': False,
        },
        'release_status': state['release_status'],
        'scope': 'Minimum bank targets; collection is provisional research, not course completion.',
    }


def render_goal_report(report):
    lines = [f"# Questões restantes — checkpoint {report['checkpoint']}", '',
             '| Objetivo | Aprovadas | Meta mínima | Faltam |',
             '|---|---:|---:|---:|']
    for key in ('bank', 'historical', 'original'):
        m = report[key]
        lines.append(f"| {m['label']} | {m['value']} | {m['target'] if m['target'] is not None else 'A definir'} | {m['remaining'] if m['remaining'] is not None else 'A definir'} |")
    e = report['editorial']
    lines += ['', f"Em preparação: **{e['structured_questions']} questões estruturadas**, "
              f"**{e['commentaries_drafted']} com comentários em primeira autoria** e "
              f"**{e['commentaries_not_drafted']} sem comentários**.", '',
              'Os rascunhos e as referências de pesquisa não reduzem o saldo de questões aprovadas. '
              'A divisão entre anteriores e inéditas está pendente após a revisão da meta total. Este relatório é gerado de status.json '
              'em cada checkpoint; o validador rejeita arquivo desatualizado.', '']
    return '\n'.join(lines)


def render_svg(report):
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 260" role="img" aria-labelledby="title desc">',
             '<title id="title">APROVA · progresso PMPE QOM</title>',
             '<desc id="desc">Questões aprovadas e coleta por tópico são medidas distintas. Pesquisa não é aprovação do curso.</desc>',
             '<rect width="760" height="260" rx="12" fill="#f5f8fd"/>',
             '<g font-family="Arial, sans-serif" fill="#193454">',
             f'<text x="24" y="34" font-size="18">PMPE QOM · checkpoint {escape(report["checkpoint"])}</text>']
    for key, y in (('bank', 70), ('collection', 155)):
        m = report[key]
        percent = str(m['percent']).replace('.', ',')
        width = 712 * min(100, max(0, m['percent'])) / 100
        lines += [f'<text x="24" y="{y}" font-size="16">{escape(m["label"])}</text>',
                  f'<text x="736" y="{y}" text-anchor="end" font-size="16">{m["value"]} / {m["target"]} · {percent}%</text>',
                  f'<rect x="24" y="{y+12}" width="712" height="16" rx="8" fill="#dce5f1"/>',
                  f'<rect x="24" y="{y+12}" width="{width:.3f}" height="16" rx="8" fill="#2875cf"/>']
    lines += [f'<text x="24" y="214" font-size="14">Faltam {report["bank"]["remaining"]} aprovadas · {report["references_found"]} referências em pesquisa</text>',
              '<text x="24" y="238" font-size="14">Coleta não mede conclusão do curso. Publicação depende de todos os gates.</text>',
              '</g>', '</svg>']
    return '\n'.join(lines) + '\n'


def expected_files(root=ROOT):
    doc = root / DOC_PATH
    state = json.loads((doc / 'status.json').read_text())
    matrix = json.loads((doc / 'edital-topics.json').read_text())
    rows = json.loads((doc / 'past-question-references.json').read_text())['references']
    report = build_progress(state, build_coverage(matrix, rows))
    return {'progress.json': json.dumps(report, ensure_ascii=False, indent=2) + '\n',
            'progress.svg': render_svg(report),
            'GOAL_PROGRESS.md': render_goal_report(report)}


def progress_errors(root=ROOT):
    try:
        return [f'Stale/missing progress: {name}' for name, text in expected_files(root).items()
                if not (root / DOC_PATH / name).is_file() or (root / DOC_PATH / name).read_text() != text]
    except (OSError, ValueError, KeyError) as exc:
        return [f'Unable to derive progress: {exc}']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--write', action='store_true')
    group.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if args.write:
        for name, text in expected_files().items():
            (ROOT / DOC_PATH / name).write_text(text)
        print('Generated progress; approvals unchanged.')
        return 0
    errors = progress_errors()
    print('\n'.join(errors) if errors else 'PASS: progress matches checked source records.')
    return bool(errors)


if __name__ == '__main__':
    raise SystemExit(main())
