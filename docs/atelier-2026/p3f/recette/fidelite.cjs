const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');

(async()=>{
 const [url,out]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const report={themes:[],sprites:0};
  await page.goto(url);
  await page.locator('#brief').filter({hasText:'Une tuile'}).waitFor();
  for(const name of ['clair','sombre','projecteur']){
   await page.selectOption('#theme',name);
   const measurements=await page.evaluate(()=>{
    const art=[...document.querySelectorAll('img[src="microalbert/face-repos.png"]')];
    const targets=[...document.querySelectorAll('#run,#editor-shell,#visual,#console')];
    const overlap=(a,b)=>a.width&&a.height&&b.width&&b.height&&
      a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    return {
     portraits:art.length, exact:art.every(img=>img.complete&&img.naturalWidth===362),
     masque:art.some(img=>targets.some(target=>overlap(img.getBoundingClientRect(),target.getBoundingClientRect()))),
     immobile:art.every(img=>getComputedStyle(img).animationName==='none'&&getComputedStyle(img).transform==='none'),
     reduction:matchMedia('(prefers-reduced-motion: reduce)').matches
    };
   });
   assert.deepEqual(measurements,{portraits:5,exact:true,masque:false,immobile:true,reduction:true});
   report.themes.push({theme:name,...measurements});
   await page.screenshot({path:out+'/microalbert-'+name+'.png'});
  }
  report.sprites=await page.evaluate(async()=>{
   async function load(url){
    const img=new Image();img.src=url;await img.decode();return img;
   }
   function canvas(){
    const node=document.createElement('canvas');node.width=node.height=362;return node;
   }
   const manifest=await (await fetch('microalbert/manifeste.json')).json();
   const sheet=await load('../sprites/originaux/8494.png');
   for(const sprite of manifest.sprites){
    const img=await load('microalbert/'+sprite.fichier);
    const original=canvas().getContext('2d'), extracted=canvas().getContext('2d');
    const [x,y]=sprite.rectangle_source;
    original.drawImage(sheet,x,y,362,362,0,0,362,362);
    extracted.drawImage(img,0,0);
    const a=original.getImageData(0,0,362,362).data,b=extracted.getImageData(0,0,362,362).data;
    if(!a.every((sample,i)=>sample===b[i]))throw Error('Écart RGBA dans Chromium : '+sprite.fichier);
    if(sprite.fichier==='face-repos.png'){
     window.comparaison=[original.canvas,extracted.canvas];
    }
   }
   return manifest.sprites.length;
  });
  assert.equal(report.sprites,12);
  await page.evaluate(()=>{
   const section=document.createElement('main');
   section.style.cssText='display:flex;justify-content:center;gap:40px;padding:24px;color:#142936;background:#f4f3eb;font:20px system-ui;';
   window.comparaison.forEach((source,index)=>{
    const figure=document.createElement('figure');
    const label=document.createElement('figcaption');
    label.textContent=index?'Sprite utilisé dans les cinq espaces':'Cellule centrale de la planche originale';
    const img=source;img.style.width='525px';img.style.height='525px';
    figure.style.margin='0';
    figure.append(label,img);section.append(figure);
   });
   document.body.replaceChildren(section);
  });
  await page.screenshot({path:out+'/comparaison.png'});
  await fs.writeFile(out+'/fidelite.json',JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
