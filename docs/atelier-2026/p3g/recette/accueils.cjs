const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
  const page=await context.newPage();
  const data=[];
  for(const [mission,theme] of [['rle','clair'],['references','sombre'],['sql','projecteur']]){
   const entry=new URL(url);
   entry.searchParams.set('mission',mission);
   await page.goto(entry.href);
   await page.waitForFunction(()=>!document.querySelector('#run').disabled);
   assert.equal(await page.locator('#lab').inputValue(),mission);
   await page.selectOption('#theme',theme);
   await page.getByText('Objectif, contrat et expériences',{exact:true}).click();
   await page.locator('#work-status[data-state=confirme]').waitFor();
   const title=await page.locator('#mission-titre').innerText();
   const asset=await page.locator('#compagnon img').getAttribute('src');
   assert.equal(asset,'microalbert/face-repos.png');
   data.push({mission,theme,title,asset});
   await page.screenshot({path:out+'/accueil-'+mission+'.png'});
  }
  await fs.writeFile(out+'/accueils.json',JSON.stringify(data,null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
