const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [before,after,out,fileUrl]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const audit={chromium:browser.version(),situations:[],defauts:[]};
 const context=()=>browser.newContext({viewport:{width:1440,height:1000}});
 const lab=base=>new URL('/docs/atelier-2026/p3g/lab/?mission=rle&parcours=guide',base).href;
 try{
  const old=await (await context()).newPage();
  const oldErrors=[];
  old.on('console',message=>{if(message.type()==='error')oldErrors.push(message.text());});
  await old.goto(lab(before));
  await old.waitForFunction(()=>document.querySelector('#brief').textContent.length>20);
  audit.avantHTTP={titre:await old.locator('h1').innerText(),
    mime:(await old.request.get(new URL('/docs/atelier-2026/p3g/lab/editor.js',before).href)).headers()['content-type']};
  await old.route('**/atelier.mjs',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,contentType:'application/octet-stream'});
  });
  await old.reload();
  assert.equal(await old.locator('#mission-titre').innerText(),'Missions MicroAlbert');
  assert.match(await old.locator('#work-status').innerText(),/Ouverture du stockage/);
  audit.avantMIME={messages:oldErrors,titre:await old.locator('#mission-titre').innerText()};
  await old.screenshot({path:out+'/avant-mime.png'});
  if(fileUrl){
   const file=await (await context()).newPage();
   try{await file.goto(fileUrl);audit.file=await file.locator('body').innerText();}
   catch(error){audit.file=String(error).split('\n')[0].replace(/ at file:\/\/.*$/,' (navigation file://)');}
  }
  for(const [name,routeSetup] of [
   ['editor-absent',page=>page.route('**/editor.js',r=>r.fulfill({status:404,body:''}))],
   ['module-mime',page=>page.route('**/atelier.mjs',async r=>r.fulfill({response:await r.fetch(),contentType:'text/plain'}))],
  ]){
   const page=await (await context()).newPage();
   await routeSetup(page);
   await page.goto(lab(after));
   await page.locator('#boot-message').filter({hasText:'Démarrage impossible'}).waitFor();
   assert.equal(await page.locator('#workspace').isVisible(),false);
   audit.defauts.push({name,message:await page.locator('#boot-message').innerText()});
   await page.screenshot({path:out+'/'+name+'.png'});
  }
  const blocked=await (await context()).newPage();
  await blocked.addInitScript(()=>{
   indexedDB.open=()=>{
    const request={onblocked:null,onerror:null,onsuccess:null};
    setTimeout(()=>request.onblocked?.(new Event('blocked')),0);
    return request;
   };
  });
  await blocked.goto(lab(after));
  await blocked.locator('#workspace').waitFor();
  assert.match(await blocked.locator('#work-status').innerText(),/indisponible/);
  audit.defauts.push({name:'indexeddb-blocked-injecte',message:await blocked.locator('#work-status').innerText()});

  for(const [key,expected] of [['rle','incorrect'],['references','conforme'],['sql','conforme']]){
   const page=await (await context()).newPage();
   const external=[];
   await page.route('**/*',route=>{
    if(new URL(route.request().url()).origin===new URL(after).origin)return route.continue();
    external.push(route.request().url());return route.abort();
   });
   await page.goto(new URL('/session-2026/missions/',after).href);
   await page.screenshot({path:out+'/catalogue.png'});
   await page.locator('a[href="'+key+'.html"]').click();
   await page.screenshot({path:out+'/'+key+'-mission.png'});
   assert.equal(await page.locator('ol li').count(),3);
   await page.getByRole('link',{name:'Ouvrir l’expérience'}).click();
   await page.locator('#workspace').waitFor();
   assert.match(await page.locator('#mission-exemple').innerText(),/Exemple/);
   assert.equal(await page.locator('#scientifique').isVisible(),false);
   await page.click('#predire-aide');
   await page.locator('#predire-indice').waitFor();
   const notes={rle:'Le couple est borné à 7, deux pixels risquent de disparaître.',
    references:'Modifier le registre conserve les anciens liens des assemblages.',
    sql:'Le jour 6 est exclu. Les deux emprunts du jour 8 restent.'};
   await page.fill('#hypothesis',notes[key]);
   await page.screenshot({path:out+'/'+key+'-prediction.png',fullPage:true});
   const observed=code=>page.waitForFunction(code=>document.querySelector('#feedback').dataset.category===code,code,{timeout:50000});
   await page.click('#run');
   await observed(expected);
   assert.equal(await page.locator('#editor-shell').isVisible(),true);
   await page.locator('#scientifique').scrollIntoViewIfNeeded();
   await page.screenshot({path:out+'/'+key+'-observation.png'});
   await page.click('#modify');
   if(key==='rle'){
    await page.click('#charger-rle');
    await page.locator('#editor .cm-content').filter({hasText:'couples'}).waitFor();
   }else{
    const example=key==='references'?'references-slice.py':'sql-sous-requete.py';
    const source=await fs.readFile(require('node:path').join(__dirname,'../lab/solutions',example),'utf8');
    const editor=page.locator('#editor .cm-content');
    await editor.focus();await page.keyboard.press('Control+a');await page.keyboard.insertText(source);
   }
   const strategies={rle:'Les longues suites sont découpées en compteurs bornés.',
    references:'Je remplace la tranche de longueur un sans modifier les assemblages.',
    sql:'Je filtre les codes scientifiques par une sous-requête IN.'};
   await page.fill('#strategy',strategies[key]);
   await page.click('#run');
   await observed('conforme');
   await page.locator('#make').waitFor();
   await page.screenshot({path:out+'/'+key+'-resolution.png',fullPage:true});
   await page.click('#make');
   await page.locator('#transfer-task').waitFor();
   await page.screenshot({path:out+'/'+key+'-transfert.png',fullPage:true});
   assert.deepEqual(external,[]);
   await page.locator('#work-status[data-state=confirme]').waitFor();
   audit.situations.push({key,expected,resolution:true,requêtesExternes:external});
  }
 }finally{
  await fs.writeFile(out+'/alerte.json',JSON.stringify(audit,null,2));
  await browser.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
