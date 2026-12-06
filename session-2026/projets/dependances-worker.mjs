import { manifest, plan, IncompatibleWheelError } from './dependances.mjs';

async function verifiedBytes(wheel) {
  const url = new URL('./vendor/externes/' + wheel.asset,import.meta.url);
  let response;
  try { response = await fetch(url,{redirect:'error'}); }
  catch { throw new Error(`${wheel.name} : téléchargement local indisponible.`); }
  if (!response.ok) throw new Error(`${wheel.name} : roue locale absente (HTTP ${response.status}).`);
  const bytes = await response.arrayBuffer();
  const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    byte=>byte.toString(16).padStart(2,'0')).join('');
  if (sha256 !== wheel.sha256 || bytes.byteLength !== wheel.bytes) throw new Error(`${wheel.name} : empreinte SHA-256 invalide.`);
  return bytes;
}

export async function loadExternal(runtime,profiles) {
  const packages = plan(manifest,profiles);
  if (!packages.length) return {packages:[],files:[]};
  if (runtime.version !== manifest.engine) throw new IncompatibleWheelError('Version de Pyodide incompatible avec le manifeste.');
  const bootstrap = manifest.bootstrap.map(name=>manifest.wheels[name]);
  const wheels = [...bootstrap,...packages];
  const buffers = await Promise.all(wheels.map(verifiedBytes));
  const folder = '/atelier-roues';
  const installer = '/atelier-installateur';
  runtime.FS.mkdir(folder);
  runtime.FS.mkdir(installer);
  try {
    const site = runtime.runPython('import sysconfig\nsysconfig.get_path("purelib")');
    for (const [index,wheel] of bootstrap.entries()) {
      runtime.unpackArchive(buffers[index],'zip',{extractDir:wheel.name === 'micropip' ? installer : site});
    }
    const paths = packages.map((wheel,index)=>{
      const path = `${folder}/${wheel.file}`;
      runtime.FS.writeFile(path,new Uint8Array(buffers[bootstrap.length+index]));
      return 'emfs:' + path;
    });
    runtime.globals.set('_atelier_wheels_json',JSON.stringify(paths));
    runtime.globals.set('_atelier_versions_json',JSON.stringify(Object.fromEntries(wheels.map(w=>[w.name,w.version]))));
    await runtime.runPythonAsync(`
import importlib as _atelier_importlib
import json as _atelier_json
import sys as _atelier_sys
from importlib.metadata import version as _atelier_version
_atelier_sys.path.insert(0, '${installer}')
try:
    _atelier_importlib.invalidate_caches()
    import micropip as _atelier_micropip
    await _atelier_micropip.install(_atelier_json.loads(_atelier_wheels_json), deps=False)
    for _pkg, _version in _atelier_json.loads(_atelier_versions_json).items():
        if _atelier_version(_pkg) != _version:
            raise RuntimeError(f"{_pkg}: version chargée inattendue")
finally:
    _atelier_sys.path.remove('${installer}')
    globals().pop('_atelier_micropip', None)
    for _module in list(_atelier_sys.modules):
        if _module == 'micropip' or _module.startswith('micropip.'):
            del _atelier_sys.modules[_module]
    globals().pop('_atelier_wheels_json', None)
    globals().pop('_atelier_versions_json', None)
`);
    return {packages:packages.map(({name,version,kind})=>({name,version,kind})),files:wheels.map(w=>w.file)};
  } finally {
    for (const wheel of packages) {
      const file = `${folder}/${wheel.file}`;
      if (runtime.FS.analyzePath(file).exists) runtime.FS.unlink(file);
    }
    runtime.FS.rmdir(folder);
    runtime.runPython("import shutil as _atelier_shutil; _atelier_shutil.rmtree('/atelier-installateur')");
  }
}
