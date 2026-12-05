const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {performance}=require('node:perf_hooks');
const {chromium}=require('playwright');

(async()=>{
  const [base,destination,mode]=process.argv.slice(2);
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  const audit={chromium:browser.version(),erreurs:[],externes:[],axe:[],mesures:[]};
  try {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:1000}});
    await context.route('**/*',route=>{
      if(new URL(route.request().url()).origin===new URL(base).origin)return route.continue();
      audit.externes.push(route.request().url());return route.abort();
    });
    const axeUrl=new URL('/p3d-axe.js',base).href;
    await context.route(axeUrl,route=>route.fulfill({path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript'}));
    const page=await context.newPage();
    page.on('pageerror',err=>audit.erreurs.push(String(err)));
    await page.goto(base);
    if(mode==='corpus') {
      const {jobs,analyze,totals}=await import('./corpus.mjs');
      const support=await fs.readFile(path.join(__dirname,'../lab/sql-support.py'),'utf8');
      audit.corpus=[];
      for(const [index,job] of jobs.entries()) {
        const response=await page.evaluate(({job,support,id})=>new Promise((resolve,reject)=>{
          const worker=new Worker(new URL('worker.js',location.href));
          const timeout=setTimeout(()=>{worker.terminate();reject(Error('Délai du corpus'));},35000);
          worker.onmessage=({data})=>{
            if(data.started)return;
            clearTimeout(timeout);
            worker.terminate();
            resolve(data);
          };
          worker.postMessage({...job,id,support:job.lab==='sql'?support:'',sql:job.lab==='sql'});
        }),{job,support,id:index+1});
        assert.equal(response.error,undefined,response.error);
        assert.equal(response.pyodide,'0.27.7');
        if(job.lab==='sql')assert.equal(response.observations[0].execution.sqlite,'3.39.0');
        audit.corpus.push(analyze(job,response.observations));
      }
      audit.totaux=totals(audit.corpus);
    } else {
      const $=selector=>page.locator(selector);
      const cdp=await context.newCDPSession(page);
      audit.heapInitial=(await cdp.send('Runtime.getHeapUsage')).usedSize;
      await page.keyboard.press('Tab');
      assert.equal(await $(':focus-visible').getAttribute('href'),'#workspace');
      await page.keyboard.press('Enter');
      assert.equal(await $(':focus').getAttribute('id'),'workspace');
      const run=async expected=>{
        const at=performance.now();
        await $('#run').click();
        try {
          await page.waitForFunction(()=>document.querySelector('#feedback').dataset.category,undefined,{timeout:50000});
          assert.equal(await $('#feedback').getAttribute('data-category'),expected);
        } catch(error) {
          throw Error(`Attendu ${expected}; état ${await $('#phase').innerText()}; ${await $('#status').innerText()}; ${await $('#feedback').textContent()}; ${await $('#error').textContent()}`,{cause:error});
        }
        audit.mesures.push({lab:await $('#lab').inputValue(),diagnostic:expected,ms:Math.round(performance.now()-at)});
      };
      const initial=async (lab,expected)=>{
        if(await $('#lab').inputValue()!==lab) await $('#lab').selectOption(lab);
        await page.waitForFunction(()=>!document.querySelector('#run').disabled);
        await $('#hypothesis').fill('Prévision pour cet essai.');
        await run(expected);
      };
      const edit=async code=>{
        const field=$('#editor .cm-content');
        await field.focus();
        await field.press('Control+a');
        await page.keyboard.insertText(code);
      };
      const source=name=>fs.readFile(path.join(__dirname,'../lab',name),'utf8');
      const timeline=$('#timeline');
      await $('#lab').selectOption('rle');
      const pixel=page.getByRole('button',{name:'Pixel 1, valeur 2; changer'});
      await pixel.waitFor();
      await pixel.click();
      assert.match(await $('#recipe').inputValue(),/^1:3/);
      await $('#recipe').fill('8:2, 2:5, 1:1');
      await initial('rle','incorrect');
      const step=timeline.getByRole('status');
      assert.match(await step.innerText(),/État 1/);
      const annotation=timeline.getByRole('textbox');
      await annotation.fill('Je prédis un premier compteur inchangé.');
      await timeline.getByRole('button',{name:'Pas suivant enregistré'}).focus();
      await page.keyboard.press('Enter');
      assert.match(await step.innerText(),/État 2/);
      await timeline.getByRole('button',{name:'État précédent'}).click();
      assert.equal(await annotation.inputValue(),'Je prédis un premier compteur inchangé.');
      await timeline.getByRole('button',{name:'Aller à la fin'}).click();
      assert.match(await timeline.innerText(),/Trace réellement capturée dans Python/);
      const [download]=await Promise.all([page.waitForEvent('download'),timeline.getByRole('button',{name:'Exporter les observations'}).click()]);
      const data=JSON.parse(await fs.readFile(await download.path(),'utf8'));
      assert.equal(data.annotations[0][0],0);
      assert.equal(data.trace.version,1);
      assert.ok(data.trace.etats.length<=160);
      assert.ok(data.trace.octetsEtats<=65536);
      for(const state of data.trace.etats) {
        assert.equal(state.source,'python');
        assert.ok(data.essai.code.split('\n')[state.ligne-1]!==undefined);
      }
      audit.traceRle={etats:data.trace.etats.length,octetsEtats:data.trace.octetsEtats,version:data.trace.version};
      await $('#modify').click();
      await $('#recipe').fill('256:2,3:1');
      await $('#bits').fill('8');
      await $('#charger-rle').click();
      await run('conforme');
      assert.match(await timeline.innerText(),/Limite de trace atteinte/);
      await timeline.getByRole('button',{name:'Aller à la fin'}).click();
      await $('#theme').selectOption('sombre');
      await page.screenshot({path:path.join(destination,'sombre.png'),fullPage:true});
      await $('#make').click();
      await edit(await source('solutions/rle-fractionne.py'));
      await run('conforme');
      assert.match(await $('#phase').innerText(),/Créer/);
      await initial('references','conforme');
      assert.match(await timeline.innerText(),/Identités observées/);
      await timeline.getByRole('button',{name:'Pas suivant enregistré'}).click();
      assert.match(await timeline.innerText(),/Registre des sommets/);
      assert.match(await timeline.innerText(),/identifiants symboliques/);
      await $('#modify').click();
      const original=await source('references.py');
      await edit(original+'\n# commentaire seul');
      await run('conforme');
      assert.equal(await $('#make').isVisible(),false);
      await edit(await source('solutions/references-slice.py'));
      await run('conforme');
      await $('#make').click();
      await edit(await source('solutions/references-transfert.py'));
      await run('conforme');
      await timeline.getByRole('button',{name:'Aller à la fin'}).click();
      assert.match(await $('#visual').innerText(),/assemblage 1 partage le sommet du registre : non, assemblage 2 : oui/);
      await $('#theme').selectOption('clair');
      await page.screenshot({path:path.join(destination,'clair.png'),fullPage:true});
      await edit('while True: pass');
      await $('#run').click();
      await $('#status').filter({hasText:'Programme en cours'}).waitFor();
      await $('#stop').click();
      assert.equal(await $('#feedback').getAttribute('data-category'),'arret');
      await $('#run').click();
      await $('#status').filter({hasText:'Programme en cours'}).waitFor();
      await edit(await source('solutions/references-transfert.py'));
      assert.equal(await timeline.isVisible(),false);
      assert.match(await $('#status').innerText(),/Programme modifié/);
      await initial('sql','conforme');
      assert.match(await timeline.innerText(),/SQLite · étape logique illustrée/);
      const buttons=()=>timeline.getByRole('button',{name:'Pas suivant enregistré'});
      for(let i=0;i<5;i++)await buttons().click();
      assert.match(await timeline.innerText(),/Projection DISTINCT/);
      await $('#theme').selectOption('projecteur');
      await page.screenshot({path:path.join(destination,'projecteur.png'),fullPage:true});
      await $('#guide').uncheck();
      await run('conforme');
      assert.equal(await timeline.isVisible(),false);
      await $('#modify').click();
      await edit((await source('solutions/sql-jointure.py')).replace('SELECT e.code, e.jour','SELECT e.code, CAST(e.jour AS REAL)'));
      await run('invariant');
      assert.match(await $('#feedback').innerText(),/type SQL\/Python/);
      await edit(await source('solutions/sql-sous-requete.py'));
      await run('conforme');
      await page.addScriptTag({url:axeUrl});
      for(const [width,height] of [[390,844],[1440,1000],[1920,1080]]){
        await page.setViewportSize({width,height});
        for(const theme of ['clair','sombre','projecteur']){
          await $('#theme').selectOption(theme);
          const measures=await page.evaluate(async()=>{
            const checks=await window.axe.run();
            return {horizontal:document.documentElement.scrollWidth>innerWidth,
              violations:checks.violations.map(v=>v.id),
              incomplets:checks.incomplete.map(v=>v.id)};
          });
          audit.axe.push({width,height,theme,...measures});
          assert.deepEqual(measures.violations,[]);
          assert.equal(measures.horizontal,false);
        }
      }
      await $('#lab').selectOption('references');
      await $('#editor .cm-content').filter({hasText:'faces[1][1]'}).waitFor();
      assert.equal(await timeline.isVisible(),false);
      await page.waitForFunction(()=>!document.querySelector('#run').disabled);
      await cdp.send('HeapProfiler.collectGarbage');
      audit.heapFinalApresGC=(await cdp.send('Runtime.getHeapUsage')).usedSize;
      audit.workersRestants=page.workers().length;
      assert.equal(audit.workersRestants,0);
    }
    assert.deepEqual(audit.erreurs,[]);
    assert.deepEqual(audit.externes,[]);
    console.log('PASS '+(mode==='corpus'?'corpus Python/SQLite réel':'trace, limites, reprise, export, clavier et trois thèmes'));
  }finally{
    await fs.writeFile(path.join(destination,mode==='corpus'?'chromium-corpus.json':'chromium-interface.json'),JSON.stringify(audit,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
