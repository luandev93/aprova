#!/usr/bin/env node
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const args=process.argv.slice(2);
const i=args.indexOf("--baseline-dir");
if(i<0||!args[i+1]) throw new Error("use --baseline-dir <diretorio>");
const baselineDir=path.resolve(process.cwd(),args[i+1]);
const root=process.cwd();
const moduleDir=path.join(root,"content","auxiliar-administrativo-trindade-2026","module-source");
const TARGET_SLUG="auxiliar-administrativo-trindade-pe-2026";

function norm(s){return String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").replace(/[^\p{Letter}\p{Number}]+/gu," ").trim().replace(/\s+/g," ")}
function toks(s){return new Set(norm(s).split(" ").filter(x=>x.length>2))}
function jac(a,b){let k=0;const [sm,lg]=a.size<=b.size?[a,b]:[b,a];for(const x of sm)if(lg.has(x))k++;return k/(a.size+b.size-k||1)}
function parseSimpleTSV(text){
 const lines=text.trimEnd().split("\n"); const head=lines.shift().split("\t");
 return lines.filter(Boolean).map(line=>Object.fromEntries(line.split("\t").map((v,n)=>[head[n],v])));
}
const qrows=parseSimpleTSV(await readFile(path.join(baselineDir,"questions-audit.tsv"),"utf8"));
const crows=parseSimpleTSV(await readFile(path.join(baselineDir,"courses-audit.tsv"),"utf8"));
const mrows=parseSimpleTSV(await readFile(path.join(baselineDir,"modules-audit.tsv"),"utf8"));

const prod=qrows.map(r=>({id:r.question_id,course_slug:r.course_slug,statement:Buffer.from(r.statement_hex,"hex").toString("utf8")}))
  .map(x=>({...x,normalized:norm(x.statement),tokens:toks(x.statement)}));
const exactMap=new Map();
for(const p of prod){if(!exactMap.has(p.normalized))exactMap.set(p.normalized,[]);exactMap.get(p.normalized).push(p)}

const current=[];
for(const name of (await readdir(moduleDir)).filter(n=>n.endsWith(".json")).sort()){
 const d=JSON.parse(await readFile(path.join(moduleDir,name),"utf8"));
 for(const q of d.lesson.questions)current.push({id:q.id,statement:q.statement,normalized:norm(q.statement),tokens:toks(q.statement),file:name});
}
if(current.length!==1200) throw new Error(`esperadas 1200 questões; encontradas ${current.length}`);

const exact=[],lexical=[];
for(const q of current){
 const hits=exactMap.get(q.normalized);
 if(hits?.length){exact.push({current:q.id,sources:hits.map(h=>({id:h.id,course_slug:h.course_slug}))});continue}
 for(const p of prod){
   const min=Math.ceil(.55*Math.max(q.tokens.size,p.tokens.size));
   let inter=0;const [sm,lg]=q.tokens.size<=p.tokens.size?[q.tokens,p.tokens]:[p.tokens,q.tokens];
   for(const t of sm){if(lg.has(t))inter++;if(inter>=min)break}
   if(inter<min)continue;
   const score=jac(q.tokens,p.tokens);
   if(score>=.55)lexical.push({current:q.id,source:p.id,course_slug:p.course_slug,score:Number(score.toFixed(3))});
 }
}
const courseCollision=crows.some(r=>r.course_slug===TARGET_SLUG);
const modulePresent=mrows.some(r=>r.module_slug==="auxiliar-administrativo");
const status=courseCollision||exact.length?"FAIL":lexical.length?"REVIEW":"PASS";
const report={
 status,
 captured_questions:qrows.length,
 topical_questions:current.length,
 course_slug_collision:courseCollision,
 module_already_present:modulePresent,
 exact_collisions:exact.length,
 exact_sample:exact.slice(0,50),
 lexical_candidates_ge_055:lexical.length,
 lexical_sample:lexical.slice(0,100),
 note:"PASS exige slug novo, zero colisões exatas e zero candidatos lexicais >=0,55. REVIEW deve parar o release para revisão humana.",
};
console.log(JSON.stringify(report,null,2));
if(status!=="PASS") process.exitCode=2;
