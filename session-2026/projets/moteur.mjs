import { matplotlibWheels } from './matplotlib-paquets.mjs';
import { limits } from './modele.mjs';
import { accepts, states as s, transition } from './moteur-etat.mjs';

export const executionMs = 6000;
const startupMs = 25000;
const dependencyMs = 15000;

function startWorker() {
  const script = new URL('./moteur-worker.js',import.meta.url).href;
  const config = {
    runtime:new URL('../../site/assets/python/',import.meta.url).href,
    model:new URL('./modele.mjs',import.meta.url).href,
    formats:new URL('./formats.mjs',import.meta.url).href,
    sqliteScript:new URL('./sqlite-worker.js',import.meta.url).href,
    sqliteWheel:new URL('./vendor/sqlite3-1.0.0-cp312-cp312-pyodide_2024_0_wasm32.whl',import.meta.url).href,
    pillowScript:new URL('./pillow-worker.js',import.meta.url).href,
    pillowWheel:new URL('./vendor/pillow-10.2.0-cp312-cp312-pyodide_2024_0_wasm32.whl',import.meta.url).href,
    externalModule:new URL('./dependances-worker.mjs',import.meta.url).href,
    matplotlibScript:new URL('./matplotlib-worker.js',import.meta.url).href,
    matplotlibWheels:matplotlibWheels.map(file => new URL('./vendor/matplotlib/' + file,import.meta.url).href)
  };
  // Un Worker Blob hérite de la CSP de son document créateur.
  const source = `const config = ${JSON.stringify(config)}; importScripts(${JSON.stringify(script)});`;
  const url = URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  try { return {worker:new Worker(url,{name:'Atelier NSI 2026'}),url}; }
  catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export function createEngine(publish) {
  let state = s.NON_INITIALISE;
  let current;
  const emit = event => publish({...event,state});
  const move = next => {
    state = transition(state,next);
    current?.transitions.push(state);
    emit({type:'state'});
  };

  function finish(job,outcome,result = {}) {
    if (job !== current) return;
    const now = performance.now();
    const halted = outcome === 'stopped' || outcome === 'timeout';
    if (halted) move(s.ARRET);
    move(s.REINITIALISATION);
    clearTimeout(job.timer);
    current = undefined;
    job.worker?.terminate();
    if (job.url) URL.revokeObjectURL(job.url);
    const stopMs = halted ? performance.now()-now : undefined;
    move(outcome.endsWith('error') ? s.ERREUR : s.NON_INITIALISE);
    emit({
      outcome,id:job.id,version:job.version,
      initMs:job.initMs,dependencyMs:job.dependencyMs,sqliteMs:job.sqliteMs,pillowMs:job.pillowMs,matplotlibMs:job.matplotlibMs,externalMs:job.externalMs,externalPackages:job.externalPackages,externalProfiles:job.externalProfiles,dependencyError:result.dependencyError,runMs:job.runStarted === undefined ? undefined : now-job.runStarted,
      stopMs,totalMs:performance.now()-job.started,transitions:[...job.transitions,state].join(' → '),
      files:[],...result,type:'complete'
    });
  }

  function launch(payload, buffers, libraries, entryPoint) {
    if (current || ![s.NON_INITIALISE,s.ERREUR].includes(state)) return false;
    const job = {id:crypto.randomUUID(),started:performance.now(),transitions:[state],externalProfiles:libraries.external};
    current = job;
    move(s.INITIALISATION);
    emit({type:'begin',id:job.id,entryPoint,externalProfiles:libraries.external});
    try {
      Object.assign(job,startWorker());
      const {worker} = job;
      worker.onmessage = ({data}) => {
        if (!accepts(current,worker,data,state)) return;
        try {
          if (data.type === 'ready' || data.type === 'prepared') {
            clearTimeout(job.timer);
            if (data.type === 'ready') {
              job.version = data.version;
              job.initMs = performance.now()-job.started;
              if (libraries.sqlite || libraries.pillow || libraries.matplotlib || libraries.external.length) {
                job.dependencyStarted = performance.now();
                move(s.DEPENDANCES);
                job.timer = setTimeout(() => finish(job,'timeout',{message:'Délai de chargement des bibliothèques dépassé.',dependencyError:'timeout'}),libraries.matplotlib ? 30000 : dependencyMs);
                worker.postMessage({type:'prepare',id:job.id,libraries});
                return;
              }
            } else {
              job.dependencyMs = performance.now()-job.dependencyStarted;
              job.sqliteMs = data.sqliteMs;
              job.pillowMs = data.pillowMs;
              job.matplotlibMs = data.matplotlibMs;
              job.externalMs = data.externalMs;
              job.externalPackages = data.externalPackages;
              if (data.externalPackages) emit({type:'external-ready',packages:data.externalPackages,profiles:libraries.external});
            }
            move(s.PRET);
            emit({type:'ready',id:job.id,version:job.version});
            job.runStarted = performance.now();
            move(s.EXECUTION);
            job.timer = setTimeout(() => finish(job,'timeout',{message:'Délai de 6 secondes dépassé.'}),executionMs);
            worker.postMessage({...payload,id:job.id},buffers);
          } else if (data.type === 'output') {
            emit(data);
          } else if (data.type === 'result') {
            const transferMs = data.sentAt === undefined ? undefined
              : Math.max(0,performance.timeOrigin+performance.now()-data.sentAt);
            finish(job,data.error ? 'python-error' : 'success',{...data,transferMs});
          } else {
            finish(job,'engine-error',{message:data.message,dependencyError:data.dependencyError,dependencyIncompatible:data.dependencyIncompatible});
          }
        } catch (error) {
          finish(job,'engine-error',{message:String(error)});
        }
      };
      worker.onerror = event => {
        event.preventDefault();
        finish(job,'engine-error',{message:'Le Worker Python n’a pas pu démarrer ou traiter la requête.'});
      };
      worker.onmessageerror = () => finish(job,'engine-error',{message:'Message du moteur Python illisible.'});
      job.timer = setTimeout(() => finish(job,'timeout',{message:'Le moteur Python a dépassé le délai d’initialisation de 25 secondes.'}),startupMs);
      worker.postMessage({type:'init',id:job.id});
    } catch (error) {
      finish(job,'engine-error',{message:String(error)});
    }
    return true;
  }

  return {
    run(snapshot,stdin,{sqlite = false,pillow = false,matplotlib = false,external = []} = {}) {
      if (snapshot.files.reduce((sum,file) => sum + file.bytes.length,0) > limits.total) {
        throw new Error('Le projet à exécuter dépasse 32 Mio.');
      }
      return launch({type:'run',snapshot,stdin},snapshot.files.map(file => file.bytes.buffer),{sqlite,pillow,matplotlib,external},snapshot.entryPoint);
    },
    inspect(file,table,offset) {
      const bytes = file.bytes.slice();
      return launch({type:'inspect',bytes,table,offset},[bytes.buffer],{sqlite:true,external:[]},file.path);
    },
    get active() { return Boolean(current); },
    stop() {
      if (current) finish(current,'stopped',{message:'Exécution arrêtée.'});
    },
    reset() {
      if (current) finish(current,'stopped',{message:'Exécution arrêtée.'});
      if (state === s.ERREUR) move(s.NON_INITIALISE);
      emit({type:'clear'});
    }
  };
}
