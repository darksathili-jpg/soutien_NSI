const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const base=process.argv[2];
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const context=await browser.newContext();
  const axeUrl=new URL('/trace-axe.js',base).href;
  await context.route(axeUrl,route=>route.fulfill({path:require.resolve('axe-core/axe.min.js'),contentType:'text/javascript'}));
  const page=await context.newPage();
  await page.goto(base);
  await page.locator('#lab').selectOption('sql');
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  await page.locator('#hypothesis').fill('Prévision pour la projection.');
  await page.locator('#run').click();
  const timeline=page.locator('#timeline');
  await timeline.waitFor({timeout:50000});
  const actions=timeline.getByRole('button',{name:'Pas suivant enregistré'});
  await actions.focus();
  await page.keyboard.press('Enter');
  assert.match(await timeline.getByRole('status').innerText(),/État 2/);
  await page.addScriptTag({url:axeUrl});
  const results=[];
  for(const [width,height] of [[390,844],[1440,1000],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const theme of ['clair','sombre','projecteur']){
    await page.locator('#theme').selectOption(theme);
    const actual=await page.evaluate(async()=>{
     const checks=await window.axe.run();
     return {horizontal:document.documentElement.scrollWidth>innerWidth,
       violations:checks.violations.map(v=>v.id),
       incomplets:checks.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))};
    });
    assert.deepEqual(actual.violations,[]);
    assert.equal(actual.horizontal,false);
    results.push({width,height,theme,...actual});
   }
  }
  console.log(JSON.stringify({version:browser.version(),clavier:true,vues:results},null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
