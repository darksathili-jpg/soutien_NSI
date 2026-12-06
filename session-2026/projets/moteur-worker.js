/* global config, loadPyodide, sqliteHarness, pillowHarness, matplotlibHarness */
const root = '/atelier-projet';
const outputLimit = 12000;
const artifactLimit = 2 * 1024 ** 2;
const portableDb = '/atelier-sortie.sqlite';
const send = self.postMessage.bind(self);
let runtime, model, formats, phase = 'new', currentId, sqliteReady = false, matplotlibReady = false;

const harness = `
import json as _json
import os as _os
import runpy as _runpy
import sys as _sys
import traceback as _traceback

def _atelier_execute(entry, root, entry_folder):
    _os.chdir(root)
    _sys.path[:0] = list(dict.fromkeys([entry_folder, root]))
    module = None
    kind = None
    error = None
    try:
        _runpy.run_path(entry, run_name="__main__")
    except BaseException as exc:
        if not (isinstance(exc, SystemExit) and exc.code in (0, None)):
            kind = type(exc).__name__
            if isinstance(exc, ModuleNotFoundError):
                module = exc.name
            trace = _traceback.TracebackException.from_exception(exc, limit=30)
            error = "".join(trace.format())
            if len(error) > 6000:
                error = error[:2800] + "\\n[trace abrégée]\\n" + error[-3000:]
    finally:
        for stream in (_sys.stdout, _sys.stderr):
            try:
                stream.flush()
            except (AttributeError, OSError, ValueError):
                pass
    return _json.dumps({"error": error, "kind": kind, "module": module})
`;

function connectOutput(id) {
  let remaining = outputLimit;
  let truncated = false;
  const handlers = {};
  for (const stream of ['stdout','stderr']) {
    const decoder = new TextDecoder();
    let buffer = '';
    let first = true;
    const flush = () => {
      if (!buffer) return;
      send({type:'output',id,stream,text:buffer});
      buffer = '';
      first = false;
    };
    handlers[stream] = {
      write(bytes) {
        const used = Math.min(remaining,bytes.length);
        if (used < bytes.length) truncated = true;
        remaining -= used;
        if (used) buffer += decoder.decode(bytes.subarray(0,used),{stream:true});
        if (first || buffer.length >= 1024 || used < bytes.length) flush();
        return bytes.length;
      },
      finish() {
        buffer += decoder.decode();
        flush();
      }
    };
  }
  runtime.setStdout({write:handlers.stdout.write});
  runtime.setStderr({write:handlers.stderr.write});
  return () => {
    handlers.stdout.finish();
    handlers.stderr.finish();
    return truncated;
  };
}

function mount(snapshot) {
  const {limits,isPython,validateTree} = model;
  const {files,directories,entryPoint} = snapshot;
  if (snapshot.version !== 1 || files.length + directories.length > limits.entries ||
      !files.some(file => file.path === entryPoint && isPython(file.path))) {
    throw new Error('Instantané Python invalide ou trop volumineux.');
  }
  validateTree(files.map(file => file.path),directories);
  let byteCount = 0;
  for (const {path,bytes} of files) {
    if (!(bytes instanceof Uint8Array) || (isPython(path) && bytes.length > limits.python)) {
      throw new Error(`Fichier Python invalide : ${path}`);
    }
    byteCount += bytes.length;
  }
  if (byteCount > limits.total) throw new Error('Instantané Python trop volumineux.');
  const fs = runtime.FS;
  fs.mkdir(root);
  for (const dir of directories) fs.mkdirTree(`${root}/${dir}`);
  for (const {path,bytes} of files) {
    const target = `${root}/${path}`;
    fs.mkdirTree(target.slice(0,target.lastIndexOf('/')));
    fs.writeFile(target,bytes);
  }
  return `${root}/${entryPoint}`;
}

function exportSqlite(filename,budget) {
  const fs = runtime.FS;
  runtime.globals.set('_atelier_db_input',filename);
  runtime.globals.set('_atelier_db_output',portableDb);
  runtime.globals.set('_atelier_db_budget',budget);
  try {
    runtime.runPython('_sqlite_export(_atelier_db_input, _atelier_db_output, _atelier_db_budget)');
    return fs.readFile(portableDb);
  } finally {
    for (const tail of ['', '-wal','-shm','-journal']) {
      if (fs.analyzePath(portableDb + tail).exists) fs.unlink(portableDb + tail);
    }
  }
}

