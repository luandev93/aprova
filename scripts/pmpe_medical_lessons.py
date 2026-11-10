#!/usr/bin/env python3
"""Compile focused clinical lessons and a traceable existing-question workbook."""
import argparse,hashlib,json,re
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DOC=ROOT/'docs/pmpe-qom-clinica-geral-2026'
OUT=ROOT/'content/pmpe-qom-clinica-geral-2026/lessons/medical-068'
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def build():
 state=json.loads((DOC/'status.json').read_text());questions={}
 for name in state['staging_manifests']:
  m=json.loads((ROOT/name).read_text())
  for si,s in enumerate(m['subjects']):
   for li,l in enumerate(s['lessons']):
    for qi,q in enumerate(l['questions']):
     if not any(k.startswith('CE-') for k in q['topic_keys']):continue
     ref=q['source']['question_ref'];assert ref not in questions
     questions[ref]={'question':q,'path':name,'locator':f'subjects[{si}].lessons[{li}].questions[{qi}]'}
 assert len(questions)==160
 reviews=json.loads((DOC/'medical-068/question-followup.json').read_text())['reviews']
 assert len(reviews)==len({r['reference_id'] for r in reviews})==21
 for r in reviews:
  original=questions[r['reference_id']]
  assert r['question_sha256']==digest(original['question']),r['reference_id']
  assert original['path']==r['manifest_path'] and original['locator']==r['locator']
  assert r['historical_answer']==original['question']['source']['definitive_answer']
  assert not r['approved'] and not r['original_modified']
 catalog=json.loads((OUT/'catalog.json').read_text());lessons=[];used=set()
 source_ids={s['source_id'] for s in json.loads((DOC/'medical-068/sources.json').read_text())['sources']}
 official={t['topic_id'] for t in json.loads((DOC/'edital-topics.json').read_text())['topics'] if t['topic_id'].startswith('CE-')}
 for entry in catalog['lessons']:
  lesson=dict(entry);body=(ROOT/entry['markdown_path']).read_text()
  assert set(entry['topic_ids'])<=official
  assert set(entry['source_ids'])<=source_ids
  assert set(entry['question_refs'])<=questions.keys()
  assert all(ref in body for ref in entry['question_refs'])
  assert not entry['publication_allowed']
  assert len(body.split())>200
  used.update(entry['question_refs']);lesson['body_markdown']=body;lesson['content_sha256']=digest(lesson);lessons.append(lesson)
 assert len(lessons)==len({l['lesson_id'] for l in lessons})==10
 assert used=={r['reference_id'] for r in reviews}
 workbook=[];text=['# Caderno dirigido — Clínica Geral068\n\n21 questões existentes, sem acréscimo ao total. Gabaritos históricos; revisão clínica completa pendente.\n']
 for r in reviews:
  q=questions[r['reference_id']]['question'];workbook.append({'reference_id':r['reference_id'],'original_question':q,'targeted_followup':r})
  text.append('\n## '+r['reference_id']+'\n\n'+q['statement']+'\n\n')
  for i,o in enumerate(q['options']):text.append('**'+'ABCDE'[i]+')** '+o['body']+'\n\n')
  text.append('<details>\n<summary>Gabarito histórico e discussão editorial</summary>\n\n'+q['explanation']+'\n\n**Acompanhamento068:** '+r['teaching_addendum']+'\n\n</details>\n')
 audit={'checkpoint':'068','scope':'MEDICAL_ONLY','focused_lessons_written':10,'existing_questions_in_workbook':21,'new_question_count':0,'medical_staging_questions':160,'approved_medical_questions':0,'medical_goal':1000,'remaining_to_prepare':840,'remaining_to_approve':1000,'new_lesson_words':sum(len(l['body_markdown'].split()) for l in lessons),'medical_independent_review':'NOT_RUN','all_question_origin_hashes_match':True,'publication_allowed':False,'review_dispositions':dict(Counter(r['disposition'] for r in reviews)),'lessons':[{'lesson_id':l['lesson_id'],'title':l['title'],'question_count':len(l['question_refs']),'content_sha256':l['content_sha256']} for l in lessons]}
 return {OUT/'lessons.json':{'schema':'EDITORIAL_LESSONS_V1_NOT_IMPORT_MANIFEST','checkpoint':'068','lessons':lessons},OUT/'practice.json':{'format':'EDITORIAL_PRACTICE_EXISTING_ITEMS_NOT_IMPORT_MANIFEST','questions':workbook},DOC/'medical-068/delivery-audit.json':audit,DOC/'medical-068/PRACTICE.md':''.join(text)}
def main():
 p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');a=p.parse_args()
 for path,obj in build().items():
  content=obj if isinstance(obj,str) else json.dumps(obj,ensure_ascii=False,indent=2)+'\n'
  if a.check:
   assert path.exists() and path.read_text()==content,f'Stale: {path}'
  else:path.write_text(content)
 print('PASS:10 focused clinical lessons;21 existing questions with targeted follow-up;160 medical staging items;0 new questions or approvals')
if __name__=='__main__':main()
