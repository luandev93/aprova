#!/usr/bin/env node
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const courseDir = path.join(root, "content", "auxiliar-administrativo-trindade-2026");
const moduleDir = path.join(courseDir, "module-source");
const calibrationFiles = [
  "calibracao-lote-001-portugues.json",
  "calibracao-lote-001-informatica.json",
  "calibracao-lote-001-conhecimentos-profissionais.json",
  "calibracao-lote-001-direito-administrativo.json",
];
const LETTERS = ["A","B","C","D","E"];

function norm(s){
  return String(s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR")
    .replace(/[^\p{Letter}\p{Number}]+/gu," ").trim().replace(/\s+/g," ");
}
function exact(s){ return String(s ?? "").normalize("NFC").trim().replace(/\s+/g," "); }

const blockers=[];
const warnings=[];
const ids=new Set();
const statements=new Map();
const explanations=new Map();
let topical=0, calibration=0, sourceBasisMissing=0, lessonsWithoutSources=0, labelsInvalid=0;

function validateQuestion(q,ctx,isCalibration=false){
  const fail=(code,detail)=>blockers.push({code,id:q.id ?? null,context:ctx,detail});
  if(!q.id) fail("MISSING_ID","Questão sem id");
  else if(ids.has(q.id)) fail("DUPLICATE_ID","ID repetido");
  else ids.add(q.id);

  if(!q.statement?.trim()) fail("EMPTY_STATEMENT","Enunciado vazio");
  if(!q.explanation?.trim()) fail("EMPTY_EXPLANATION","Explicação vazia");
  if(q.review_status!=="PENDENTE") fail("INVALID_REVIEW_STATUS",String(q.review_status));
  if(!["FACIL","MEDIO","DIFICIL"].includes(q.difficulty)) fail("INVALID_DIFFICULTY",String(q.difficulty));
  if(!Array.isArray(q.source_basis)||q.source_basis.length===0){ sourceBasisMissing++; fail("MISSING_SOURCE_BASIS","source_basis vazio"); }

  if(!Array.isArray(q.options)||q.options.length!==5){
    fail("INVALID_OPTION_COUNT",String(q.options?.length));
  } else {
    const opts=[...q.options].sort((a,b)=>a.position-b.position);
    if(opts.map(o=>o.position).join(",")!=="1,2,3,4,5") fail("INVALID_POSITIONS",opts.map(o=>o.position).join(","));
    if(opts.filter(o=>o.is_correct).length!==1) fail("INVALID_ANSWER_KEY","Deve haver exatamente uma correta");
    if(new Set(opts.map(o=>exact(o.body))).size!==5) fail("DUPLICATE_OPTIONS","Alternativas repetidas");
    const labels=opts.map(o=>o.label);
    if(labels.join(",")!==LETTERS.join(",")){ labelsInvalid++; fail("INVALID_LABELS",labels.join(",")); }
  }

  if(q.id && q.statement){
    const k=exact(q.statement);
    if(statements.has(k)) fail("DUPLICATE_STATEMENT",statements.get(k));
    else statements.set(k,q.id);
  }
  if(q.id && q.explanation){
    const k=exact(q.explanation);
    if(!explanations.has(k)) explanations.set(k,[]);
    explanations.get(k).push(q.id);
  }

  const urls=Array.isArray(q.source_basis)?q.source_basis:[];
  for(const u of urls) if(!/^https?:\/\//.test(String(u))) fail("INVALID_SOURCE_URL",String(u));
  if(!isCalibration && (!Array.isArray(q.inspiration_refs)||q.inspiration_refs.length===0))
    warnings.push({code:"MISSING_INSPIRATION_REF",id:q.id,context:ctx});
}

const moduleFiles=(await readdir(moduleDir)).filter(n=>n.endsWith(".json")).sort();
if(moduleFiles.length!==59) blockers.push({code:"TOPIC_FILE_COUNT",detail:String(moduleFiles.length)});

for(const name of moduleFiles){
  const d=JSON.parse(await readFile(path.join(moduleDir,name),"utf8"));
  const key=d.curriculum?.topic_key ?? name;
  const sources=d.lesson?.primary_sources;
  if(!Array.isArray(sources)||sources.length===0){lessonsWithoutSources++; blockers.push({code:"MISSING_PRIMARY_SOURCES",context:key});}
  else for(const s of sources) if(!s?.url || !/^https?:\/\//.test(String(s.url))) blockers.push({code:"INVALID_PRIMARY_SOURCE",context:key,detail:String(s?.url)});
  for(const q of d.lesson?.questions ?? []){topical++; validateQuestion(q,key,false);}
}

for(const name of calibrationFiles){
  const d=JSON.parse(await readFile(path.join(courseDir,name),"utf8"));
  for(const q of d.questions ?? []){calibration++; validateQuestion(q,name,true);}
}

for(const [text,list] of explanations.entries()){
  if(list.length>1) blockers.push({code:"DUPLICATE_EXPLANATION",ids:list,detail:text.slice(0,180)});
}

if(topical!==1200) blockers.push({code:"TOPICAL_COUNT",detail:String(topical)});
if(calibration!==50) blockers.push({code:"CALIBRATION_COUNT",detail:String(calibration)});

const report={
  status:blockers.length?"FAIL":"PASS",
  topic_files:moduleFiles.length,
  topical_questions:topical,
  calibration_questions:calibration,
  unique_ids:ids.size,
  lessons_without_primary_sources:lessonsWithoutSources,
  questions_without_source_basis:sourceBasisMissing,
  questions_with_invalid_labels:labelsInvalid,
  blockers,
  warnings
};
console.log(JSON.stringify(report,null,2));
if(blockers.length) process.exitCode=1;
