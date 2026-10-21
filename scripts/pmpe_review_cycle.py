#!/usr/bin/env python3
"""Check mandatory progress reporting and cumulative review milestones."""
import json
from pathlib import Path
from pmpe_corpus import has_review_date, has_review_evidence
from pmpe_pmrn_staging import signature
import hashlib

CHECKS = {'transcription','historical_key','syllabus','clinical_currency','normative_currency',
          'commentary','alternatives','ambiguity','deduplication','difficulty','rights','answer_distribution'}


def review_cycle_errors(state, root):
    errors=[]; policy=state.get('incremental_workflow',{})
    if policy.get('report_every_questions')!=100 or policy.get('review_every_percent')!=20:
        return ['Incremental policy requires reporting100 and cumulative review20%']
    goal=state['checkpoint_reporting']['approved_goal']; thresholds=[goal*i//5 for i in range(1,6)]
    if policy.get('review_thresholds')!=thresholds:
        errors.append('Review thresholds must follow20/40/60/80/100% of goal')
    count=state.get('staging_questions',0)
    staged=[]
    if count>=thresholds[0]:
        try:
            for name in state['staging_manifests']:
                manifest=json.loads((root/name).read_text())
                staged.extend(q for s in manifest['subjects'] for l in s['lessons'] for q in l['questions'])
        except (OSError,ValueError,KeyError):return errors+['Cannot resolve staged items for cumulative review']
    expected={q['source']['question_ref']:hashlib.sha256(signature(q['statement'],[{'text':o['body']} for o in q['options']]).encode()).hexdigest() for q in staged}
    for threshold in thresholds:
        if count<threshold:continue
        matches=[r for r in policy.get('completed_reviews',[]) if r.get('threshold')==threshold]
        if len(matches)!=1:
            errors.append(f'Cumulative review required at{threshold} questions before continuing');continue
        review=matches[0]
        if review.get('status') not in ('COMPLETED','COMPLETED_WITH_HOLDS') or not has_review_date(review.get('reviewed_at')) or not has_review_evidence(review.get('reviewer')):
            errors.append(f'Review{threshold}: missing completion and provenance');continue
        path=review.get('report_path','')
        if not path.startswith('docs/pmpe-qom-clinica-geral-2026/') or '..' in Path(path).parts or not (root/path).is_file():
            errors.append(f'Review{threshold}: missing cumulative report');continue
        try:report=json.loads((root/path).read_text())
        except (ValueError,OSError):errors.append(f'Review{threshold}: invalid report');continue
        records=report.get('records',[]); ids=[r.get('reference_id') for r in records]
        if len(ids)<threshold or len(set(ids))!=len(ids) or not all(isinstance(i,str) and i for i in ids):
            errors.append(f'Review{threshold}: incomplete or duplicate item coverage')
        required={q['source']['question_ref'] for q in staged[:threshold]}
        if len(required)<threshold or not required.issubset(set(ids)):
            errors.append(f'Review{threshold}: report must cover actual cumulative staged items')
        for row in records:
            if row.get('reference_id') not in expected or row.get('full_content_sha256')!=expected.get(row.get('reference_id')):
                errors.append(f'Review{threshold}: item missing or content changed since review');break
            checks=row.get('checks',{})
            if set(checks)!=CHECKS or any(v not in ('REVIEWED','HOLD','NOT_APPLICABLE') for v in checks.values()):
                errors.append(f'Review{threshold}: every criterion needs a recorded disposition');break
            if any(v=='HOLD' for v in checks.values()) and not has_review_evidence(row.get('hold_reason')):
                errors.append(f'Review{threshold}: retained item requires reason');break
        # This log records editorial inspection, not independent clinical approval.
        if report.get('grants_publication') is not False:
            errors.append(f'Review{threshold}: cycle review cannot grant publication')
    return errors
