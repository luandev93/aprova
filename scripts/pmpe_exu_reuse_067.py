#!/usr/bin/env python3
"""Cumulative editorial quarantine; historical checkpoint066 stays reproducible."""
import argparse
import copy
import json
from collections import Counter
from pmpe_exu_reuse import POOL, build as build066, digest, signature

def build():
    previous = build066()
    audit = copy.deepcopy(previous['audit-066.json'])
    payload = copy.deepcopy(previous['adaptations-066.json'])
    notes = json.loads((POOL/'triage-notes-067.json').read_text())
    edits = json.loads((POOL/'adaptation-edits-067.json').read_text())['edits']
    snapshot = json.loads((POOL/'portuguese-source-snapshot.json').read_text())
    assert set(map(int, notes['notes'])) == set(range(101,201))
    assert len(edits) == len({e['source_number'] for e in edits}) == 20
    assert not set(notes['holds']).intersection(e['source_number'] for e in edits)
    for edit in edits:
        n = edit['source_number']; item = snapshot['questions'][n-1]
        draft = copy.deepcopy(payload['questions'][0])
        draft.pop('full_content_sha256')
        draft.update(reference_id=f'PMPE-REUSE-EXU-LP-{n:03}', origin_reference_id=f'EXU-LP-{n:03}',
                     origin_question_sha256=digest(item['question']), statement=edit['statement'],
                     options=[dict(position=i+1, body=o[0], rationale=o[1], is_correct=i==edit['correct']) for i,o in enumerate(edit['options'])],
                     explanation=edit['options'][edit['correct']][1], change_reason=edit['note'],
                     review_basis=edit['basis'], source_topic=item['topic_keys'][0])
        payload['questions'].append(draft)
    positions = [2,0,4,1,3,0,3,1,4,2,1,4,2,0,3,4,2,3,0,1,1,3,0,4,2,4,1,2,3,0,3,2,4,0,1,2,0,1,4,3]
    for q, target in zip(payload['questions'], positions):
        old_hash = q.pop('full_content_sha256', None)
        if old_hash:
            q['previous_full_content_sha256'] = old_hash
            q['revision_note'] = 'Reordenadas opções com suas justificativas; removida sequência ABCDE periódica do checkpoint066.'
        q['revision_checkpoint'] = '067'
        correct = next(o for o in q['options'] if o['is_correct'])
        q['options'].remove(correct); q['options'].insert(target,correct)
        for i,o in enumerate(q['options']): o['position'] = i+1
        assert len(q['options']) == 5 and sum(o['is_correct'] for o in q['options']) == 1
        assert len({o['body'] for o in q['options']}) == 5
        assert all(o['body'].strip() and o['rationale'].strip() for o in q['options'])
        q['full_content_sha256'] = digest(q)
    adapted_ids = {q['origin_reference_id'] for q in payload['questions']}
    for n,r in enumerate(audit['records'],1):
        if n>100:
            r['first_pass_scope']='STATEMENT_MARKED_ANSWER_GENERAL_EXPLANATION'
            r['first_pass_note']=notes['notes'][str(n)]
            r['disposition']='ADAPTATION_DRAFTED_BLOCKED' if r['reference_id'] in adapted_ids else 'HOLD_SEMANTIC_DEFECT_OR_AMBIGUITY' if n in notes['holds'] else 'NUCLEUS_TRIAGED_FULL_ALTERNATIVE_REVIEW_PENDING'
        r['pedagogical_duplicate_candidates']=[g for g in notes['pedagogical_duplicates'] if r['reference_id'] in g['references']]
    dispositions=dict(Counter(r['disposition'] for r in audit['records']))
    assert dispositions == {'ADAPTATION_DRAFTED_BLOCKED':40,'HOLD_SEMANTIC_DEFECT_OR_AMBIGUITY':46,'NUCLEUS_TRIAGED_FULL_ALTERNATIVE_REVIEW_PENDING':114}
    assert len({signature(q) for q in payload['questions']}) == 40
    audit.update(checkpoint='067', reviewed_at='2026-10-22', first_pass_nucleus_count=200,
                 adaptation_drafts_count=40, adapted_option_rationales=200, semantic_holds_count=46,
                 dispositions=dispositions, pedagogical_duplicate_candidates=notes['pedagogical_duplicates'],
                 adaptation_answer_distribution=dict(Counter('ABCDE'[p] for p in positions)),
                 option_order_review='Periodic ABCDE sequence removed; balancing is not independent anti-pattern clearance')
    assert all(v==8 for v in audit['adaptation_answer_distribution'].values())
    # Compare the new drafts against staging too, not only the historical 20.
    from pmpe_exu_reuse import DOC, ROOT
    staging=set()
    for name in json.loads((DOC/'status.json').read_text())['staging_manifests']:
        m=json.loads((ROOT/name).read_text())
        staging.update(signature(q) for s in m['subjects'] for l in s['lessons'] for q in l['questions'])
    audit['adaptation_exact_matches_in_344_staged']=[q['reference_id'] for q in payload['questions'] if signature(q) in staging]
    assert not audit['adaptation_exact_matches_in_344_staged']
    return {'audit-067.json':audit,'adaptations-067.json':payload}

def main():
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
    for name,value in build().items():
        content=json.dumps(value,ensure_ascii=False,indent=2)+'\n';path=POOL/name
        if args.check:
            if not path.exists() or path.read_text()!=content: raise SystemExit(f'Stale artifact: {name}')
        else: path.write_text(content)
    print('PASS: 200 nucleus triaged;40 drafts;200 option rationales;46 holds;114 full-review pending;0 approved/staging added')
if __name__=='__main__': main()
