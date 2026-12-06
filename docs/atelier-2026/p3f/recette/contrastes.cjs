const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.goto(url);
  const proof=[];
  for(const theme of ['clair','sombre','projecteur']){
   await page.selectOption('#theme',theme);
   const result=await page.evaluate(()=>{
    const css=getComputedStyle(document.documentElement);
    const color=key=>css.getPropertyValue('--'+key).trim();
    const l=hex=>{
     const digits=hex.slice(1);
     const v=(digits.length===3?[...digits].map(x=>x+x).join(''):digits).match(/../g).map(s=>parseInt(s,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
     return .2126*v[0]+.7152*v[1]+.0722*v[2];
    };
    return [['ink','panel'],['muted','panel'],['accent-ink','accent'],['ink','editor'],
      ['keyword','editor'],['literal','editor'],['comment','editor'],['comic-ink','comic'],['focus','panel']].map(([a,b])=>{
     const fg=color(a),bg=color(b);
     const [lo,hi]=[l(fg),l(bg)].sort((x,y)=>x-y);
     return {a,b,fg,bg,ratio:(hi+.05)/(lo+.05)};
    });
   });
   assert(result.every(item=>item.ratio>=(item.a==='focus'?3:4.5)),JSON.stringify({theme,result}));
   proof.push({theme,mesures:result});
  }
  await fs.writeFile(out+'/contrastes.json',JSON.stringify(proof,null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