function generatedFiles(snapshot) {
  const original = new Map(snapshot.files.map(file => [file.path,file.bytes]));
  const fs = runtime.FS;
  try {
    if (!fs.isDir(fs.lstat(root).mode)) return {files:[],omitted:true};
  } catch {
    return {files:[],omitted:true};
  }
  const pending = [''];
  const files = [], warnings = [];
  let budget = artifactLimit;
  let remaining = 1000;
  let omitted = false;
  while (pending.length && remaining > 0) {
    const directory = pending.pop();
    const folder = directory ? `${root}/${directory}` : root;
    const entries = fs.readdir(folder);
    const names = new Set(entries);
    for (const name of entries) {
      if (name === '.' || name === '..') continue;
      if (--remaining < 0) { omitted = true; break; }
      const path = directory ? `${directory}/${name}` : name;
      try { model.validatePath(path); }
      catch { omitted = true; continue; }
      const full = `${root}/${path}`;
      const stat = fs.lstat(full);
      if (fs.isDir(stat.mode)) { pending.push(path); continue; }
      if (!fs.isFile(stat.mode)) { omitted = true; continue; }
      if (formats.isSidecar(path)) continue;
      const initial = original.get(path);
      let bytes;
      const companions = ['-wal','-journal'].some(suffix => names.has(name + suffix));
      if (initial?.length === stat.size) {
        bytes = fs.readFile(full);
        if (!companions && bytes.every((byte,index) => byte === initial[index])) continue;
      }
      if (files.length >= 16 || stat.size > budget) { omitted = true; continue; }
      bytes ??= fs.readFile(full);
      const format = formats.formatOf(path,bytes) ?? 'binary';
      if (format === 'sqlite') {
        try {
          if (!sqliteReady) throw new Error('dépendance non chargée');
          bytes = exportSqlite(full,budget);
        } catch (error) {
          omitted = true;
          if (warnings.length < 16) warnings.push(`SQLite : ${path} non exportée. ${String(error).trim().split('\n').at(-1).slice(0,200)}`);
          continue;
        }
      }
      budget -= bytes.length;
      files.push({path,kind:initial ? 'modifié' : 'créé',format,bytes});
    }
  }
  return {files,warnings,omitted:omitted || pending.length > 0};
}

function disableNetwork() {
  // Réduction de surface après chargement des actifs, sans promesse de confinement.
  for (const name of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts']) {
    Object.defineProperty(self,name,{value:undefined,writable:false,configurable:false});
  }
}

function inspectSqlite(data) {
  const filename = '/atelier-consultation.sqlite';
  const {bytes,table,offset} = data;
  if (!sqliteReady || !(bytes instanceof Uint8Array) || bytes.length > formats.sqliteViewLimit) {
    throw new Error('SQLite : consultation indisponible ou fichier trop volumineux.');
  }
  if (!formats.hasSqliteHeader(bytes)) throw new Error('SQLite : signature de base invalide.');
  if (bytes[18] !== 1 || bytes[19] !== 1) throw new Error('SQLite : journal WAL ou format non autonome. Utilisez une copie SQLite autonome.');
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1000000) throw new Error('SQLite : limite de pagination dépassée.');
  runtime.FS.writeFile(filename,bytes);
  runtime.globals.set('_atelier_inspect_file',filename);
  runtime.globals.set('_atelier_table',table);
  runtime.globals.set('_atelier_offset',offset);
  const inspection = JSON.parse(runtime.runPython('_sqlite_inspect(_atelier_inspect_file,_atelier_table,_atelier_offset)'));
  send({type:'result',id:currentId,inspection});
}

