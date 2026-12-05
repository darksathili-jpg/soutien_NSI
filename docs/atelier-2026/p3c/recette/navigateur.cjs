const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
  const [base,destination,mode]=process.argv.slice(2);
  const checkCorpus=mode==='corpus';
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  const audit={chromium:browser.version(),erreurs:[],externes:[],axe:[]};
  try {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:1000}});
    await context.route('**/*',route=>{
      if(new URL(route.request().url()).origin===new URL(base).origin)return route.continue();
      audit.externes.push(route.request().url());return route.abort();
    });
    const axeUrl=new URL('/p3c-axe.js',base).href;
    await context.route(axeUrl,route=>route.fulfill({path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript'}));
    const page=await context.newPage();
    page.on('pageerror',err=>audit.erreurs.push(String(err)));
    await page.goto(base);
    if(checkCorpus){
      const {jobs,analyse}=await import('./corpus.mjs');
      const support=await fs.readFile(path.join(__dirname,'../lab/sql-support.py'),'utf8');
      audit.corpus=[];
      for(const [index,job] of jobs.entries()){
        const result=await page.evaluate(({job,support,id})=>new Promise((resolve,reject)=>{
          const worker=new Worker(new URL('worker.js',location.href));
          const timeout=setTimeout(()=>{worker.terminate();reject(Error('Délai du corpus'));},45000);
          worker.onmessage=({data})=>{
            if(data.started) return;
            clearTimeout(timeout);
            worker.terminate();
            resolve(data);
          };
          worker.postMessage({...job,id,support:job.lab==='sql'?support:'',sql:job.lab==='sql'});
        }),{job,support,id:index+1});
        assert.equal(result.error,undefined,result.error);
        assert.equal(result.pyodide,'0.27.7');
        if(job.lab==='sql') assert.equal(result.observations[0].execution.sqlite,'3.39.0');
        audit.corpus.push(analyse(job,result.observations));
      }
      audit.mutation={detectes:audit.corpus.filter(row=>!row.reference&&!row.equivalent&&row.diagnostic.code!=='conforme').length,
        nonEquivalents:audit.corpus.filter(row=>!row.reference&&!row.equivalent).length,
        references:audit.corpus.filter(row=>row.reference).length,equivalents:audit.corpus.filter(row=>row.equivalent).length};
    } else {
      const $=s=>page.locator(s);
      await page.keyboard.press('Tab');
      assert.equal(await $(':focus-visible').getAttribute('href'),'#workspace');
      await page.keyboard.press('Enter');
      assert.equal(await $(':focus').getAttribute('id'),'workspace');
      const requests=[];
      page.on('request',req=>{if(req.url().includes('/solutions/')) requests.push(req.url());});
      async function run(expected){
        await $('#run').click();
        await page.waitForFunction(expected=>document.querySelector('#feedback').dataset.category===expected,expected,{timeout:45000});
      }
      async function initial(lab,expected){
        await $('#lab').selectOption(lab);
        await $('#hypothesis').fill('Prévision pour cet essai.');
        await run(expected);
        await $('#modify').click();
      }
      async function edit(code,expected){
        const editor=$('#editor .cm-content');
        await editor.focus();
        await editor.press('Control+a');
        await page.keyboard.insertText(code);
        await run(expected);
      }
      const code=name=>fs.readFile(path.join(__dirname,'../lab',name),'utf8');

      await initial('rle','incorrect');
      const starter=await code('rle.py');
      await edit(starter+'\nresultat["identique"]=True','invariant');
      assert.match(await $('#feedback').innerText(),/drapeau déclaré contredit/);
      assert.match(await $('#visual').innerText(),/Conformité de la reconstruction non établie/);
      assert.doesNotMatch(await $('#visual').innerText(),/Reconstruction vérifiée/);
      await edit(await code('solutions/rle-fractionne.py'),'conforme');
      await $('#theme').selectOption('sombre');
      await page.screenshot({path:path.join(destination,'sombre.png'),fullPage:true});
      await $('#mode').selectOption('entrainement');
      assert.equal(await $('#solution-button').isVisible(),false);
      assert.equal(requests.length,0);
      await $('#mode').selectOption('apprentissage');
      await $('#solution-button').click();
      await $('#solution-editor .cm-content').waitFor();
      assert.match(await $('#solution-editor .cm-content').textContent(),/from itertools/);
      await page.getByLabel('Variante de correction').selectOption('1');
      assert.match(await $('#solution-editor .cm-content').textContent(),/\[\[1, pixel\]/);
      await $('#mode').selectOption('entrainement');
      assert.equal(await $('#solution').isVisible(),false);
      await $('#mode').selectOption('apprentissage');

      await initial('references','conforme');
      const refs=await code('references.py');
      await edit(refs+'\n    return {"partage":[True,True],"remplace":False}','invariant');
      assert.match(await $('#feedback').innerText(),/identités mesurées/);
      assert.match(await $('#visual').innerText(),/assemblage 1 : non, assemblage 2 : non/);
      await edit('raise ValueError("intentionnel")','exception');
      assert.match(await $('#editor .cm-content').textContent(),/intentionnel/);
      assert.match(await $('#original-hypothesis').innerText(),/Prévision/);
      await edit(refs+'\n# variante','conforme');
      await $('#theme').selectOption('clair');
      await page.screenshot({path:path.join(destination,'clair.png'),fullPage:true});
      await $('#editor .cm-content').focus();
      await $('#editor .cm-content').press('Control+a');
      await page.keyboard.insertText('while True: pass');
      await $('#run').click();
      await $('#status').filter({hasText:'Programme en cours'}).waitFor();
      await $('#stop').click();
      assert.equal(await $('#feedback').getAttribute('data-category'),'arret');
      await initial('sql','conforme');
      const sql=await code('sql.py');
      await edit(sql.replace('ON e.objet = o.code','ON (e.objet = o.code OR e.code = o.code)'),'incorrect');
      assert.equal(await $('#cases').inputValue(),'2');
      assert.match(await $('#visual').innerText(),/"N0"/);
      assert.doesNotMatch(await $('#visual').innerText(),/"E1"/);
      await $('#cases').focus();
      await page.keyboard.press('ArrowUp');
      await page.waitForFunction(()=>document.querySelector('#cases').value==='1');
      assert.match(await $('#visual').innerText(),/"E1"/);
      assert.equal(await $('#feedback').getAttribute('data-category'),'conforme');
      await edit(sql.replace('ORDER BY e.jour, e.code',''),'invariant');
      assert.match(await $('#feedback').innerText(),/perturbation SQLite/);
      await edit(await code('solutions/sql-sous-requete.py'),'conforme');
      await $('#make').click();
      await edit(await code('solutions/sql-agregation.py'),'conforme');
      await $('#theme').selectOption('projecteur');
      await page.screenshot({path:path.join(destination,'projecteur.png'),fullPage:true});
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
      await $('#editor .cm-content').filter({hasText:'while True'}).waitFor();
      assert.equal(await $('#cases-label').isVisible(),false);
      audit.parcours={declarationsRejetees:true,selectionAuCas2:true,selectionClavier:true,
        interruptionEtBrouillon:true,correctionSurDemande:true};
    }
    assert.deepEqual(audit.erreurs,[]);
    assert.deepEqual(audit.externes,[]);
    console.log('PASS '+(checkCorpus?'corpus Python/SQLite réel':'visualisations, modes, clavier et trois thèmes'));
  } finally {
    await fs.writeFile(path.join(destination,checkCorpus?'chromium-corpus.json':'chromium-interface.json'),JSON.stringify(audit,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
