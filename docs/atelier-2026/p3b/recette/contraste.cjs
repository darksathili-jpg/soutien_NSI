const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const page=await browser.newPage();
    await page.goto(process.argv[2]);
    await page.locator('.cm-scroller').waitFor();
    const results=[];
    for(const theme of ['clair','sombre','projecteur']){
      await page.locator('#theme').selectOption(theme);
      const measured=await page.locator('.mark').evaluate(mark=>{
        const styles=getComputedStyle(mark);
        const luminance=color=>{
          const [red,green,blue]=color.match(/\d+/g).slice(0,3).map(Number).map(value=>{
            const v=value/255;
            return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
          });
          return .2126*red+.7152*green+.0722*blue;
        };
        const sorted=[luminance(styles.color),luminance(styles.backgroundColor)].sort((a,b)=>a-b);
        return {foreground:styles.color,background:styles.backgroundColor,ratio:(sorted[1]+.05)/(sorted[0]+.05)};
      });
      assert.ok(measured.ratio>=4.5);
      assert.equal(await page.locator('.mark').getAttribute('aria-hidden'),'true');
      results.push({theme,...measured});
    }
    const scroller=page.getByRole('region',{name:'Défilement du programme Python'});
    await scroller.focus();
    assert.equal(await scroller.evaluate(node=>document.activeElement===node),true);
    console.log(JSON.stringify({version:browser.version(),marque:results,focusZoneCode:true},null,2));
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
