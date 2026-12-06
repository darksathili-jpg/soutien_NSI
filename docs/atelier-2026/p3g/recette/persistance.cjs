const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
 const proof={chromium:browser.version(),etapes:[],externes:[],erreurs:[]};
 const access=ctx=>ctx.route('**/*',route=>{
  if(new URL(route.request().url()).origin===new URL(url).origin)return route.continue();
  proof.externes.push(route.request().url());return route.abort();
 });
 await access(context);
 const inspect=page=>page.on('pageerror',err=>proof.erreurs.push(String(err)));
 const saved=page=>page.locator('#work-status[data-state=confirme]').waitFor();
 const ready=page=>page.waitForFunction(()=>!document.querySelector('#run').disabled);
 const tools=page=>page.locator('.travail-local details');
 const openTools=async page=>{
  if(!await tools(page).evaluate(detail=>detail.open))await tools(page).locator('summary').click();
 };
 const exportWork=async page=>{
  await openTools(page);
  const [delivery]=await Promise.all([page.waitForEvent('download'),page.click('#work-export')]);
  return fs.readFile(await delivery.path());
 };
 const importWork=async(page,buffer)=>{
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#work-import').setInputFiles({name:'profil.json',mimeType:'application/json',buffer});
 };
 const edit=async(page,text)=>{
  const editor=page.locator('#editor .cm-content');
  await editor.focus();await page.keyboard.press('Control+a');await page.keyboard.insertText(text);
 };
 const run=async(page,expected)=>{
  await page.click('#run');
  await page.waitForFunction(expected=>document.querySelector('#feedback').dataset.category===expected,expected,{timeout:50000});
 };
 try{
  // Charge une véritable base P2-H préexistante à la version physique 1.
  const legacy=await context.newPage();
  await legacy.goto(new URL('../../../../session-2026/',url).href);
  await legacy.evaluate(async()=>{
   const request=indexedDB.open('atelier-nsi:2026:projets',1);
   request.onupgradeneeded=()=>{
    request.result.createObjectStore('projects',{keyPath:'id'}).createIndex('title','title');
    request.result.createObjectStore('drafts',{keyPath:['id','path']}).createIndex('project','id');
    request.result.createObjectStore('preferences');
   };
   const db=await new Promise((ok,fail)=>{request.onsuccess=()=>ok(request.result);request.onerror=()=>fail(request.error);});
   await new Promise((ok,fail)=>{
    const tx=db.transaction(['projects','drafts','preferences'],'readwrite');
    tx.objectStore('projects').put({id:'ancien',title:'Projet P2-H'});
    tx.objectStore('drafts').put({id:'ancien',path:'exercice.py',text:'print(2026)'});
    tx.objectStore('preferences').put('ancien','selected');
    tx.oncomplete=ok; tx.onabort=fail;
   });
   db.close();
  });
  const entry=legacy.getByRole('link',{name:'Le mystère des pixels disparus'});
  await entry.click();await ready(legacy);inspect(legacy);
  assert.match(await legacy.locator('#mission-titre').innerText(),/pixels disparus/);
  const old=await legacy.evaluate(async()=>{
   const {openStorage}=await import('../../../../session-2026/projets/stockage.mjs');
   const st=await openStorage();
   const selected=await st.selected(), data=await st.load(selected);
   st.close();return {selected,code:data.drafts.get('exercice.py')};
  });
  assert.deepEqual(old,{selected:'ancien',code:'print(2026)'});
  proof.etapes.push('Navigation portail et reprise non destructive d’une base IndexedDB P2-H réelle');

  const prediction='Je prévois de perdre deux pixels.';
  await legacy.fill('#hypothesis',prediction);
  await run(legacy,'incorrect');
  await legacy.locator('#timeline input').fill('Observer la première suite.');
  await legacy.click('#modify');
  const draft='while True: pass\n# brouillon conservé';
  await edit(legacy,draft);
  // Le changement de thème ne remplace ni le code ni son événement d’enregistrement.
  await legacy.selectOption('#theme','projecteur');
  await saved(legacy);
  assert.match(await legacy.locator('#editor .cm-content').innerText(),/brouillon conservé/);
  const retained=await exportWork(legacy);
  const value=JSON.parse(retained);
  assert.equal(value.brouillons.rle.code,draft);
  const annotation=value.carnet.entrees.find(item=>item.type==='annotation');
  const observation=value.carnet.entrees.find(item=>item.type==='observation'&&item.contexte.essai===annotation.contexte.essai&&item.contexte.cas===null);
  assert(JSON.parse(observation.texte).programme.includes('def'));
  assert.notEqual(JSON.parse(observation.texte).programme,draft);
  assert.equal(annotation.instantane.etat.source,'python');
  assert.deepEqual(annotation.instantane.contexte,annotation.contexte);

  const reopen=await context.newPage();inspect(reopen);
  await legacy.close();
  await reopen.goto(url+'?profil=A');
  await saved(reopen);await ready(reopen);
  assert.equal(await reopen.locator('#theme').inputValue(),'projecteur');
  assert.match(await reopen.locator('#editor .cm-content').innerText(),/brouillon conservé/);
  assert.equal(await reopen.locator('#timeline').isVisible(),false);
  assert.match(await reopen.locator('#paco-history').textContent(),/Instantané annoté/);
  proof.etapes.push('Fermeture et réouverture durables, programme et thème, instantané historique isolé');

  await reopen.click('#run');
  await reopen.locator('#status').filter({hasText:'Programme en cours'}).waitFor();
  await reopen.click('#stop');
  await saved(reopen);
  assert.equal(await reopen.locator('#feedback').getAttribute('data-category'),'arret');
  await reopen.click('#run');
  await reopen.locator('#status').filter({hasText:'Programme en cours'}).waitFor();
  await reopen.selectOption('#lab','references');
  await ready(reopen);
  for(let i=0;i<30&&reopen.workers().length;i++)await new Promise(resolve=>setTimeout(resolve,100));
  assert.equal(reopen.workers().length,0);
  assert.equal(await reopen.locator('#timeline').isVisible(),false);
  await saved(reopen);
  await reopen.selectOption('#lab','rle');
  await ready(reopen);await saved(reopen);
  await reopen.fill('#recipe','300:1, 1:2');
  await run(reopen,'precondition');
  await reopen.fill('#recipe','9:4, 3:1, 2:5');
  await saved(reopen);
  proof.etapes.push('Boucle infinie interrompue, changement de mission sans trace obsolète, limite de données');

  const second=await context.newPage();inspect(second);
  await second.goto(url+'?profil=A');await saved(second);await ready(second);
  await edit(reopen,'# modification du premier onglet');
  await saved(reopen);
  await edit(second,'# modification concurrente');
  await second.locator('#work-status[data-state=erreur]').filter({hasText:'autre onglet'}).waitFor();
  assert.match(await second.locator('#editor .cm-content').innerText(),/modification concurrente/);
  assert.equal(JSON.parse(await exportWork(second)).brouillons.rle.code,'# modification concurrente');
  assert.equal(JSON.parse(await exportWork(reopen)).brouillons.rle.code,'# modification du premier onglet');
  assert.equal(await second.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))),true);
  proof.etapes.push('Deux onglets, rejet CAS, brouillon du second exportable, garde de fermeture');

  const freshContext=await browser.newContext({serviceWorkers:'block',acceptDownloads:true});
  await access(freshContext);
  const fresh=await freshContext.newPage();inspect(fresh);
  await fresh.goto(url);await ready(fresh);
  await importWork(fresh,retained);await saved(fresh);
  assert.equal(await fresh.locator('#theme').inputValue(),'projecteur');
  assert.match(await fresh.locator('#editor .cm-content').innerText(),/brouillon conservé/);
  assert.match(await fresh.locator('#paco-history').textContent(),/Instantané annoté/);
  const altered=JSON.parse(retained);
  altered.carnet.entrees.find(item=>item.type==='annotation').contexte.essai='autre-essai';
  await fresh.locator('#work-import').setInputFiles({name:'mal-rattache.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(altered))});
  await fresh.locator('#work-status[data-state=erreur]').filter({hasText:'instantané incompatible'}).waitFor();
  const invalid=JSON.parse(retained);
  invalid.brouillons.rle.values.push(['mode','apprentissage']);
  await fresh.locator('#work-import').setInputFiles({name:'invalide.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
  await fresh.locator('#work-status[data-state=erreur]').waitFor();
  assert.match(await fresh.locator('#editor .cm-content').innerText(),/brouillon conservé/);
  proof.etapes.push('Export complet et reprise en profil neuf, modification de contexte importée rejetée');

  await fresh.selectOption('#work-profile','B');await ready(fresh);
  await fresh.fill('#hypothesis','Travail du profil B.');
  await saved(fresh);
  await fresh.selectOption('#work-profile','A');await ready(fresh);
  assert.match(await fresh.locator('#editor .cm-content').innerText(),/brouillon conservé/);
  await openTools(fresh);
  fresh.once('dialog',dialog=>dialog.accept());
  await fresh.click('#work-delete');
  await fresh.locator('#work-status').filter({hasText:'effacées'}).waitFor();
  assert.equal(JSON.parse(await exportWork(fresh)).carnet.entrees.length,0);
  await fresh.selectOption('#work-profile','B');await ready(fresh);
  assert.equal(await fresh.locator('#hypothesis').inputValue(),'Travail du profil B.');
  proof.etapes.push('Suppression confirmée et isolation par profil local');

  const fault=await context.newPage();inspect(fault);
  await fault.addInitScript(()=>{
   const original=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(value,key){
    if(this.name==='preferences'&&String(key).startsWith('missions-p3g:')&&window.qualificationFault){
     if(window.qualificationFault==='quota')throw new DOMException('Quota injecté pour la qualification','QuotaExceededError');
     this.transaction.abort();
     return;
    }
    return original.apply(this,arguments);
   };
  });
  await fault.goto(url+'?profil=C');await ready(fault);
  for(const kind of ['quota','abort']){
   await fault.evaluate(kind=>{window.qualificationFault=kind;},kind);
   await fault.fill('#hypothesis','Brouillon après '+kind);
   assert.equal(await fault.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))),true);
   await fault.locator('#work-status[data-state=erreur]').waitFor();
   assert.equal(JSON.parse(await exportWork(fault)).brouillons.references.prediction,'Brouillon après '+kind);
   await fault.evaluate(()=>{window.qualificationFault='';});
   await fault.click('#work-save');await saved(fault);
  }
  proof.etapes.push('Abort réel, QuotaExceededError injectée, garde de fermeture et reprise sans perte');
  await fault.route('**/sqlite3-*.whl',route=>route.abort());
  await fault.selectOption('#lab','sql');await ready(fault);
  await fault.fill('#hypothesis','La roue manque.');
  await run(fault,'dependance');
  proof.etapes.push('Dépendance SQLite indisponible : diagnostic réel et aucune résolution externe');

  const migrate=await freshContext.newPage();inspect(migrate);
  await migrate.goto(url+'?profil=C');await ready(migrate);
  await migrate.evaluate(()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('atelier-nsi:2026:projets',2);
    req.onsuccess=()=>{req.result.close();resolve();};
    req.onerror=()=>reject(req.error);
  }));
  await migrate.fill('#hypothesis','Travail après changement de version.');
  await migrate.locator('#work-status[data-state=erreur]').waitFor();
  assert.match(JSON.parse(await exportWork(migrate)).brouillons.references.prediction,/changement de version/);
  proof.etapes.push('Changement de version IndexedDB ferme les connexions et préserve le brouillon exportable');

  assert.deepEqual(proof.externes,[]);
  assert.deepEqual(proof.erreurs,[]);
  await fs.writeFile(out+'/profil-synthetique.json',retained);
 }finally{
  await fs.writeFile(out+'/persistance.json',JSON.stringify(proof,null,2));
  await browser.close();
 }
 console.log('PASS persistance qualifiée dans Chromium');
})().catch(error=>{console.error(error);process.exitCode=1;});
