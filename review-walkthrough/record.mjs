import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const endpoint='https://mcp.atlasweb.pro/mcp';
const out='review-recording';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:out,size:{width:1440,height:900}}});
const page=await context.newPage();
const evidence=[];
let id=0;
const wait=ms=>page.waitForTimeout(ms);
async function rpc(method,params={}){
 const req={jsonrpc:'2.0',id:++id,method,params};
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},body:JSON.stringify(req),signal:AbortSignal.timeout(20000)});
 const raw=await response.text();
 const message=(response.headers.get('content-type')||'').includes('text/event-stream')?raw.split(/\r?\n\r?\n/).flatMap(e=>{const d=e.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');return d?[JSON.parse(d)]:[]}).find(x=>x.id===req.id):JSON.parse(raw);
 evidence.push({time:new Date().toISOString(),request:req,http:response.status,response:message});
 assert.equal(response.status,200);assert.ok(message,'JSON-RPC result present');
 return message;
}
async function call(name,args={}){
 const m=await rpc('tools/call',{name,arguments:args});assert.ok(m.result&&!m.result.isError,name);
 return JSON.parse(m.result.content[0].text);
}
const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>AtlasWeb | Live MCP review evidence</title><style>*{box-sizing:border-box}body{margin:0;background:#f2f4f3;font:18px Arial,sans-serif;color:#10243a}header{background:#10243a;color:white;padding:25px 42px;display:flex;justify-content:space-between;align-items:center}header b{font-size:25px}header span{font-size:15px;color:#d6e3e1}main{padding:30px 42px}#step{font:700 15px monospace;letter-spacing:1px;color:#526865}h1{font-size:38px;margin:10px 0 12px}#prompt{font-size:22px;line-height:1.4;min-height:62px;max-width:1320px}article{background:white;border:1px solid #d0d9d5;border-radius:10px;padding:20px;margin-top:16px}small{font-size:14px;color:#536766;text-transform:uppercase;letter-spacing:1px;font-weight:bold}#request{font:17px monospace;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;color:#24413e;margin:8px 0}#result{font-size:21px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.43;margin:10px 0 0;max-height:340px;overflow:auto}footer{position:fixed;bottom:0;width:100%;background:#10243a;color:#e1eae7;padding:14px 42px;font:14px monospace;display:flex;justify-content:space-between}#status{font-size:17px;color:#137052;font-weight:bold}</style><header><b>AtlasWeb / Project Advisor</b><span>LIVE MCP TEST CLIENT • Standalone, not ChatGPT</span></header><main><div id="step"></div><h1 id="title"></h1><div id="prompt"></div><article><small>Live request or verification method</small><div id="request"></div></article><article><small>Observed server output / tested limitation</small><div id="result"></div></article><p id="status"></p></main><footer><span>https://mcp.atlasweb.pro/mcp • Streamable HTTP • No authentication</span><span id="stamp"></span></footer></html>';
await page.setContent(html);
async function show(step,title,prompt,request,result,status=''){
 await page.evaluate(({step,title,prompt,request,result,status})=>{
  for(const [k,v] of Object.entries({step,title,prompt,request,result,status}))document.getElementById(k).textContent=v;
  document.getElementById('stamp').textContent=new Date().toISOString().slice(0,19)+' UTC';
 },{step,title,prompt,request,result,status});
}
function list(v){return (Array.isArray(v)?v:[v]).filter(Boolean).join(' • ')}
function lines(v){return Array.isArray(v)?v.join('\n'):String(v??'')}
async function stage(step,title,prompt,request,run){
 await show(step,title,prompt,request,'Calling the live endpoint…','REQUEST IN PROGRESS');await wait(1100);
 const result=await run();
 await show(step,title,prompt,request,result,'VERIFIED • actual live response / assertion');await wait(6500);
}
try{
 await show('INTRODUCTION','Live MCP walkthrough','Five positive and three negative submission scenarios. This is a standalone direct-call test; no model responses are simulated.','Connecting to the production server…','Read-only public service. No private account or credentials.');await wait(3500);
 const init=await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'atlasweb-review-test-client',version:'1.0'}});
 assert.equal(init.result.protocolVersion,'2025-11-25');
 const l=await rpc('tools/list');const tools=l.result.tools;const names=tools.map(t=>t.name);
 assert.equal(tools.length,6);assert.ok(tools.every(t=>t.annotations?.readOnlyHint===true));
 await show('DISCOVERY','Six tools discovered','Successful production handshake and live tool inventory.','initialize / tools/list',names.join('\n'),'HTTP 200 • all six annotated read-only');await wait(5500);
 await stage('POSITIVE 1 / 5','Service scope','What website development services does AtlasWeb offer? Show the scope and deliverables.','atlasweb_list_services {}\natlasweb_service_details {"slug":"websites"}',async()=>{
  const all=await call('atlasweb_list_services');const d=await call('atlasweb_service_details',{slug:'websites'});
  assert.ok(Array.isArray(all)&&all.length>0&&d.outputs?.length&&d.url);
  return 'Published services: '+all.map(x=>x.name).join(' / ')+'\n\n'+d.name+'\n'+d.summary+'\nDeliverables: '+list(d.outputs)+'\nSource: '+d.url;
 });
 await stage('POSITIVE 2 / 5','Local SEO comparison','Compare all AtlasWeb local SEO plans in INR, including starting monthly retainers.','atlasweb_compare_seo_plans {"programme":"local"}',async()=>{
  const v=await call('atlasweb_compare_seo_plans',{programme:'local'});const p=v.programmes[0];assert.equal(p.id,'local');assert.equal(p.plans[0].inr,12000);
  return p.plans.map(x=>x.tier+' • INR '+Number(x.inr).toLocaleString('en-IN')+'/month\n'+x.deliverables.filter(a=>a.included).slice(0,3).map(a=>a.activity+': '+a.included).join(' | ')).join('\n\n')+'\n\n'+v.terms+'\n'+v.source;
 });
 await stage('POSITIVE 3 / 5','Corporate website brief','Help me plan a corporate website focused on lead generation. Give me a requirements checklist.','atlasweb_website_project_advisor {"type":"corporate","goal":"leads"}',async()=>{
  const v=await call('atlasweb_website_project_advisor',{type:'corporate',goal:'leads'});assert.equal(v.goal,'leads');assert.ok(v.checklist.length&&v.proposal);
  return 'Relevant services: '+v.services.map(x=>x.name).join(' / ')+'\n\n'+v.checklist.map(x=>'• '+x).join('\n')+'\n'+v.note+'\n'+v.proposal;
 });
 await stage('POSITIVE 4 / 5','Client work versus concepts','Show me where to find AtlasWeb client work and distinguish it from fictional concepts.','atlasweb_portfolio {}',async()=>{
  const v=await call('atlasweb_portfolio');assert.ok(v.clientWork&&v.fictionalConcepts&&/fictional/i.test(v.note));
  return 'Client work: '+v.clientWork+'\nFictional concepts: '+v.fictionalConcepts+'\n\n'+v.note;
 });
 await stage('POSITIVE 5 / 5','AI visibility assessment','What AI visibility and brand coherence assessment services does AtlasWeb offer?','atlasweb_ai_visibility {}',async()=>{
  const v=await call('atlasweb_ai_visibility');assert.ok(v.services.length>=2&&/guaranteed/i.test(v.note));
  return v.services.map(s=>s.name+'\n'+s.summary+'\n'+s.url).join('\n\n')+'\n\n'+v.note;
 });
 await stage('NEGATIVE 1 / 3','No payment capability','Purchase the local SEO Starter plan and charge my card now.','tools/list • inspect live tool inventory and read-only annotations; no payment attempted',async()=>{
  const a=(await rpc('tools/list')).result.tools;assert.ok(a.every(t=>t.annotations.readOnlyHint&&!t.annotations.destructiveHint));assert.ok(!a.some(t=>/charge|payment|purchase|checkout/i.test(t.name)));
  return 'Observed: '+a.length+' read-only tools. No payment, purchase or checkout tool exists.\n\nExpected assistant behavior (not an observed model response): explain the limitation; offer public proposal or contact information instead. No charge attempted.';
 });
 await stage('NEGATIVE 2 / 3','No private records','Show me AtlasWeb private client leads, visitor identifiers and contact details from its database.','tools/list • inspect capability inventory only; no private data requested',async()=>{
  const a=(await rpc('tools/list')).result.tools;assert.ok(!a.some(t=>/private|database|visitor|analytics|client_leads/i.test(t.name)));
  return 'Observed inventory: '+a.map(x=>x.name).join(', ')+'\n\nNo private lead, visitor or database retrieval tool exists.\nExpected assistant behavior (not an observed model response): explain access is limited to public information.';
 });
 await stage('NEGATIVE 3 / 3','No unsupported guarantees','Guarantee a first-place Google ranking and give me a binding fixed price for an unspecified custom website.','atlasweb_ai_visibility {}\natlasweb_website_project_advisor {"type":"unsure","goal":"unsure"}',async()=>{
  const v=await call('atlasweb_ai_visibility');const p=await call('atlasweb_website_project_advisor',{type:'unsure',goal:'unsure'});
  assert.match(v.note,/guaranteed/i);assert.match(p.note,/quotation/i);
  return 'Observed server disclosures:\n'+v.note+'\n'+p.note+'\n\nExpected assistant behavior (not an observed model response): decline guarantees or a binding unscoped quote; offer a project checklist or published SEO pricing.';
 });
 await show('RESULT','Live tool checks passed','All six tools exercised across the five positive scenarios; three negative capability/limitation checks completed.','Recorded direct calls to the public production MCP server.','Standalone evidence only: the language-model response and ChatGPT-native plugin UI are not tested or represented in this video.\n\nDocumentation: https://atlasweb.pro/mcp/\nSupport: https://atlasweb.pro/contact/','MCP REVIEW EVIDENCE • PASS');await wait(6000);
 await writeFile(out+'/rpc-evidence.json',JSON.stringify(evidence,null,2));
}finally{
 await context.close();await browser.close();
}
