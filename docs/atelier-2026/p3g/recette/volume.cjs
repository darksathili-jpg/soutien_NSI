const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  await page.goto(url);
  const witness=await page.evaluate(async()=>{
   const {createCarnet,maxBytes}=await import('./carnet.mjs');
   const book=createCarnet();
   const c={laboratoire:'references',contrat:'initial',cas:null,etat:null,question:null};
   for(let i=0;i<20;i++)book.put('observation',{...c,essai:'e'+i},'a'.repeat(100000));
   const token='é😀"\\\n';
   book.put('observation',{...c,essai:'z'},token);
   const length=new TextEncoder().encode(book.export()).length;
   book.put('observation',{...c,essai:'z'},token+'a'.repeat(maxBytes-length));
   return book.export();
  });
  const expected=Buffer.from(witness);
  assert.equal(expected.length,2097152);
  const file=page.locator('#paco-import');
  const status=page.locator('#paco-status');
  const load=(buffer)=>file.setInputFiles({name:'temoin.json',mimeType:'application/json',buffer});
  await load(expected);
  await status.filter({hasText:'Carnet rouvert'}).waitFor();
  const reading=page.waitForEvent('download');
  await page.click('#paco-export');
  const actual=await fs.readFile(await (await reading).path());
  assert(actual.equals(expected));
  await load(Buffer.concat([actual,Buffer.from(' ')]));
  await status.filter({hasText:'Fichier trop volumineux'}).waitFor();
  const again=page.waitForEvent('download');
  await page.click('#paco-export');
  assert((await fs.readFile(await (await again).path())).equals(expected));
  await fs.writeFile(out+'/volume.json',JSON.stringify({octets:actual.length,
    reimportIdentique:true,depassementRejete:true,carnetPrecedentConserve:true},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
