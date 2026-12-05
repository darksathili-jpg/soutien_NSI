const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');

(async () => {
  const [base, proof] = process.argv.slice(2);
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium'});
  const audit = {version: browser.version(), errors: [], external: [], parcours: [], formats: [], oracles: {}, sql: {}};
  try {
    const context = await browser.newContext({serviceWorkers: 'block', viewport:{width:1440,height:960}});
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
      audit.external.push(route.request().url());
      return route.abort();
    });
    const axeUrl = new URL('/axe.min.js',base).href;
    await context.route(axeUrl,route=>route.fulfill({
      path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript',
    }));
    const page = await context.newPage();
    page.on('pageerror', error => audit.errors.push(String(error)));
    await page.goto(base);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus-visible').getAttribute('href'), '#workspace');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('id'),'workspace');
    assert.equal(await page.locator('#editor-shell').isVisible(),false);
    assert.equal(await page.locator('#aid').isVisible(),false);

    async function run(expected) {
      await page.locator('#run').click();
      if (expected instanceof RegExp) {
        await page.locator('#visual').filter({hasText:expected}).waitFor({timeout:50000});
        assert.match(await page.locator('#engine').textContent(),/0\.27\.7/);
      } else {
        await page.locator('#error').filter({hasText:expected}).waitFor({timeout:50000});
      }
    }

    async function edit(code) {
      const field = page.locator('.cm-content');
      await field.focus();
      await field.press('Control+a');
      await page.keyboard.insertText(code);
      assert.match(await field.textContent(),new RegExp(code.trim().split('\n')[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    }

    for (const [lab,expected,modified,transferExpectation] of [
      ['references',/assemblage 1 : non, assemblage 2 : non/,
        code=>code.replaceAll(' + 4',' + 6'),/assemblage 1 : non, assemblage 2 : oui/],
      ['rle',/Première divergence/,
        code=>code.replace('sortie = decoder(stockes)','sortie = decoder(stockes)\n# Examiner la première divergence'),/La suite est reconstruite exactement/],
      ['sql',/3 ligne\(s\)/,
        code=>code.replace('e.jour > 6','e.jour >= 6'),/2 ligne\(s\)/],
    ]) {
      await page.locator('#lab').selectOption(lab);
      await page.locator('#hypothesis').waitFor();
      assert.equal(await page.locator('#aid').isVisible(),false);
      await page.locator('#hypothesis').fill('Prévision synthétique vérifiée par comparaison.');
      const original = await fs.readFile(path.join(__dirname,'..','lab',lab+'.py'),'utf8');
      await run(expected);
      assert.match(await page.locator('#phase').innerText(),/Examiner/);
      const theme={references:'clair',rle:'sombre',sql:'projecteur'}[lab];
      await page.locator('#theme').selectOption(theme);
      if (lab==='sql') await page.getByText('Requête et plan SQLite').click();
      await page.screenshot({path:path.join(proof,`${lab}-${theme}.png`),fullPage:true});

      await page.locator('#aid summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#aid').evaluate(node => node.open),true);
      await page.locator('#modify').click();
      if(lab==='references'){
        await edit('raise ValueError("intentionnel")');
        await run('intentionnel');
        assert.equal(await page.locator('.cm-content').textContent(),'raise ValueError("intentionnel")');
      }
      if (lab==='rle') {
        await edit(modified(original).replace('sortie = decoder(stockes)','sortie = decoder(couples)'));
        await run(/La suite est reconstruite exactement/);
      } else {
        await edit(modified(original));
        await run(lab==='sql' ? /4 ligne\(s\)/ : /x=8/);
      }
      await page.locator('#make').click();
      assert.match(await page.locator('#phase').innerText(),/Créer/);
      const transfer = {
        references: original.replace('sommets[0] = Sommet(sommets[0].x + 4)','sommets[0] = Sommet(sommets[0].x + 4)\n        faces[1][1] = sommets[0]'),
        rle: original.replace('stockes = stocker(couples, donnees["bits"])',
          `maximum = (1 << donnees["bits"]) - 1
stockes = []
for compteur, valeur in couples:
    while compteur > 0:
        tranche = min(compteur, maximum)
        stockes.append([tranche, valeur])
        compteur -= tranche`),
        sql: `requete = """SELECT o.section, COUNT(*) AS n FROM objets o
JOIN emprunts e ON e.objet = o.code WHERE e.jour >= 12
GROUP BY o.section ORDER BY o.section"""
resultat = interroger(requete)`,
      }[lab];
      await edit(transfer);
      await run(transferExpectation);
      const observation = await page.locator('#visual').innerText();
      if (lab==='sql') assert.match(observation,/histoire\s+2\s+musique\s+1/);
      audit.parcours.push({lab, observation});
    }

    const contracts = JSON.parse(await fs.readFile(path.join(__dirname,'..','contrats-v1.json'),'utf8'));
    const support = await fs.readFile(path.join(__dirname,'..','lab','sql-support.py'),'utf8');
    async function execute(lab,code,input) {
      return page.evaluate(({lab,code,input,support})=>new Promise((resolve,reject)=>{
        const worker = new Worker(new URL('./worker.js',location.href));
        const timer = setTimeout(()=>{worker.terminate();reject(Error('Délai de recette'));},45000);
        worker.onmessage = ({data})=>{
          if (data.started) return;
          clearTimeout(timer);
          worker.terminate();
          resolve(data);
        };
        worker.postMessage({code,input,support:lab==='sql' ? support : '',sql:lab==='sql'});
      }),{lab,code,input,support});
    }
    for (const [id,contract] of Object.entries(contracts.cas)) {
      const code=await fs.readFile(path.join(__dirname,'..','lab',contract.laboratoire+'.py'),'utf8');
      const output=await execute(contract.laboratoire,code,contract.donnees);
      assert.equal(output.error,undefined);
      assert.equal(output.python,'0.27.7');
      assert.deepEqual(Object.fromEntries(Object.keys(contract.attendu).map(k=>[k,output.result[k]])),contract.attendu);
      if(contract.laboratoire==='sql') assert.equal(output.result.sqlite,'3.39.0');
      audit.oracles[id]=output.result;
    }
    const input=contracts.cas['jointure-frontiere'].donnees;
    for(const [kind,sql,rows] of [
      ['multiensemble',"SELECT e.jour FROM emprunts e JOIN objets o ON e.objet=o.code WHERE o.section='science' AND e.jour>6",[[8],[8]]],
      ['distinct',"SELECT DISTINCT e.jour FROM emprunts e JOIN objets o ON e.objet=o.code WHERE o.section='science' AND e.jour>6",[[8]]],
      ['jointure-incorrecte',"SELECT e.code FROM emprunts e JOIN objets o ON e.code=o.code",[]],
      ['erreur',"SELECT * FROM absente",null],
    ]){
      const returned=await execute('sql','resultat=interroger('+JSON.stringify(sql)+')',input);
      if(rows===null) assert.match(returned.error,/no such table/);
      else assert.deepEqual(returned.result.lignes,rows);
      audit.sql[kind]=rows===null ? 'erreur SQLite attendue' : returned.result.lignes;
    }
    await page.addScriptTag({url:axeUrl});
    for (const [width,height] of [[390,844],[1440,960],[1920,1080]]) {
      await page.setViewportSize({width,height});
      for (const theme of ['clair','sombre','projecteur']) {
        await page.locator('#theme').selectOption(theme);
        const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        const report=await page.evaluate(async () => {
          if (!globalThis.axe) throw Error('axe absent');
          return window.axe.run();
        });
        audit.formats.push({width,height,theme,horizontal,violations:report.violations.map(v=>v.id),incomplete:report.incomplete.map(v=>v.id)});
        assert.equal(horizontal,false);
        assert.deepEqual(report.violations.map(x=>x.id),[]);
      }
    }
    assert.deepEqual(audit.errors,[]);
    assert.deepEqual(audit.external,[]);
    console.log('PASS trois parcours, six oracles Pyodide, quatre sondes SQLite et neuf formats axe-core.');
  } finally {
    await fs.writeFile(path.join(proof,'chromium.json'),JSON.stringify(audit,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
