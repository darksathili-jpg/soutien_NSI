const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
 const [base,destination]=process.argv.slice(2);
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  await page.goto(base);
  const read=file=>fs.readFile(path.join(__dirname,'../lab',file),'utf8');
  const traces=[];
  for(const [lab,inputs,source,guide] of [
   ['rle',[{bits:3,pixels:[2,2,2,2,2,2,2,2,5,5,1]}],'rle.py',false],
   ['rle',[{bits:8,pixels:Array(300).fill(5)}],'solutions/rle-fondamental.py',false],
   ['references',[{operation:'remplacer',positions:[4,4,0]}],'solutions/references-transfert.py',false],
   ['references',[{operation:'modifier',positions:[4,4,0]}],'references.py',false],
   ['rle',[{bits:2,pixels:[5,5,5,5,5,5,5,5,5,5,3,0,0,0,0,0,1,1,1]}],'solutions/rle-fractionne.py',false],
   ['sql',[{objets:[['A','science']],emprunts:[['E2','A',8],['E3','A',8],['E5','A',10]]}],'sql.py',true],
  ]){
   const code=await read(source),support=lab==='sql'?await read('sql-support.py'):'';
   const returned=await page.evaluate(job=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('worker.js',location.href));
    const timer=setTimeout(()=>{worker.terminate();reject(Error('Délai de trace'));},45000);
    worker.onmessage=({data})=>{
      if(!data.started){clearTimeout(timer);worker.terminate();resolve(data);}
    };
    worker.postMessage(job);
   }),{lab,inputs,code,support,guide,trace:true,sql:lab==='sql',id:traces.length+1});
   assert.equal(returned.error,undefined);
   const item=returned.observations[0];
   assert.ok(item.trace.etats.length>0&&item.trace.etats.length<=160);
   traces.push({lab,source,inputs,trace:item.trace,resultat:item.result,execution:item.execution});
  }
  assert.equal(traces[1].trace.tronquee,true);
  const refs=traces[2].trace.etats;
  assert.equal(refs[0].liens[0][0].x,refs[0].liens[0][1].x);
  assert.notEqual(refs[0].liens[0][0].instance,refs[0].liens[0][1].instance);
  assert.equal(refs[1].liens[0][0].instance,refs[1].liens[2][1].instance);
  assert.notEqual(refs[1].liens[0][0].instance,refs[1].liens[1][0].instance);
  const mutation=traces[3].trace.etats;
  assert.equal(mutation[0].liens[0][0].instance,mutation[1].liens[0][0].instance);
  assert.equal(mutation[1].liens[1][0].x,8);
  assert.equal(traces[4].execution.entiers,true,JSON.stringify(traces[4].resultat));
  const guided=traces[5].trace.etats;
  assert.deepEqual(guided.find(e=>e.phase==='Projection avec multiplicité').lignes,[[8],[8],[10]]);
  assert.deepEqual(guided.find(e=>e.phase==='Projection DISTINCT').lignes,[[8],[10]]);
  for(const row of guided)assert.equal(row.source,'sqlite-guide');
  await fs.writeFile(destination,JSON.stringify(traces,null,2));
  console.log('PASS six traces réelles, références et regroupements vérifiés.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
