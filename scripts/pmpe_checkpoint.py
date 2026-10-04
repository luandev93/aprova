#!/usr/bin/env python3
"""Validate PMPE documentation and require checkpoint updates in a Git diff."""
import argparse
import json
import re
import subprocess
from pathlib import Path
from pmpe_corpus import validate_corpus
from pmpe_coverage import coverage_errors
from pmpe_progress import progress_errors

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/pmpe-qom-clinica-geral-2026'
REQUIRED = '''README SPEC EDITAL_MATRIX EDITAL_AUDIT RETIFICATION_LOG AOCP_RESEARCH
PAST_EXAMS_CORPUS PREDICTIVE_BLUEPRINT CURRICULUM_MAP EDITORIAL_STANDARD
MEDICAL_STANDARD SOURCE_LEDGER PAST_QUESTIONS_LEDGER ORIGINAL_QUESTIONS_LEDGER
ANSWER_KEY_AUDIT ANTI_REUSE_REPORT QUALITY_GATES RED_TEAM_REPORT STATUS HANDOFF RELEASE_REPORT'''.split()
COUNTS = '''past_questions_found past_questions_verified past_questions_publishable
original_questions_drafted original_questions_validated total_validated
subjects_complete lessons_complete'''.split()

def validate(root=ROOT):
    doc = root / 'docs/pmpe-qom-clinica-geral-2026'
    errors = []
    for name in REQUIRED:
        p = doc / (name + '.md')
        if not p.is_file() or len(p.read_text().strip()) < 100:
            errors.append(f'Missing or empty documentation: {p.name}')
    try:
        state = json.loads((doc / 'status.json').read_text())
    except (OSError, ValueError) as e:
        return errors + [str(e)]
    for field in COUNTS:
        if type(state.get(field)) is not int or state[field] < 0:
            errors.append(f'Invalid count: {field}')
    if errors:
        return errors
    if state['past_questions_publishable'] > state['past_questions_verified'] or state['past_questions_verified'] > state['past_questions_found']:
        errors.append('Publishable <= verified <= found is required')
    if state['original_questions_validated'] > state['original_questions_drafted']:
        errors.append('Validated originals exceed drafted originals')
    if state['total_validated'] != state['past_questions_publishable'] + state['original_questions_validated']:
        errors.append('Total must count publishable historical + validated originals only')
    for field in ('phase', 'branch', 'base_commit', 'latest_commit', 'updated_at', 'next_action'):
        if not state.get(field):
            errors.append(f'Missing continuity field: {field}')
    corpus_errors, _ = validate_corpus(root)
    errors.extend(corpus_errors)
    errors.extend(coverage_errors(root))
    errors.extend(progress_errors(root))
    if state.get('release_status') == 'READY_FOR_PUBLICATION':
        # This is a documentary consistency check, not a release certification.
        if state['total_validated'] < 3000 or state['past_questions_publishable'] < 2000 or state['original_questions_validated'] < 1000:
            errors.append('Minimum cumulative counts not met')
        if state.get('portuguese_spec_status') != 'CONFIRMED' or state.get('retification_status') != 'RECONCILED':
            errors.append('Official specification unresolved')
        for field in ('critical','high'):
            if state.get(field) != 0:
                errors.append(f'Unknown/open {field} findings')
    # Local Markdown links only; exclude code and external URLs.
    for p in [root / 'README.md', *doc.glob('*.md'), root/'docs/STATUS.md', root/'docs/HANDOFF.md']:
        if not p.is_file():
            errors.append(f'Missing entrypoint: {p}')
            continue
        text = re.sub(r'```.*?```', '', p.read_text(), flags=re.S)
        for target in re.findall(r'\]\(([^)]+)\)', text):
            if '://' in target or target.startswith('#'):
                continue
            target = target.split('#', 1)[0]
            if target and not (p.parent / target).exists():
                errors.append(f'Broken local link: {p.name} -> {target}')
    return errors

def checkpoint_changes(paths):
    scope = ('docs/pmpe-qom-clinica-geral-2026/', 'content/pmpe-qom-', 'scripts/pmpe_', '.github/workflows/validate-pmpe-qom.yml')
    relevant = [p for p in paths if p.startswith(scope)]
    if not relevant:
        return []
    required = {'docs/pmpe-qom-clinica-geral-2026/STATUS.md', 'docs/pmpe-qom-clinica-geral-2026/HANDOFF.md', 'docs/pmpe-qom-clinica-geral-2026/status.json'}
    return [f'Significant PMPE change requires same-commit update: {p}' for p in sorted(required - set(paths))]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--base')
    parser.add_argument('--head', default='HEAD')
    args = parser.parse_args()
    errors = validate()
    if args.base:
        try:
            changed = subprocess.check_output(['git', 'diff', '--name-only', args.base, args.head], cwd=ROOT, text=True).splitlines()
        except subprocess.CalledProcessError as e:
            errors.append(f'Unable to inspect Git diff: {e}')
        else:
            errors.extend(checkpoint_changes(changed))
    if errors:
        print('\n'.join(errors))
        return 1
    print('PASS: documentation and checkpoint consistency; content/release gates remain separate.')
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
