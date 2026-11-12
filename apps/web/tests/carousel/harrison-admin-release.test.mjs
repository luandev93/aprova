import assert from "node:assert/strict";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const requireWeb = createRequire(path.join(webRoot, "package.json"));
const { createElement, act } = requireWeb("react");
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
for (const name of ["window", "document", "HTMLElement", "HTMLInputElement", "HTMLSelectElement", "HTMLTextAreaElement", "HTMLFormElement", "Event", "MouseEvent"]) globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = requireWeb("react-dom/client");
const createdBlobs = [], revokedBlobs = [];
URL.createObjectURL = () => { const url = `blob:isolated-harrison-${createdBlobs.length + 1}`; createdBlobs.push(url); return url; };
URL.revokeObjectURL = url => revokedBlobs.push(url);

const mocks = {
  "next/link": 'export default function Link({children}) {return children;}',
  "next/navigation": 'export function useRouter(){return {push(){},replace(){}}}',
  "@/components/auth-provider": 'const user={uid:"test-student"};export function useAuth(){return {user,loading:false}}',
  "@/components/app-shell": 'export function AppShell({children}){return children}',
  "@/components/loading-screen": 'export function LoadingScreen(){return null}',
  "@/components/lesson-markdown": 'export function LessonMarkdown(){return null}',
  "@/components/confirm-dialog": 'export function ConfirmDialog(){return null}',
  "@/lib/api": 'export function apiFetch(path,init){return globalThis.__harrisonReleaseApi(path,init)}',
};
const bundle = await build({
  stdin: {contents:'export {default as AdminCourse} from "./src/app/admin/courses/[courseId]/page";export {default as StudyCourse} from "./src/app/courses/[courseId]/page";export {HarrisonQuestionFigures} from "./src/components/harrison-question-figures";',resolveDir:webRoot,loader:"tsx"},
  absWorkingDir:webRoot,tsconfig:path.join(webRoot,"tsconfig.json"),bundle:true,platform:"node",format:"cjs",packages:"external",write:false,
  plugins:[{name:"isolated-harrison-api",setup(b){
    b.onResolve({filter:/^(next\/(link|navigation)|@\/components\/(auth-provider|app-shell|loading-screen|lesson-markdown|confirm-dialog)|@\/lib\/api)$/},({path})=>({path,namespace:"mock"}));
    b.onLoad({filter:/.*/,namespace:"mock"},({path})=>({contents:mocks[path],loader:"js",resolveDir:webRoot}));
  }}],
});
const compiled = new Module(path.join(webRoot,"tests","harrison-admin-release-bundle.cjs"));
compiled.filename = path.join(webRoot,"tests","harrison-admin-release-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const {AdminCourse,StudyCourse,HarrisonQuestionFigures} = compiled.exports;

const courseId="pmpe-course", moduleId="pmpe-module", questionId="harrison-question";
let published=false, linkedModule=null, granted=false, figureStatus=200;
const writes=[], figureRequests=[];
const adminCourse=()=>({id:courseId,title:"Harrison's 20th",slug:"pmpe-qom-clinica-geral-2026",description:"Material de teste",is_published:published});
const studyCourse={id:courseId,title:"Harrison's 20th",slug:"pmpe-qom-clinica-geral-2026",description:"Material de teste",official_topics:0,subjects:[{id:"section-1",title:"Harrison's 20th",position:1,lessons:[{id:"lesson-1",title:"Aula de teste",position:1,content_markdown:"",completed:false,questions:[{id:questionId,statement:"Questão sintética para testar a interface",source:{type:"MATERIAL_REFERENCIA_ADAPTADO",board:null,organization:null,year:2021,ref:"HARRISON20E:I-43"},editorial_status:"ADMIN_RELEASED",review_status:"PENDENTE",answer:null,options:[1,2,3,4,5].map(position=>({id:`option-${position}`,position,body:`Alternativa ${position}`}))}]}]}]};
globalThis.__harrisonReleaseApi=async(url,init)=>{
  const method=init?.method??"GET";
  if(url===`/api/admin/courses/${courseId}`){
    if(method==="PUT"){
      const body=JSON.parse(init.body);
      // Mirror courses_published_requires_module, rather than masking the
      // ordering failure of publishing a newly-created unbound course.
      if(body.is_published&&!linkedModule)return Response.json({error:"update course"},{status:400});
      writes.push({url,body});published=body.is_published;
    }
    return Response.json(adminCourse());
  }
  if(url===`/api/admin/courses/${courseId}/subjects`)return Response.json([]);
  if(url==="/api/admin/access/modules")return Response.json([{id:moduleId,name:"PMPE Médico",slug:"pmpe-qom-clinica-geral-2026",is_active:true,enabled:true,courses:[]}]);
  if(url===`/api/admin/access/courses/${courseId}/module`){
    if(method==="PUT"){const body=JSON.parse(init.body);writes.push({url,body});linkedModule=body.module_id;}
    return Response.json({module_id:linkedModule,module_name:linkedModule?"PMPE Médico":null});
  }
  if(url===`/api/courses/${courseId}`)return published&&granted&&linkedModule===moduleId?Response.json(studyCourse):Response.json({error:"course not found"},{status:404});
  if(url.startsWith(`/api/courses/${courseId}/questions/${questionId}/figures/`)){
    figureRequests.push(url);
    if(figureStatus!==200)return Response.json({error:"not available"},{status:figureStatus});
    if(url.endsWith("/"))return Response.json({figures:[{id:"I-43",source_id:"I-43",alt_text:"Figura sintética exclusiva do teste"}]});
    // Synthetic signature tests blob delivery only, never a distributed medical asset.
    return new Response(new Uint8Array([137,80,78,71,13,10,26,10]),{headers:{"Content-Type":"image/png"}});
  }
  throw new Error(`Unexpected ${method} ${url}`);
};

let root,container;
async function mount(Component,props){
  if(root)await act(async()=>root.unmount());
  container=document.createElement("div");document.body.replaceChildren(container);root=createRoot(container);
  await act(async()=>{root.render(createElement(Component,props));await new Promise(r=>setTimeout(r,0));});
}
async function click(node){assert.ok(node);await act(async()=>node.click());}
const button=text=>[...container.querySelectorAll("button")].find(b=>b.textContent.trim()===text);
await mount(AdminCourse,{params:Promise.resolve({courseId})});
assert.ok(button("Salvar"));
await click(button("Salvar"));
assert.equal(writes.length,0,"Missing module must not issue a publication request");
await act(async()=>{const select=container.querySelector("select");select.value=moduleId;select.dispatchEvent(new Event("change",{bubbles:true}));});
await click(container.querySelector('input[type="checkbox"]'));
await click(button("Salvar"));
assert.deepEqual(writes.map(w=>w.body),[{module_id:moduleId},{title:"Harrison's 20th",slug:"pmpe-qom-clinica-geral-2026",description:"Material de teste",is_published:true}]);
console.log("PASS ordinary admin module selection and publication, without editorial fields or gate");

await mount(StudyCourse,{params:Promise.resolve({courseId})});
assert.ok(!container.textContent.includes("Questão sintética"));assert.equal(figureRequests.length,0);
granted=true;published=false;
await mount(StudyCourse,{params:Promise.resolve({courseId})});
assert.ok(!container.textContent.includes("Questão sintética"));assert.equal(figureRequests.length,0);
console.log("PASS API denial for absent enrollment or unpublished course does not render private content");

published=true;
await mount(StudyCourse,{params:Promise.resolve({courseId})});
assert.ok(container.textContent.includes("Questão sintética"));
assert.ok(container.textContent.includes("Material de referência adaptado"));
assert.ok(!container.textContent.includes("Questão inédita APROVA"));
assert.equal(container.querySelectorAll('input[type="radio"]').length,5);
assert.equal(container.querySelector("figure img")?.getAttribute("alt"),"Figura sintética exclusiva do teste");
assert.match(container.querySelector("figure img")?.getAttribute("src"),/^blob:isolated-harrison-/);
assert.equal(figureRequests.length,2,"Authorized figure list and bytes are fetched from the private course route");
console.log("PASS published and granted course renders ADMIN_RELEASED/PENDENTE question plus authorized PNG blob");

await mount(HarrisonQuestionFigures,{courseId,questionId});
assert.ok(revokedBlobs.includes(createdBlobs[0]),"Closed lesson must release its object URL");
figureStatus=403;
await mount(HarrisonQuestionFigures,{courseId,questionId});
assert.equal(container.querySelectorAll("img").length,0);
assert.ok(container.textContent.includes("Figura indisponível no momento."));
figureStatus=404;
await mount(HarrisonQuestionFigures,{courseId,questionId});
assert.equal(container.querySelectorAll("img").length,0);
assert.equal(container.textContent,"");
console.log("PASS denied or absent figure has no invented image, and blob URLs are released");
await act(async()=>root.unmount());dom.window.close();
console.log("4 Harrison frontend release scenarios passed; synthetic API only, no production service or real medical image used.");
