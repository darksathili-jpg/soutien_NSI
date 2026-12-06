const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
  const [base,destination]=process.argv.slice(2);
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  const audit={chromium:browser.version(),erreurs:[],externes:[],axe:[],mesures:[]};
  try {
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:1000}});
    await context.route('**/*',route=>{
      if(new URL(route.request().url()).origin===new URL(base).origin)return route.continue();
      audit.externes.push(route.request().url());return route.abort();
    });
    const page=await context.newPage();
    page.on('pageerror',err=>audit.erreurs.push(String(err)));
    await page.goto(base);
    {
      const historical=await import('./corpus.mjs');
      const current=await import('./contrats.mjs');
      const {analyze,totals}=historical;
      const jobs=[...historical.jobs,...current.jobs];
      const support=await fs.readFile(path.join(__dirname,'../lab/sql-support.py'),'utf8');
      audit.corpus=[];
      for(const [index,job] of jobs.entries()) {
        const response=await page.evaluate(({job,support,id})=>new Promise((resolve,reject)=>{
          const worker=new Worker(new URL('worker.js',location.href));
          const timeout=setTimeout(()=>{worker.terminate();reject(Error('Délai du corpus'));},35000);
          worker.onmessage=({data})=>{
            if(data.started)return;
            clearTimeout(timeout);
            worker.terminate();
            resolve(data);
          };
          worker.postMessage({...job,id,support:job.lab==='sql'?support:'',sql:job.lab==='sql'});
        }),{job,support,id:index+1});
        assert.equal(response.error,undefined,response.error);
        assert.equal(response.pyodide,'0.27.7');
        if(job.lab==='sql')assert.equal(response.observations[0].execution.sqlite,'3.39.0');
        audit.corpus.push(analyze(job,response.observations));
      }
      audit.historique=totals(audit.corpus.slice(0,historical.jobs.length));
      audit.nouveaux=totals(audit.corpus.slice(historical.jobs.length));
    }
    assert.deepEqual(audit.erreurs,[]);
    assert.deepEqual(audit.externes,[]);
    console.log('PASS corpus Python/SQLite réel');
  }finally{
    await fs.writeFile(path.join(destination,'chromium-corpus.json'),JSON.stringify(audit,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
