const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  const base=process.argv[2];
  await page.goto(base);
  const support=await fs.readFile(require('node:path').join(__dirname,'../../p3c/lab/sql-support.py'),'utf8');
  const result=await page.evaluate(async({base,support})=>{
   const input={objets:[['A','science']],emprunts:[['E2','A',8],['E3','A',8]]};
   const {assess}=await import(new URL('diagnostic.mjs',base).href);
   const code='resultat=interroger("SELECT e.code,CAST(e.jour AS REAL) FROM emprunts e WHERE e.jour>6 ORDER BY e.jour,e.code")';
   const answer=await new Promise(resolve=>{
    const worker=new Worker(new URL('worker.js',base));
    worker.onmessage=({data})=>{if(!data.started){worker.terminate();resolve(data);}};
    worker.postMessage({id:1,sql:true,lab:'sql',inputs:[input],support,code});
   });
   return {sqlite:answer.observations[0].execution.sqlite,pyodide:answer.pyodide,
     diagnostic:assess('sql',answer.observations.map(o=>({...o,input}))).summary.code};
  },{base,support});
  assert.equal(result.sqlite,'3.39.0');assert.equal(result.diagnostic,'conforme');
  console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
