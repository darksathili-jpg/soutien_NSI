const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
  const base=process.argv[2];
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const page=await browser.newPage();
    await page.goto(base);
    const $=s=>page.locator(s);
    async function initial(lab){
      await $('#lab').selectOption(lab);
      await $('#hypothesis').fill('Prévision pour le cas synthétique.');
      await $('#run').click();
      await $('#modify').waitFor();
      await $('#modify').click();
    }
    async function edit(code,expected){
      await $('.cm-content').focus();
      await $('.cm-content').press('Control+a');
      await page.keyboard.insertText(code);
      await $('#run').click();
      await page.waitForFunction(c=>document.querySelector('#feedback').dataset.category===c,expected);
    }
    await initial('rle');
    const rle=await (await fetch(new URL('rle.py',base))).text();
    await edit(rle+'\nresultat["identique"] = True','incorrect');
    const contradiction=await $('#visual').innerText();
    assert.match(contradiction,/La suite est reconstruite exactement/);
    await initial('sql');
    const sql=await (await fetch(new URL('sql.py',base))).text();
    await edit(sql.replace('ON e.objet = o.code','ON (e.objet = o.code OR e.code = o.code)'),'incorrect');
    assert.match(await $('#feedback').innerText(),/cas 2/);
    await page.getByText('Code et données de cet essai').click();
    assert.match(await $('#visual').innerText(),/"E1"/);
    const support=await (await fetch(new URL('sql-support.py',base))).text();
    const [normal,reverse]=await page.evaluate(async({support,sql})=>{
      const input={objets:[['A','science']],emprunts:[['E2','A',8],['E3','A',8],['E5','A',10]]};
      const make=sql.replace('ORDER BY e.jour, e.code','');
      async function run(reverse){
        return new Promise(resolve=>{
          const worker=new Worker(new URL('worker.js',location.href));
          worker.onmessage=({data})=>{if(!data.started){worker.terminate();resolve(data);}};
          worker.postMessage({id:1,sql:true,inputs:[input],code:make,
            support:reverse?support.replace('PRAGMA query_only = ON','PRAGMA reverse_unordered_selects = ON'):support});
        });
      }
      return [await run(false),await run(true)];
    },{support,sql});
    const rows=r=>r.observations[0].execution.lignes;
    assert.deepEqual(rows(normal),[['E2',8],['E3',8],['E5',10]]);
    assert.deepEqual(rows(reverse),[['E5',10],['E3',8],['E2',8]]);
    console.log(JSON.stringify({version:normal.observations[0].execution.sqlite,contradiction:true,
      diagnosticCas2AvecCas1:true,normal:rows(normal),reverse:rows(reverse)},null,2));
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
