#!/usr/bin/env python3
"""Regressions for mandatory cumulative review, using synthetic local fixtures."""
import copy,hashlib,json,tempfile,unittest
from pathlib import Path
from pmpe_review_cycle import review_cycle_errors,CHECKS
from pmpe_pmrn_staging import signature

class ReviewCycleTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name)
        self.state={'checkpoint_reporting':{'approved_goal':2200},'staging_questions':439,'staging_manifests':[],
                    'incremental_workflow':{'report_every_questions':100,'review_every_percent':20,'review_thresholds':[440,880,1320,1760,2200],'completed_reviews':[]}}
        self.path='docs/pmpe-qom-clinica-geral-2026/fixture-review.json';(self.root/self.path).parent.mkdir(parents=True)
    def tearDown(self):self.temp.cleanup()
    def fixture(self):
        qs=[{'statement':f'Fixture {i}', 'options':[{'body':'A'},{'body':'B'}], 'source':{'question_ref':f'FIXTURE-{i}'}} for i in range(440)]
        (self.root/'fixture.json').write_text(json.dumps({'subjects':[{'lessons':[{'questions':qs}]}]}))
        self.state.update(staging_questions=440,staging_manifests=['fixture.json'])
        record={'threshold':440,'status':'COMPLETED_WITH_HOLDS','reviewer':'Synthetic test reviewer','reviewed_at':'2026-10-21','report_path':self.path}
        self.state['incremental_workflow']['completed_reviews']=[record]
        rows=[{'reference_id':q['source']['question_ref'],'full_content_sha256':hashlib.sha256(signature(q['statement'],[{'text':o['body']} for o in q['options']]).encode()).hexdigest(),'checks':{k:'HOLD' for k in CHECKS},'hold_reason':'Synthetic unresolved issue; remains blocked'} for q in qs]
        self.report={'grants_publication':False,'records':rows};self.write()
    def write(self):(self.root/self.path).write_text(json.dumps(self.report))
    def test_before_first_threshold(self):self.assertEqual(review_cycle_errors(self.state,self.root),[])
    def test_threshold_requires_review(self):
        self.fixture();self.state['incremental_workflow']['completed_reviews']=[]
        self.assertTrue(any('required at440' in x for x in review_cycle_errors(self.state,self.root)))
    def test_complete_fixture_allows_recorded_holds(self):
        self.fixture();self.assertEqual(review_cycle_errors(self.state,self.root),[])
    def test_old_or_invented_ids_are_rejected(self):
        self.fixture();self.report['records'][0]['reference_id']='UNRELATED';self.write()
        self.assertTrue(review_cycle_errors(self.state,self.root))
    def test_changed_content_requires_rereview(self):
        self.fixture();self.report['records'][0]['full_content_sha256']='old';self.write()
        self.assertTrue(any('content changed' in x for x in review_cycle_errors(self.state,self.root)))
    def test_missing_criterion_and_unexplained_hold(self):
        self.fixture();self.report['records'][0]['checks'].pop('clinical_currency');self.write()
        self.assertTrue(review_cycle_errors(self.state,self.root))
        self.fixture();self.report['records'][0]['hold_reason']='PENDING';self.write()
        self.assertTrue(review_cycle_errors(self.state,self.root))
    def test_review_cannot_publish_or_skip_next_threshold(self):
        self.fixture();self.report['grants_publication']=True;self.write()
        self.assertTrue(review_cycle_errors(self.state,self.root))
        self.fixture();self.state['staging_questions']=880
        self.assertTrue(any('required at880' in x for x in review_cycle_errors(self.state,self.root)))
    def test_thresholds_follow_goal(self):
        self.state['incremental_workflow']['review_thresholds']=[500,1000,1500,2000,2200]
        self.assertTrue(review_cycle_errors(self.state,self.root))

if __name__=='__main__':unittest.main()