self.onmessage = async ({data}) => {
  if (data.type === 'init' && phase === 'new') {
    phase = 'loading';
    currentId = data.id;
    try {
      model = await import(config.model);
      formats = await import(config.formats);
      importScripts(`${config.runtime}pyodide.js`);
      runtime = await loadPyodide({indexURL:config.runtime,jsglobals:Object.create(null)});
      runtime.runPython(harness);
      phase = 'ready';
      send({type:'ready',id:currentId,version:runtime.version});
    } catch (error) {
      send({type:'fault',id:currentId,message:String(error).slice(0,1200)});
    }
    return;
  }
  if (phase !== 'ready' || data.id !== currentId) return;
  if (data.type === 'prepare') {
    phase = 'preparing';
    let dependency = '';
    try {
      const loaded = {};
      const options = {messageCallback:()=>{},errorCallback:()=>{}};
      const installedFiles = new Set();
      if (data.libraries.external.length) {
        dependency = data.libraries.external.join(', ');
        const start = performance.now();
        const {loadExternal} = await import(config.externalModule);
        const installed = await loadExternal(runtime,data.libraries.external);
        installed.files.forEach(file=>installedFiles.add(file));
        loaded.externalPackages = installed.packages;
        loaded.externalMs = performance.now()-start;
      }
      if (data.libraries.sqlite) {
        dependency = 'SQLite';
        const start = performance.now();
        importScripts(config.sqliteScript);
        await runtime.loadPackage(config.sqliteWheel,options);
        runtime.runPython(sqliteHarness);
        sqliteReady = true;
        loaded.sqliteMs = performance.now()-start;
      }
      if (data.libraries.pillow && !data.libraries.matplotlib) {
        dependency = 'Pillow';
        const start = performance.now();
        importScripts(config.pillowScript);
        await runtime.loadPackage(config.pillowWheel,options);
        runtime.runPython(pillowHarness);
        loaded.pillowMs = performance.now()-start;
      }
      if (data.libraries.matplotlib) {
        dependency = 'Matplotlib';
        const start = performance.now();
        importScripts(config.pillowScript,config.matplotlibScript);
        await runtime.loadPackage([config.pillowWheel,...config.matplotlibWheels.filter(url=>!installedFiles.has(url.split('/').at(-1)))],options);
        runtime.runPython(pillowHarness);
        runtime.runPython(matplotlibHarness);
        matplotlibReady = true;
        loaded.matplotlibMs = performance.now()-start;
      }
      phase = 'ready';
      send({type:'prepared',id:currentId,...loaded});
    } catch (error) {
      send({type:'fault',id:currentId,dependencyError:dependency,dependencyIncompatible:error.constructor?.name === 'IncompatibleWheelError',message:`${dependency} indisponible : ${String(error).trim().slice(-800)}`});
    }
    return;
  }
  if (data.type !== 'run' && data.type !== 'inspect') return;
  phase = 'used';
  try {
    disableNetwork();
    if (data.type === 'inspect') {
      inspectSqlite(data);
      return;
    }
    const entry = mount(data.snapshot);
    const values = data.stdin === '' ? [] : data.stdin.split(/\r\n?|\n/);
    let next = 0;
    runtime.setStdin({stdin:() => values[next++] ?? null});
    const finishOutput = connectOutput(currentId);
    runtime.globals.set('_atelier_entry',entry);
    runtime.globals.set('_atelier_root',root);
    runtime.globals.set('_atelier_folder',entry.slice(0,entry.lastIndexOf('/')));
    const programStarted = performance.now();
    const result = JSON.parse(runtime.runPython('_atelier_execute(_atelier_entry, _atelier_root, _atelier_folder)'));
    const programAndRenderMs = performance.now()-programStarted;
    const truncated = finishOutput();
    const exportStarted = performance.now();
    const artifacts = generatedFiles(data.snapshot);
    const graphics = matplotlibReady
      ? JSON.parse(runtime.runPython('_mpl_result()')) : {frames:[],warnings:[],renderMs:0};
    const figures = graphics.frames.map(({name,...frame}) => ({...frame,bytes:runtime.FS.readFile('/atelier-figures/' + name)}));
    const figureBytes = figures.reduce((sum,figure) => sum + figure.bytes.length,0);
    const {renderMs} = graphics;
    const programMs = Math.max(0,programAndRenderMs-renderMs);
    const artifactsMs = performance.now()-exportStarted;
    const transferBytes = figureBytes + artifacts.files.reduce((sum,file) => sum + file.bytes.length,0);
    const sentAt = performance.timeOrigin+performance.now();
    send({type:'result',id:currentId,truncated,programMs,artifactsMs,renderMs,figureBytes,
      transferBytes,sentAt,...result,...artifacts,figures,warnings:[...artifacts.warnings,...graphics.warnings]},
      [...artifacts.files,...figures].map(file => file.bytes.buffer));
  } catch (error) {
    send({type:'fault',id:currentId,message:String(error).trim().split('\n').at(-1).slice(0,1200)});
  }
};
