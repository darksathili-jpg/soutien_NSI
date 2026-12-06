const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const context=await chromium.launchPersistentContext('',{
  executablePath:'/usr/bin/chromium', args:['--window-size=1280,720','--lang=en-US'],viewport:null
 });
 try{
  const page=context.pages()[0]??await context.newPage();
  const measure=()=>page.evaluate(()=>({width:innerWidth,ratio:devicePixelRatio,scroll:document.documentElement.scrollWidth}));
  await page.goto(url);
  const before=await measure();
  const settings=await context.newPage();
  await settings.goto('chrome://settings/appearance');
  await settings.locator('#zoomLevel').selectOption({label:'200%'});
  await page.reload();
  await page.locator('#brief').filter({hasText:'Deux maquettes'}).waitFor();
  const after=await measure();
  assert.equal(after.ratio,2,JSON.stringify({before,after}));
  assert(after.width<=before.width/2);
  assert(after.scroll<=after.width);
  await page.screenshot({path:out+'/zoom.png'});
  await fs.writeFile(out+'/zoom.json',JSON.stringify({before,after,actual:after.ratio/before.ratio},null,2));
 }finally{await context.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
