/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node CommonJS browser acceptance script. */
/* Real Firebase + deployed homologation E2E. Never records tokens, passwords,
 * book text or image bytes. Credentials are read only from a private input file.
 * NODE_PATH may point to an external Playwright installation. */
const { firefox } = require('playwright');
const { readFileSync, writeFileSync } = require('node:fs');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const scriptHash=createHash('sha256').update(readFileSync(__filename)).digest('hex');
const cfg = JSON.parse(readFileSync(process.env.H22_E2E_PRIVATE_FILE, 'utf8'));
const WEB = 'https://aprova-h22-homolog-web-ps6u3ou3qq-uc.a.run.app';
const API = 'https://aprova-h22-homolog-api-ps6u3ou3qq-uc.a.run.app';
assert.equal(cfg.firebase.projectId, 'aprova-h22-test-20261111');
assert.equal(cfg.accounts.admin.email, 'h22-homolog-admin@example.invalid');
assert.match(cfg.accounts.student.email, /^h22-.*@example\.invalid$/);
const regression = JSON.parse(readFileSync(process.env.H22_E2E_FIXTURES_FILE, 'utf8'));
const results = [];
function pass(name) { results.push({ name, result: 'PASS' }); console.log(name + ': PASS'); }
async function main() {
 const browser = await firefox.launch({ headless: true, executablePath: process.env.H22_FIREFOX_PATH });
 const adminContext = await browser.newContext();
 const studentContext = await browser.newContext();
 const admin = await adminContext.newPage(), student = await studentContext.newPage();
 const commerceCalls=[];
 const accessStatus={unauthenticated_http:null,non_admin_http:null};
 for(const page of [admin,student]) page.on('request',request=>{const path=new URL(request.url()).pathname;if(/^\/api\/(orders|subscriptions|public\/offers)(\/|$)/.test(path)) commerceCalls.push(path);});
 let studentToken = '';
 let completed = false;
 student.on('request', request => { if(request.url().startsWith(API+'/api/')) studentToken = request.headers().authorization || studentToken; });
 async function login(page, account) {
  await page.goto(WEB+'/login');
  await page.locator('input[type=email]').fill(account.email);
  await page.locator('input[autocomplete=current-password]').fill(account.password);
  await page.getByRole('button', {name:'Entrar',exact:true}).click();
  await page.waitForURL(url => url.pathname !== '/login', {timeout:90000});
  await page.locator('#app-sidebar').waitFor();
 }
 const menu = student.getByRole('link',{name:'Harrison 22E',exact:true});
 async function refreshMenu() { await student.evaluate(()=>window.dispatchEvent(new Event('focus'))); }
 async function grant(enabled, moduleName = "Harrison 22E — Medicina") {
  const row = admin.locator('label.access-module').filter({hasText:moduleName});
  await row.getByRole('checkbox').setChecked(enabled);
  await admin.getByRole('button',{name:'Salvar permissões',exact:true}).click();
  const dialog = admin.getByRole('dialog',{name:'Salvar permissões de módulos?'});
  await dialog.getByRole('button',{name:'Salvar permissões',exact:true}).click();
  await dialog.waitFor({state:'hidden'});
  await admin.getByRole('status').filter({hasText:'Permissões salvas'}).waitFor();
 }
 async function api(path) {
  const res = await studentContext.request.get(API+path,{headers:{Authorization:studentToken}});
  return res;
 }
 async function openIndex() {
  const toggle=student.getByRole('button',{name:/Conteúdo/});
  if(await toggle.getAttribute('aria-expanded')!=='true') await toggle.click();
  await student.getByRole('textbox',{name:'Filtrar partes e capítulos'}).waitFor();
 }
 try {
  await login(student,cfg.accounts.student); await refreshMenu();
  await student.waitForTimeout(1500);
  assert.equal(await menu.count(),0);
  accessStatus.unauthenticated_http=(await studentContext.request.get(API+'/api/student/harrison-22e/catalog')).status();
  accessStatus.non_admin_http=(await api('/api/admin/access/users')).status();
  assert.equal(accessStatus.unauthenticated_http,401);assert.equal(accessStatus.non_admin_http,403);
  pass('login sintético e menu sem acesso');
  await login(admin,cfg.accounts.admin); await admin.goto(WEB+'/admin/access');
  await admin.locator('select').selectOption({label:cfg.accounts.student.email});
  await admin.locator('label.access-module').filter({hasText:'Harrison 22E — Medicina'}).waitFor();
  await grant(true); pass('admin concede pelo painel sem pagamento');
  await refreshMenu(); await menu.waitFor({timeout:30000}); await menu.click();
  await student.getByRole('progressbar',{name:'Posição de leitura',exact:true}).waitFor({timeout:90000});
  assert.equal(await menu.getAttribute('aria-current'),'page'); pass('menu autorizado e ativo abre leitura');
  const catalogRes=await api('/api/student/harrison-22e/catalog');assert.equal(catalogRes.status(),200);
  const catalog=await catalogRes.json();assert.equal(catalog.parts.length,20);
  const lessonId=catalog.parts[0].lessons[0].id;
  // Delay the second part's bookmark while choosing the third part. The
  // slower response must never reopen the older selection.
  const second=catalog.parts[1].lessons[0],third=catalog.parts[2].lessons[0];
  const slowBookmark=API+'/api/student/harrison-22e/positions/'+second.id;
  await student.route(slowBookmark,async route=>{
    await new Promise(resolve=>setTimeout(resolve,2000));await route.continue();
  });
  const slowRequest=student.waitForRequest(request=>request.url()===slowBookmark);
  await openIndex();
  await student.getByRole('button',{name:second.title,exact:true}).click();await slowRequest;
  await student.getByRole('button',{name:third.title,exact:true}).click();
  await student.locator('h2.harrison-reader-title').filter({hasText:third.title}).waitFor();
  await student.waitForTimeout(2500);
  assert.equal(await student.locator('h2.harrison-reader-title').innerText(),third.title);
  await student.unroute(slowBookmark);
  await openIndex();
  await student.getByRole('button',{name:catalog.parts[0].lessons[0].title,exact:true}).click();
  await student.locator('h2.harrison-reader-title').filter({hasText:catalog.parts[0].lessons[0].title}).waitFor();
  pass('troca rápida de partes ignora resposta antiga de posição');
  // Source search navigates to an existing figure without exposing book content
  // in logs. Choose the first source image from a bounded API page scan.
  let imagePath, imagePage;
  for(let page=0;page<12&&!imagePath;page++) {
   const response=await api('/api/student/harrison-22e/lessons/'+lessonId+'?page='+page);
   assert.equal(response.status(),200);
   const reading=await response.json();
   const match=reading.content_markdown.match(/!\[[^\]]*\]\(imagens_parte_(\d{2})\/(fig_[\w-]+_p\d+(?:_\d+)?\.png)\)/);
   if(match){imagePath='/api/student/harrison-22e/assets/'+match[1]+'/'+match[2];imagePage=page;}
  }
  assert.ok(imagePath,'figure available in first twelve blocks');
  // Follow the real reader controls to the same block.
  for(let page=0;page<imagePage;page++) {
   await student.getByRole('button',{name:'Próximo',exact:true}).click();
   await student.getByText('Trecho '+(page+2)+' de ',{exact:false}).waitFor();
  }
  await student.locator('figure img').first().waitFor({timeout:60000});
  await student.waitForFunction(()=>{const img=document.querySelector('figure img');return img?.complete&&img.naturalWidth>0;});
  pass('catálogo 20 partes, navegação e figura privada no navegador');
  // Persist a genuinely nonzero bookmark even when the first figure happens
  // to be in block zero. A default page=0 must not masquerade as persistence.
  const readingProgress=student.getByRole('progressbar',{name:'Posição de leitura',exact:true});
  const currentBlock=Number(await readingProgress.getAttribute('aria-valuenow'));
  await student.getByRole('button',{name:'Próximo',exact:true}).click();
  await student.waitForFunction(expected=>document.querySelector('[aria-label="Posição de leitura"]')?.getAttribute('aria-valuenow')===String(expected),currentBlock+1);
  await student.getByText('Posição salva',{exact:true}).waitFor();
  const savePath=API+'/api/student/harrison-22e/positions/'+lessonId;
  let delayedWrite=false;
  await student.route(savePath,async route=>{
    if(route.request().method()==='PUT'&&!delayedWrite){delayedWrite=true;await new Promise(resolve=>setTimeout(resolve,2000));}
    await route.continue();
  });
  const raceBlock=Number(await readingProgress.getAttribute('aria-valuenow'));
  for(let advance=1;advance<=2;advance++){
    await student.getByRole('button',{name:'Próximo',exact:true}).click();
    await student.waitForFunction(expected=>document.querySelector('[aria-label="Posição de leitura"]')?.getAttribute('aria-valuenow')===String(expected),raceBlock+advance);
  }
  await student.getByText('Posição salva',{exact:true}).waitFor();
  await student.unroute(savePath);
  assert.equal((await (await api('/api/student/harrison-22e/positions/'+lessonId)).json()).page,raceBlock+1);
  pass('gravações consecutivas preservam a posição mais recente');
  await student.getByRole('button',{name:'Marcar como concluída',exact:true}).click();
  await student.getByRole('button',{name:'Desfazer conclusão',exact:true}).waitFor();
  const before=await (await api('/api/student/harrison-22e/positions/'+lessonId)).json();
  assert.ok(before.page>0,'nonzero saved position required');
  await student.getByRole('button',{name:'Abrir ou recolher menu de navegação'}).click();
  await student.locator('#app-sidebar.collapsed').waitFor();assert.ok(await menu.isVisible());
  await menu.focus();await student.keyboard.press('Enter');
  await student.setViewportSize({width:390,height:844});
  await student.getByRole('button',{name:'Abrir ou recolher menu de navegação'}).click();
  await student.locator('#app-sidebar.mobile-open').waitFor();assert.ok(await menu.isVisible());
  await student.keyboard.press('Escape');
  await student.locator('#app-sidebar.mobile-open').waitFor({state:'hidden'});
  await student.getByRole('button',{name:'Abrir ou recolher menu de navegação'}).click();
  await menu.click();
  await student.locator('#app-sidebar.mobile-open').waitFor({state:'hidden'});
  pass('menu expandido, recolhido e celular');
  await grant(false); await refreshMenu(); await menu.waitFor({state:'detached',timeout:30000});
  for(const path of ['/api/student/harrison-22e/catalog','/api/student/harrison-22e/lessons/'+lessonId,imagePath,'/api/student/harrison-22e/positions/'+lessonId]) assert.equal((await api(path)).status(),404);
  await student.goto(WEB+'/harrison-22e');
  await student.getByRole('alert').filter({hasText:'não liberado'}).waitFor();
  pass('revogação oculta item e recusa URL direta, posição e imagem');
  await grant(true);await student.reload();
  await student.getByRole('button',{name:'Desfazer conclusão',exact:true}).waitFor({timeout:90000});
  const after=await (await api('/api/student/harrison-22e/positions/'+lessonId)).json();
  assert.equal(after.page,before.page);pass('nova liberação preserva posição e conclusão');
  const h20=regression.fixtures.find(f=>f.special_harrison20);
  const other=regression.fixtures.find(f=>!f.special_harrison20);
  for(const fixture of regression.fixtures) assert.equal((await api('/api/courses/'+fixture.course_id)).status(),200);
  await student.goto(WEB+'/courses/'+h20.course_id);
  await student.getByRole('heading',{name:"Harrison's 20th — homologação",exact:true}).waitFor();
  await student.locator('.harrison-sections').waitFor();
  await student.goto(WEB+'/courses/'+other.course_id);
  await student.getByRole('heading',{name:'Curso de regressão sintético',exact:true}).waitFor();
  assert.equal(await student.locator('.harrison-sections').count(),0);
  await grant(false,"Harrison's 20th — homologação");
  assert.equal((await api('/api/courses/'+h20.course_id)).status(),404);
  assert.equal((await api('/api/courses/'+other.course_id)).status(),200);
  assert.equal((await api('/api/student/harrison-22e/catalog')).status(),200);
  await grant(true,"Harrison's 20th — homologação");
  assert.equal((await api('/api/courses/'+h20.course_id)).status(),200);
  assert.equal(commerceCalls.length,0,'educational flow must not call commerce');
  pass('Harrison 20th amostrado e outro curso: navegação e permissões isoladas');
  await student.goto(WEB+'/harrison-22e');
  await student.getByRole('progressbar',{name:'Posição de leitura',exact:true}).waitFor();
  // Save only a sidebar crop: no source chapter text or licensed figure.
  await student.setViewportSize({width:1280,height:900});
  if (await student.locator('#app-sidebar').evaluate(el=>el.classList.contains('collapsed'))) await student.getByRole('button',{name:'Abrir ou recolher menu de navegação'}).click();
  await student.locator('#app-sidebar:not(.collapsed)').waitFor();
  await student.locator('#app-sidebar').screenshot({mask:[student.locator('.sidebar-user-copy')],path:process.env.H22_E2E_SIDEBAR_FILE || '/tmp/h22-sidebar.png'});
  // A stalled entitlement request must not leave an old permission visible.
  await student.waitForTimeout(50);
  const modulePath=API+'/api/student/modules';
  await student.route(modulePath,async route=>{
    await new Promise(resolve=>setTimeout(resolve,14000));
    await route.abort().catch(()=>undefined);
  });
  const blocked=student.waitForRequest(request=>request.url()===modulePath);
  await refreshMenu();await blocked;
  await menu.waitFor({state:'detached',timeout:11500});
  await student.unroute(modulePath);
  await refreshMenu();await menu.waitFor({timeout:30000});
  pass('consulta de permissão travada oculta item e recuperação restaura acesso');
  // Verify the three source-pinned display windows using real private assets.
  const corrected = [
   {part:2,file:'fig_65-2_p481.png',label:'FIGURA 65-2',box:'45 599 599 402'},
   {part:2,file:'fig_65-26_p485.png',label:'FIGURA 65-26',box:'45 596 599 394'},
   {part:5,file:'fig_198-3_p1549.png',label:'FIGURA 198-3',box:'766 2 411 568'},
  ];
  async function findFigure(test) {
   const lesson=catalog.parts[test.part-1].lessons[0];
   await openIndex();
   await student.getByRole('button',{name:lesson.title,exact:true}).click();
   await student.locator('h2.harrison-reader-title').filter({hasText:lesson.title}).waitFor();
   await student.getByRole('textbox',{name:'Pesquisar na leitura'}).fill(test.file);
   await student.getByRole('button',{name:'Buscar',exact:true}).click();
  }
  for(const test of corrected) {
   await findFigure(test);
   const svg=student.getByRole('img',{name:test.label,exact:true});
   await svg.waitFor({timeout:60000});
   assert.equal(await svg.getAttribute('viewBox'),test.box);
   assert.equal(await svg.locator('image').count(),1);
   assert.match(await svg.locator('image').getAttribute('href'),/^blob:/);
   assert.equal(await svg.evaluate(el=>getComputedStyle(el).overflow),'hidden');
   for(const width of [1280,390]) {
    await student.setViewportSize({width,height:900});
    const bounds=await svg.boundingBox();assert.ok(bounds.width>0&&bounds.width<=width);
   }
  }
  pass('três figuras originais privadas: SHA validado e janela correta em desktop e celular');
  const changed=corrected[0];
  const assetURL=API+'/api/student/harrison-22e/assets/02/'+changed.file;
  await student.route(assetURL,route=>route.fulfill({status:200,contentType:'image/png',body:Buffer.from('synthetic changed source')}));
  await student.reload();
  await student.getByRole('progressbar',{name:'Posição de leitura',exact:true}).waitFor();
  await findFigure(changed);
  await student.locator('figure').filter({hasText:changed.label}).getByRole('status').filter({hasText:'arquivo indisponível'}).waitFor({timeout:60000});
  assert.equal(await student.getByRole('img',{name:changed.label,exact:true}).count(),0);
  await student.unroute(assetURL);
  pass('fonte divergente: hash rejeitado, sem exibir composição ou aplicar janela antiga');
  // Mobile: the index must start closed, open on demand, and land the chosen
  // chapter at the corresponding source block before closing the panel.
  await student.setViewportSize({width:390,height:844});
  await student.goto(WEB+'/harrison-22e');
  await student.getByRole('progressbar',{name:'Posição de leitura',exact:true}).waitFor();
  const indexToggle=student.getByRole('button',{name:/Conteúdo/});
  assert.equal(await indexToggle.getAttribute('aria-expanded'),'false');
  assert.equal(await student.getByRole('textbox',{name:'Filtrar partes e capítulos'}).count(),0);
  await indexToggle.click();
  await student.getByRole('textbox',{name:'Filtrar partes e capítulos'}).waitFor();
  await student.locator('.harrison-chapter-summary').first().click();
  await student.getByRole('button',{name:/^Ir para o capítulo 1:/}).first().click();
  await student.locator('.harrison-active-chapter').filter({hasText:'Capítulo 1'}).waitFor();
  await student.waitForFunction(()=>{
    const target=document.querySelector('[data-harrison-anchor]');
    if(!target) return false;
    const bounds=target.getBoundingClientRect();
    return bounds.top>=-4 && bounds.top<window.innerHeight;
  },null,{timeout:30000});
  assert.equal(await indexToggle.getAttribute('aria-expanded'),'false');
  pass('celular: índice nasce recolhido, abre, fecha e ancora o capítulo');
  assert.equal(commerceCalls.length,0);
  completed=true;
 } finally {
  writeFileSync(process.env.H22_E2E_REPORT || '/tmp/h22-browser-report.json', JSON.stringify({result:completed&&results.length===14?'PASS':'INCOMPLETE',checks:results,commerce_calls:commerceCalls.length,...accessStatus,script_sha256:scriptHash,browser:'Firefox '+browser.version(),viewports:[{width:1280,height:900},{width:390,height:844}],web:WEB,firebase_test_project:cfg.firebase.projectId,production_accessed:false,credentials_reported:false,licensed_content_published:false},null,2));
  await browser.close();
 }
}
main().catch(error=>{
 let message=String(error.message).replace(/authorization:[^\n]*/gi,'authorization: [redacted]').replace(/Bearer\s+[\w.~-]+/gi,'Bearer [redacted]');
 for(const account of Object.values(cfg.accounts)) message=message.split(account.password).join('[redacted]');
 for(const value of [cfg.dsn,cfg.firebase.apiKey]) if(value) message=message.split(value).join('[redacted]');
 console.error(error.name+': '+message);process.exitCode=1;
});
