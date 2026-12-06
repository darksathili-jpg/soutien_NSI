const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:720}});
 const audit={chromium:browser.version(),viewportInitial:[1280,720],etapes:[],runs:[],erreurs:[],externes:[],axe:[]};
 try{
  await context.route('**/*',route=>{
   if(new URL(route.request().url()).origin===new URL(url).origin)return route.continue();
   audit.externes.push(route.request().url());return route.abort();
  });
  const axeUrl=new URL('/p3f-axe.js',url).href;
  await context.route(axeUrl,route=>route.fulfill({path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript'}));
  const page=await context.newPage();
  page.on('pageerror',error=>audit.erreurs.push(String(error)));
  await page.goto(url);
  const cdp=await context.newCDPSession(page);
  audit.heapInitial=(await cdp.send('Runtime.getHeapUsage')).usedSize;
  const $=selector=>page.locator(selector);
  const gotoSpace=name=>$('.spaces').getByRole('link',{name,exact:true}).click();
  const screenshot=async name=>page.screenshot({path:out+'/'+name+'.png'});
  const edit=async text=>{
   await $('#editor .cm-content').focus();
   await page.keyboard.press('Control+a');
   await page.keyboard.insertText(text);
  };
  const run=async expected=>{
   const at=performance.now();
   await $('#run').click();
   await page.waitForFunction(expected=>document.querySelector('#feedback').dataset.category===expected,expected,{timeout:45000});
   audit.runs.push({lab:await $('#lab').inputValue(),expected,ms:Math.round(performance.now()-at),workers:page.workers().length});
  };
  const initial=async (lab,expected)=>{
   if(await $('#lab').inputValue()!==lab)await $('#lab').selectOption(lab);
   await page.waitForFunction(()=>!document.querySelector('#run').disabled);
   await $('#hypothesis').fill('Prévision pour cet essai.');
   await run(expected);
  };

  await page.keyboard.press('Tab');
  assert.equal(await $(':focus-visible').getAttribute('href'),'#workspace');
  await page.keyboard.press('Enter');
  assert.equal(await $(':focus').getAttribute('id'),'workspace');
  await initial('sql','conforme');
  assert.match(await $('#paco-prompt').textContent(),/cohérentes avec le contrat/);
  assert.match(await $('#visual').textContent(),/Retenu/);
  assert.match(await $('#visual').textContent(),/Exclu/);
  const relation=$('#visual').getByText('Graphe des associations de la jointure guidée');
  await relation.click();
  assert.equal(await $('#visual .ref-edge').count(),5);
  await relation.click();
  await screenshot('sql');
  await gotoSpace('Studio Python');
  audit.rect1280=await $('#editor-shell').boundingBox();
  assert(audit.rect1280.height>233.9);
  assert(audit.rect1280.width>456);
  await screenshot('studio');
  await page.evaluate(()=>window.scrollTo(0,0));
  await screenshot('pilotage');
  const range=$('#split-size');
  await range.focus();await page.keyboard.press('End');
  assert((await $('#editor-shell').boundingBox()).width>audit.rect1280.width);
  for(let i=0;i<10;i++)await page.keyboard.press('ArrowLeft');
  await gotoSpace('Studio oral');
  assert.equal(await $('#preparation').isVisible(),false);
  assert.match(await $('#paco-scope').innerText(),/essai.*cas/);
  await $('#paco-next').focus();await page.keyboard.press('Enter');
  assert.equal(await $('#paco-followups li').count(),1);
  await $('#paco-compare').click();
  assert.match(await $('#paco-answers').innerText(),/À discuter avec un enseignant/);
  await screenshot('oral');
  await $('#mode').selectOption('entrainement');
  assert.equal(await $('#paco-compare').isVisible(),false);
  assert.equal(await $('#solution-button').isVisible(),false);
  await $('#mode').selectOption('apprentissage');
  await $('#modify').click();
  const sqlCode=await fs.readFile(new URL('../lab/sql.py','file://'+__filename),'utf8');
  await edit(sqlCode.replace('SELECT e.code, e.jour','SELECT e.code, CAST(e.jour AS REAL)'));
  await run('invariant');
  assert.match(await $('#paco-prompt').textContent(),/propriété du tableau/);
  audit.etapes.push('SQL conforme, identifiant du cas, oral sans écrit, relance au clavier, règle de mode, largeur réglable');

  await initial('references','conforme');
  const graph=$('.reference-graph');
  assert.equal(await graph.locator('.ref-edge').count(),8);
  assert.equal(await graph.locator('.ref-instance').count(),3);
  await $('#cases').selectOption('2');
  const rows=await graph.locator('.ref-instance').evaluateAll(nodes=>nodes.map(node=>node.nextElementSibling.textContent));
  assert.equal(rows.filter(text=>text.endsWith('x = 4')).length,2);
  assert.equal(await graph.locator('.ref-port[data-instance="1"]').count(),4);
  await graph.locator('xpath=..').getByText('Alternative textuelle des références').click();
  assert.match(await graph.locator('xpath=..').innerText(),/Assemblage 1 \[0\]|Assemblage 1 \[/);
  await gotoSpace('Laboratoire scientifique');
  assert.equal(await $('#cases').inputValue(),'2');
  await screenshot('graphe');
  const at=performance.now();
  await page.evaluate(()=>{
    const cases=document.querySelector('#cases');
    for(let i=0;i<60;i++){
      cases.value=i%2?'2':'1';
      cases.dispatchEvent(new Event('change'));
    }
  });
  assert.equal(await $('#timeline .reference-graph').count(),1);
  audit.changementsDeCas={cycles:60,ms:Math.round(performance.now()-at),graphesActifs:1};
  await $('#modify').click();
  await edit('while True: pass');
  await $('#run').click();
  await $('#status').filter({hasText:'Programme en cours'}).waitFor();
  await $('#stop').click();
  assert.equal(await $('#feedback').getAttribute('data-category'),'arret');
  assert.match(await $('#paco-scope').textContent(),/Question générique/);
  await screenshot('arret');
  await edit('def (');
  await run('syntaxe');
  assert.match(await $('#error').innerText(),/Ligne/);
  audit.etapes.push('Graphe des identités égales en valeur, continuité du cas, arrêt et reprise sur erreur');

  await initial('rle','incorrect');
  assert.match(await $('#paco-prompt').textContent(),/diffère/);
  const note=$('#timeline input');
  const initialCase=await $('#cases').inputValue();
  await note.fill('Je compare les deux longueurs.');
  await $('#cases').selectOption(initialCase==='1'?'2':'1');
  await $('#cases').selectOption(initialCase);
  assert.equal(await note.inputValue(),'Je compare les deux longueurs.');
  await $('#modify').click();
  await $('#recipe').fill('256:2,3:1');
  await $('#bits').fill('8');
  await $('#mode').selectOption('entrainement');
  assert.equal(await $('#charger-rle').isVisible(),false);
  await $('#mode').selectOption('apprentissage');
  await $('#charger-rle').click();
  await run('conforme');
  assert.match(await $('#visual').innerText(),/259 pixels/);
  const pixelRange=$('#visual input[type=range]');
  await pixelRange.focus();await page.keyboard.press('End');
  assert.match(await $('#visual').innerText(),/à 259 sur 259/);
  await screenshot('rle');
  await $('#strategy').fill('Je décompose une suite longue en compteurs bornés.');
  await run('conforme');
  await $('#make').click();
  assert.match(await $('#phase').innerText(),/Créer/);
  const split=await fs.readFile(new URL('../lab/solutions/rle-fractionne.py','file://'+__filename),'utf8');
  await edit(split);
  await run('conforme');
  assert.match(await $('#paco-scope').textContent(),/transfert/);
  audit.etapes.push('PRIMM jusqu’au transfert et variante RLE avancée exécutée');
  await gotoSpace('Carnet scientifique');
  await screenshot('carnet');
  const pending=page.waitForEvent('download');
  await $('#paco-export').click();
  const exported=await fs.readFile(await (await pending).path());
  const book=JSON.parse(exported);
  assert.equal(exported.toString(),JSON.stringify(book));
  const annotation=book.entrees.find(e=>e.type==='annotation');
  assert.equal(annotation.contexte.laboratoire,'rle');
  assert.equal(annotation.contexte.etat,0);
  assert.equal(annotation.instantane.etat.source,'python');
  await fs.writeFile(out+'/carnet-synthetique.json',exported);

  const reopened=await context.newPage();
  await reopened.goto(url);
  await reopened.locator('.spaces a[href="#carnet"]').click();
  reopened.once('dialog',d=>d.accept());
  await reopened.locator('#paco-import').setInputFiles({name:'carnet.json',mimeType:'application/json',buffer:exported});
  await reopened.locator('#paco-status').filter({hasText:'Carnet rouvert'}).waitFor();
  await reopened.selectOption('#paco-history-type','annotation');
  await reopened.locator('#paco-history > details > summary').first().click();
  await reopened.getByText('Instantané annoté · Trace Python',{exact:true}).click();
  assert.match(await reopened.locator('#paco-history').innerText(),/État historique.*Ligne \d+/s);
  const invalid=JSON.stringify({...book,extra:true});
  reopened.once('dialog',d=>d.accept());
  await reopened.locator('#paco-import').setInputFiles({name:'invalide.json',mimeType:'application/json',buffer:Buffer.from(invalid)});
  await reopened.locator('#paco-status').filter({hasText:'Import impossible'}).waitFor();
  assert.match(await reopened.locator('#paco-history').textContent(),/Instantané annoté/);
  await reopened.close();
  audit.etapes.push('RLE 259 pixels et fenêtre terminale, export compact, réouverture et instantané historique, import invalide');

  const sprites=await page.evaluate(async()=>{
    const names=['face','gauche','droite','dos'].flatMap(d=>['pas-a','repos','pas-b'].map(p=>d+'-'+p));
    return Promise.all(names.map(async name=>{
      const image=new Image();image.src=new URL('microalbert/'+name+'.png',location.href);
      await image.decode();return {name,width:image.naturalWidth,height:image.naturalHeight};
    }));
  });
  assert(sprites.every(image=>image.width===362&&image.height===362));
  audit.sprites=sprites;
  for(const id of ['pilotage','studio','scientifique','paco','carnet']){
    const image=page.locator('#'+id+' img[src="microalbert/face-repos.png"]');
    assert(await image.evaluate(img=>img.complete&&img.naturalWidth===362));
    assert.equal(await image.getAttribute('alt'),'');
  }
  await page.addScriptTag({url:axeUrl});
  for(const [width,height] of [[390,844],[1280,720],[1366,768],[1440,1000],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const theme of ['clair','sombre','projecteur']){
    await $('#theme').selectOption(theme);
    const results=await page.evaluate(async()=>{
     const report=await window.axe.run();
     const overlap=document.querySelector('#studio').getBoundingClientRect().right>
       document.querySelector('#scientifique').getBoundingClientRect().left+1;
     return {violations:report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),
       incomplete:report.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),
       horizontal:document.documentElement.scrollWidth>innerWidth,overlap};
    });
    audit.axe.push({width,height,theme,...results});
    assert(await $('#compagnon img').evaluate(img=>img.complete&&img.naturalWidth===362));
    await $('#studio').evaluate(node=>node.scrollIntoView({block:'start'}));
    await screenshot(width+'-'+theme);
    assert.deepEqual(results.violations,[]);
    assert.equal(results.horizontal,false);
    if(width>=1280)assert.equal(results.overlap,false);
   }
  }
  await page.setViewportSize({width:1280,height:720});
  await page.evaluate(()=>{document.body.style.zoom='2';});
  const zoomOverflow=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&
      getComputedStyle(e).position!=='absolute').slice(0,8).map(e=>[e.tagName,e.id,e.className])}));
  assert(zoomOverflow.page<=zoomOverflow.viewport,JSON.stringify(zoomOverflow));
  await page.evaluate(()=>{document.body.style.zoom='';});
  audit.zoom='Zoom CSS 200 % et reflow vérifiés';
  await cdp.send('HeapProfiler.collectGarbage');
  audit.heapFinalApresGC=(await cdp.send('Runtime.getHeapUsage')).usedSize;
  audit.workersRestants=page.workers().length;
  assert.equal(audit.workersRestants,0);
  assert.deepEqual(audit.erreurs,[]);
  assert.deepEqual(audit.externes,[]);
  audit.etapes.push('Quinze combinaisons de format/thème et zoom CSS 200 %');
 }finally{
  await fs.writeFile(out+'/interface.json',JSON.stringify(audit,null,2));
  await browser.close();
 }
 console.log('PASS visuels, parcours et carnet');
})().catch(error=>{console.error(error);process.exitCode=1;});
