const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
  const [url,out]=process.argv.slice(2);
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  const audit={version:browser.version(),reseau:[],erreurs:[],cas:[],axe:[],solutions:[]};
  try {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:1000}});
    await context.route('**/*',route=>{
      if(new URL(route.request().url()).origin===new URL(url).origin) return route.continue();
      audit.reseau.push(route.request().url()); return route.abort();
    });
    const axeUrl=new URL('/axe-test.js',url).href;
    await context.route(axeUrl,route=>route.fulfill({path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript'}));
    const page=await context.newPage();
    page.on('pageerror',err=>audit.erreurs.push(String(err)));
    page.on('request',req=>{if(req.url().includes('/solutions/'))audit.solutions.push(new URL(req.url()).pathname.split('/').at(-1));});
    const $=selector=>page.locator(selector);
    await page.goto(url);
    await page.keyboard.press('Tab');
    assert.equal(await $(':focus-visible').getAttribute('href'),'#workspace');
    await page.keyboard.press('Enter');
    assert.equal(await $(':focus').getAttribute('id'),'workspace');
    async function run(category){
      await $('#run').click();
      await page.waitForFunction(category=>document.querySelector('#feedback').dataset.category===category,category,{timeout:50000});
      audit.cas.push({lab:await $('#lab').inputValue(),category,diagnostic:await $('#feedback').innerText()});
    }
    async function edit(code){
      const editor=$('.cm-content');
      await editor.focus();
      await editor.press('Control+a');
      await page.keyboard.insertText(code);
    }
    async function initial(lab,category){
      await $('#lab').selectOption(lab);
      await $('#hypothesis').fill('Je prévois une observation sur les données.');
      await run(category);
      assert.match(await $('#phase').innerText(),/Examiner/);
      await $('#modify').click();
      return fs.readFile(path.join(__dirname,'..','lab',lab+'.py'),'utf8');
    }
    const refs=await initial('references','conforme');
    await edit('raise ValueError("intentionnel")');
    await run('exception');
    assert.equal(await $('.cm-content').textContent(),'raise ValueError("intentionnel")');
    assert.match(await $('#original-hypothesis').innerText(),/observation/);
    await edit('resultat = []');
    await run('format');
    await edit('def brise(:');
    await run('syntaxe');
    await edit(refs+'\n# trace');
    await run('conforme');
    await $('#theme').selectOption('clair');
    await page.screenshot({path:path.join(out,'clair.png'),fullPage:true});
    await edit('while True: pass');
    await $('#run').click();
    await $('#status').filter({hasText:'Programme en cours'}).waitFor();
    assert.equal(await $('#make').isVisible(),false);
    await $('#stop').click();
    assert.equal(await $('#feedback').getAttribute('data-category'),'arret');
    await run('delai');
    await $('#run').click();
    await $('#status').filter({hasText:'Programme en cours'}).waitFor();
    await edit(refs+'\n# édité pendant le traitement');
    assert.equal(await $('#visual').getByText(/Aucun résultat/).isVisible(),true);
    await run('conforme');
    await $('#make').click();
    await edit(refs.replace('sommets[0] = Sommet(sommets[0].x + 4)','sommets[0] = Sommet(sommets[0].x + 4)\n        faces[1][1] = sommets[0]'));
    await run('conforme');
    assert.match(await $('#phase').innerText(),/Créer/);
    const rle=await initial('rle','incorrect');
    await $('#bits').fill('0');
    await run('precondition');
    await $('#bits').fill('3');
    await edit(rle.replace('decoder(stockes)','decoder(couples)'));
    await run('invariant');
    assert.match(await $('#feedback').innerText(),/ne correspond pas au décodage/);
    await $('#mode').selectOption('entrainement');
    await $('#next-help').click();
    await $('#next-help').click();
    assert.equal(await $('#help-list li').count(),2);
    assert.equal(await $('#next-help').isVisible(),false);
    await $('#mode').selectOption('apprentissage');
    const alternative=rle.replace('stockes = stocker(couples, donnees["bits"])','stockes = [[1, pixel] for pixel in entree]');
    await edit(alternative);
    await run('conforme');
    await $('#theme').selectOption('sombre');
    await page.screenshot({path:path.join(out,'sombre.png'),fullPage:true});
    await $('#make').click();
    await edit(alternative+'\n# vérifier la nouvelle bande');
    await run('conforme');
    const sql=await initial('sql','conforme');
    await edit(sql.replace('e.objet = o.code','e.objet = o.code OR e.code = o.code').replace(
      'ON e.objet = o.code OR e.code = o.code','ON (e.objet = o.code OR e.code = o.code)'));
    // Le premier jeu donne les bons tuples; le second expose la jointure trop large.
    await run('incorrect');
    assert.match(await $('#feedback').innerText(),/cas 2/);
    await edit(sql.replace('e.jour > 6','e.jour >= 6'));
    await run('incorrect');
    await edit(sql.replace('JOIN objets AS o ON e.objet = o.code\nWHERE o.section = \'science\' AND e.jour > 6',
      'WHERE e.objet IN (SELECT code FROM objets WHERE section = \'science\') AND e.jour > 6'));
    await run('conforme');
    await $('#make').click();
    await edit('resultat = interroger("SELECT o.section, COUNT(*) FROM emprunts e JOIN objets o ON e.objet=o.code WHERE e.jour>=12 GROUP BY o.section ORDER BY o.section")');
    await run('conforme');
    await $('#theme').selectOption('projecteur');
    await page.screenshot({path:path.join(out,'projecteur.png'),fullPage:true});
    await page.addScriptTag({url:axeUrl});
    for(const [width,height] of [[390,844],[1440,1000],[1920,1080]]){
      await page.setViewportSize({width,height});
      for(const theme of ['clair','sombre','projecteur']){
        await $('#theme').selectOption(theme);
        const metrics=await page.evaluate(async()=>{
          const report=await window.axe.run();
          return {horizontal:document.documentElement.scrollWidth>innerWidth,
            violations:report.violations.map(v=>v.id),
            incomplete:report.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))};
        });
        audit.axe.push({width,height,theme,...metrics});
        assert.equal(metrics.horizontal,false);
        assert.deepEqual(metrics.violations,[]);
      }
    }
    await $('#lab').selectOption('references');
    await $('.cm-content').waitFor();
    assert.match(await $('.cm-content').textContent(),/faces\[1\]\[1\] = sommets/);
    assert.equal(await $('#feedback').getAttribute('data-category'),null);
    assert.deepEqual(audit.solutions,[]);
    await $('#mode').selectOption('entrainement');
    assert.equal(await $('#solution-button').isVisible(),false);
    await $('#mode').selectOption('apprentissage');
    await $('#solution-button').click();
    await $('#solution').filter({hasText:'assemblages'}).waitFor();
    assert.deepEqual(audit.solutions,['references.txt']);
    await $('#mode').selectOption('entrainement');
    assert.equal(await $('#solution').isVisible(),false);
    // Le changement de laboratoire pendant un véritable calcul annule l’essai.
    await edit('while True: pass');
    await $('#run').click();
    await $('#status').filter({hasText:'Programme en cours'}).waitFor();
    await $('#lab').selectOption('sql');
    await $('.cm-content').filter({hasText:'SELECT o.section'}).waitFor();
    assert.equal(await $('#feedback').getAttribute('data-category'),null);
    const wheelRoute=/\/sqlite3-[^/]+\.whl$/;
    await context.route(wheelRoute,route=>route.fulfill({status:404,body:''}));
    await run('dependance');
    await context.unroute(wheelRoute);
    await run('conforme');
    assert.deepEqual(audit.erreurs,[]);
    assert.deepEqual(audit.reseau,[]);
    console.log('PASS : parcours réels Pyodide/SQLite, oracles, reprise, désynchronisation, aides et neuf vues axe.');
  }finally{
    await fs.writeFile(path.join(out,'chromium.json'),JSON.stringify(audit,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
