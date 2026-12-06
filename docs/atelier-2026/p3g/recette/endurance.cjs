const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {performance}=require('node:perf_hooks');
const {chromium}=require('playwright');

(async()=>{
 const [url,file,campaign,requested]=process.argv.slice(2);
 const server=await chromium.launchServer({executablePath:'/usr/bin/chromium'});
 const browser=await chromium.connect(server.wsEndpoint());
 const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true});
 const page=await context.newPage();
 const cdp=await context.newCDPSession(page);
 const root=server.process().pid;
 let navigation=0;
 const errors=[], external=[];
 await cdp.send('Page.enable');
 cdp.on('Page.frameNavigated',({frame})=>{if(!frame.parentId)navigation++;});
 page.on('pageerror',error=>errors.push(String(error)));
 await context.route('**/*',route=>{
  if(new URL(route.request().url()).origin===new URL(url).origin)return route.continue();
  external.push(route.request().url());return route.abort();
 });
 async function log(data){
  await fs.appendFile(file,JSON.stringify({elapsedMs:Math.round(performance.now()-start),...data})+'\n');
 }
 async function processMemory(pid){
  try{
   const descendants=(await fs.readFile('/proc/'+pid+'/task/'+pid+'/children','utf8')).trim().split(/\s+/).filter(Boolean);
   const child=await Promise.all(descendants.map(processMemory));
   const summary=await fs.readFile('/proc/'+pid+'/smaps_rollup','utf8').catch(()=>null);
   return [{pid,rssKiB:summary?Number(summary.match(/^Rss:\s+(\d+)/m)?.[1]):null,
     pssKiB:summary?Number(summary.match(/^Pss:\s+(\d+)/m)?.[1]):null},...child.flat()];
  }catch{return [];}
 }
 async function sample(){
  const heap=await cdp.send('Runtime.getHeapUsage');
  const processes=await processMemory(root);
  await log({sample:true,usedSize:heap.usedSize,processes,workers:page.workers().length,navigation});
 }
 const start=performance.now();
 const total=Number(requested)||(campaign==='A'?7200:300);
 try{
  await page.goto(url);
  const ready=()=>page.waitForFunction(()=>!document.querySelector('#run').disabled);
  await ready();
  const version=browser.version();
  await log({start:true,campaign,total,version,root});
  const $=selector=>page.locator(selector);
  const run=async expected=>{
   const begin=performance.now();
   await $('#run').click();
   await page.waitForFunction(code=>document.querySelector('#feedback').dataset.category===code,expected,{timeout:50000});
   return Math.round(performance.now()-begin);
  };
  const names=['rle','references','sql'],themes=['clair','sombre','projecteur'];
  const profileChange=async target=>{
   if(!await $('#work-profile').count()||await $('#work-profile').inputValue()===target)return;
   await $('#work-profile').selectOption(target);
   await ready();
  };
  const visit=async i=>{
   const lab=names[i%3];
   if(await $('#lab').inputValue()!==lab){
    await $('#lab').selectOption(lab);await ready();
   }
   const at=performance.now(),theme=themes[i%3];
   await $('#theme').selectOption(theme);
   assert.equal(await $('html').getAttribute('data-theme'),theme);
   const themeMs=Math.round(performance.now()-at);
   if(await $('#hypothesis').isVisible())await $('#hypothesis').fill('Prévision pour le cas '+i);
   const actualTime=await run(lab==='rle'?'incorrect':'conforme');
   if(i%7===0){
    const note=$('#timeline input');
    if(await note.isVisible())await note.fill('Observation synthétique '+i);
    const handle=page.waitForEvent('download');
    await $('#paco-export').click();
    const local=file+'.download';
    await (await handle).saveAs(local);
    const carnet=JSON.parse(await fs.readFile(local,'utf8'));
    await fs.unlink(local);
    assert.equal(carnet.version,1);
   }
   if(i%11===5){
    await $('#run').click();
    await $('#stop').click();
    assert.equal(await $('#feedback').getAttribute('data-category'),'arret');
   }
   if(await $('#work-save').count()){
    await $('#work-save').click();
    await $('#work-status[data-state=confirme]').waitFor();
   }
   await log({visit:i,lab,theme,themeMs,executionMs:actualTime});
  };
  const workerCycle=async i=>{
   const lab=names[i%3];
   const outcome=await page.evaluate(async({lab,id})=>{
    const support=lab==='sql'?await (await fetch('sql-support.py')).text():'';
    const sources={rle:'solutions/rle-fondamental.py',references:'references.py',sql:'sql.py'};
    const code=await (await fetch(sources[lab])).text();
    const input=lab==='rle'?{bits:3,pixels:Array(9).fill(3)}:lab==='references'?{operation:'remplacer',positions:[4,4,0]}:
      {objets:[['D','science']],emprunts:[['R1','D',8],['R0','D',6]]};
    const worker=new Worker('worker.js');
    const begin=performance.now();
    return new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>{worker.terminate();reject(Error('Délai du Worker'));},45000);
     worker.onmessage=({data})=>{
      if(data.started)return;
      clearTimeout(timeout);worker.terminate();
      resolve({data,ms:Math.round(performance.now()-begin)});
     };
     worker.onerror=error=>{clearTimeout(timeout);worker.terminate();reject(Error(error.message));};
     worker.postMessage({id,lab,code,support,inputs:[input],trace:true,guide:lab==='sql',sql:lab==='sql'});
    });
   },{lab,id:i+10000});
   assert.equal(outcome.data.error,undefined);
   const found=outcome.data.observations[0];
   if(lab==='rle')assert.deepEqual(found.result.sortie,Array(9).fill(3));
   if(lab==='references')assert.deepEqual(found.result.partage,[false,false]);
   if(lab==='sql')assert.deepEqual(found.execution.lignes,[['R1',8]]);
   await log({cycle:i,lab,executionMs:outcome.ms});
  };
  if(campaign==='A'){
   const interval=75_000;
   let i=0;
   while(performance.now()-start<total*1000){
    await profileChange(['A','B','C'][Math.floor(i/10)%3]);
    await visit(i++);
    await new Promise(resolve=>setTimeout(resolve,300));
    await sample();
    const deadline=Math.min(start+total*1000,start+i*interval);
    while(performance.now()<deadline){
     await new Promise(resolve=>setTimeout(resolve,Math.min(60000,Math.max(0,deadline-performance.now()))));
     await sample();
    }
   }
  }else{
   for(let i=0;i<total;i++){
    await workerCycle(i);
    if(i%10===0)await visit(i/10);
    if(i%5===4){
     await new Promise(resolve=>setTimeout(resolve,300));
     await sample();
    }
   }
  }
  assert.equal(navigation,1);
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  await sample();
  await log({complete:true,navigation,errors,external});
 }catch(error){
  await log({complete:false,error:String(error),errors,external,navigation});
  throw error;
 }finally{await browser.close();await server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
