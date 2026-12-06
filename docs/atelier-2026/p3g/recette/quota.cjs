const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage();
  const cdp=await context.newCDPSession(page);
  await page.goto(url);
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  const origin=new URL(url).origin;
  await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:1});
  await page.fill('#hypothesis','Brouillon sous quota natif.');
  await page.locator('#work-status[data-state=erreur]').filter({hasText:'Quota local dépassé'}).waitFor();
  const result=await page.evaluate(async()=>{
    const {openStorage}=await import('../../../../session-2026/projets/stockage.mjs');
    const storage=await openStorage();
    const recorded=await storage.mission('A');storage.close();
    return {absent:recorded===undefined,brouillon:document.querySelector('#hypothesis').value};
  });
  assert.deepEqual(result,{absent:true,brouillon:'Brouillon sous quota natif.'});
  await cdp.send('Storage.overrideQuotaForOrigin',{origin});
  await page.click('#work-save');
  await page.locator('#work-status[data-state=confirme]').waitFor();
  await fs.writeFile(out+'/quota.json',JSON.stringify({quotaForceOctets:1,...result,repriseConfirmee:true},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
