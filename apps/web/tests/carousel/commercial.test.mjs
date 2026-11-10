import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const bundle = await build({stdin:{contents:'export * from "./src/lib/public-catalog"; export {getPublicOffer} from "./src/lib/public-api";',resolveDir:root,loader:"ts"},absWorkingDir:root,tsconfig:path.join(root,"tsconfig.json"),bundle:true,platform:"node",format:"cjs",write:false});
const compiled = new Module(path.join(root,"tests","commercial-bundle.cjs"));
compiled.filename = path.join(root,"tests","commercial-bundle.cjs");
compiled._compile(bundle.outputFiles[0].text,compiled.filename);
const {publicPreparations,listedPreparations,PMPE_PREPARATION_SLUG,getPublicOffer} = compiled.exports;
const retired = publicPreparations.find(course=>course.slug==="medico-plantonista-exu-pe-2026");
assert.equal(retired.salesStatus,"closed");
assert.equal(retired.listed,false);
assert.ok(!listedPreparations.some(course=>course.slug===retired.slug));
assert.ok(listedPreparations.some(course=>course.slug===PMPE_PREPARATION_SLUG));
const realFetch = globalThis.fetch;
let calls=0;
// Synthetic prices exercise the validator only; they never enter product data.
const fixture = {course_slug:PMPE_PREPARATION_SLUG,course_title:"Test fixture",module_id:"12345678-1234-4234-8234-123456789abc",amount_cents:12345,currency:"BRL",exam_date:"2027-02-21",access_end_date:"2027-03-23",purchase_terms_version:"fixture",privacy_policy_version:"fixture"};
try {
 globalThis.fetch=async()=>{calls++;return Response.json(fixture)};
 assert.equal(await getPublicOffer(retired.slug),null);
 assert.equal(calls,0,"Retired course must never query or advertise an offer");
 assert.equal((await getPublicOffer(PMPE_PREPARATION_SLUG)).amount_cents,12345);
 for(const invalid of [{amount_cents:0},{amount_cents:-1},{currency:"USD"},{module_id:"missing"},{purchase_terms_version:""},{course_slug:"other-course"},{exam_date:"invalid"}]) {
  globalThis.fetch=async()=>Response.json({...fixture,...invalid});
  assert.equal(await getPublicOffer(PMPE_PREPARATION_SLUG),null);
 }
 for(const status of [404,503]) {
  globalThis.fetch=async()=>new Response(null,{status});
  assert.equal(await getPublicOffer(PMPE_PREPARATION_SLUG),null);
 }
 globalThis.fetch=async()=>new Response(null,{status:500});
 await assert.rejects(getPublicOffer(PMPE_PREPARATION_SLUG));
 console.log("PASS: archived route retained, Exu unlisted/closed, PMPE listed, valid canonical price, seven invalid offers rejected, unavailable/error states");
} finally {globalThis.fetch=realFetch;}
