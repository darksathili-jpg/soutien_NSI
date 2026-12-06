const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage();
  const expected='Hypothèse écrite pendant la coupure.';
  await page.goto(url);
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  await context.setOffline(true);
  await page.fill('#hypothesis',expected);
  await page.locator('#work-status[data-state=confirme]').waitFor();
  await page.click('#run');
  await page.waitForFunction(()=>document.querySelector('#feedback').dataset.category==='dependance');
  await page.locator('.travail-local summary').click();
  const [delivery]=await Promise.all([page.waitForEvent('download'),page.click('#work-export')]);
  const exported=JSON.parse(await fs.readFile(await delivery.path(),'utf8'));
  assert.equal(exported.brouillons.references.prediction,expected);
  await context.setOffline(false);
  await page.click('#run');
  await page.waitForFunction(()=>document.querySelector('#feedback').dataset.category==='conforme');
  const pattern='**/sql.py';
  const unavailable=route=>route.abort();
  await page.route(pattern,unavailable);
  await page.selectOption('#lab','sql');
  await page.locator('#retry-mission').waitFor();
  assert.equal(await page.locator('#run').isDisabled(),true);
  await page.unroute(pattern,unavailable);
  await page.click('#retry-mission');
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  assert.match(await page.locator('#mission-titre').innerText(),/archives scientifiques/);
  await fs.writeFile(out+'/connexion.json',JSON.stringify({coupureChromium:true,
   missionRechargee:true,persistanceConfirmee:true,exportHorsConnexion:true,diagnostic:'dependance',reprise:'conforme'},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
