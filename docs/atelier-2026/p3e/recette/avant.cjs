const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs/promises');
(async()=>{
 const [url,target]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  await page.goto(url);
  const proof=await page.evaluate(async()=>{
   const job=async(lab,input,name,baselineName,guide,step)=>{
    const read=async n=>(await fetch(n)).text();
    const [code,baseline,support]=await Promise.all([read(name),read(baselineName),lab==='sql'?read('sql-support.py'):'']);
    return new Promise((resolve,reject)=>{
     const worker=new Worker('worker.js');
     const timeout=setTimeout(()=>{worker.terminate();reject(Error('Délai'));},45000);
     worker.onmessage=({data})=>{if(!data.started){clearTimeout(timeout);worker.terminate();resolve(data);}};
     worker.postMessage({id:1,lab,code:step===3?code+'\npass\n':code,baseline,inputs:[input],guide,trace:true,step,sql:lab==='sql',support});
    });
   };
   const rows={objets:[['X','histoire'],['Y','musique'],['Z','histoire']],emprunts:[['T1','X',11],['T2','X',12],['T3','Y',12],['T4','Z',14]]};
   const simple={objets:[['A','science']],emprunts:[['E1','A',12]]};
   return Promise.all([
    job('sql',rows,'solutions/sql-agregation.py','sql.py',true,4),
    job('sql',simple,'sql.py','sql.py',false,3),
    job('references',{operation:'remplacer',positions:[2,7,9]},'references.py','references.py',false,3)
   ]);
  });
  assert.deepEqual(proof[0].observations[0].trace.etats.at(-1).lignes,[['histoire',3],['musique',1]]);
  assert.deepEqual(proof[0].observations[0].execution.lignes,[['histoire',2],['musique',1]]);
  assert(proof.slice(1).every(run=>run.modification===true));
  await page.locator('#run').waitFor();
  await page.selectOption('#lab','rle');
  await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  await page.selectOption('#mode','entrainement');
  await page.fill('#hypothesis','Je prédis la saturation.');
  await page.click('#run');
  await page.locator('#charger-rle').waitFor();
  const response=page.waitForResponse(r=>r.url().endsWith('/solutions/rle-fondamental.py'));
  await page.click('#charger-rle');
  assert.equal((await response).status(),200);
  const note=page.locator('#timeline input');
  await page.click('#run');
  await note.waitFor();
  await note.fill('Annotation témoin avant P3-E');
  await page.selectOption('#cases','2');
  await page.selectOption('#cases','1');
  assert.equal(await note.inputValue(),'');
  await fs.writeFile(target,JSON.stringify({moteur:proof,solutionEnEntrainement:200,annotationPerdue:true},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
