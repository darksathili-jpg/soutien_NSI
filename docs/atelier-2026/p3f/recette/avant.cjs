const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  await page.goto(url);
  const bytes=await page.evaluate(async()=>{
   const {createCarnet}=await import('./carnet.mjs');
   const book=createCarnet();
   const c={laboratoire:'references',contrat:'initial',cas:null,etat:null,question:null};
   for(let i=0;i<20;i++)book.put('observation',{...c,essai:'e'+i},'a'.repeat(100000));
   book.put('observation',{...c,essai:'z'},'a');
   const measure=(value,space)=>new TextEncoder().encode(JSON.stringify(value,null,space)).length;
   const content='a'.repeat(2097052-measure(book.read())+1);
   book.put('observation',{...c,essai:'z'},content);
   return {compact:measure(book.read()),indente:measure(book.read(),2),entrees:book.read().entrees.length,limite:2097152};
  });
  assert.equal(bytes.compact,2097052);
  assert(bytes.indente>bytes.limite);
  await page.selectOption('#lab','sql');
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  await page.fill('#hypothesis','Je prédis un résultat conforme.');
  const start=Date.now();
  await page.click('#run');
  await page.waitForFunction(()=>document.querySelector('#feedback').dataset.category==='conforme',null,{timeout:45000});
  const executionMs=Date.now()-start;
  await page.locator('#paco > summary').click();
  const question=await page.locator('#paco-prompt').innerText();
  assert.match(question,/écart/);
  const rect=await page.locator('#editor-shell').boundingBox();
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:out+'/avant.png'});
  await fs.writeFile(out+'/avant.json',JSON.stringify({bytes,question,diagnostic:'conforme',executionMs,rect},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
