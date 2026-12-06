import manifest from './vendor/externes/manifest-v1.json' with {type:'json'};

export { manifest };

export class IncompatibleWheelError extends Error {}

export function plan(catalog,profiles) {
  if (catalog.schema !== 1 || catalog.engine !== '0.27.7') throw new IncompatibleWheelError('Manifeste incompatible avec Pyodide.');
  const result = new Map(), visiting = new Set();
  function visit(name) {
    if (result.has(name)) return;
    if (visiting.has(name)) throw new Error(`Cycle de dépendances : ${name}.`);
    const wheel = Object.hasOwn(catalog.wheels,name) && catalog.wheels[name];
    if (!wheel) throw new Error(`Dépendance ${name} absente du manifeste.`);
    const tag = wheel.kind === 'pure' ? /-none-any\.whl$/ : wheel.kind === 'wasm'
      ? /-cp312-(?:cp312|abi3)-pyodide_2024_0_wasm32\.whl$/ : null;
    if (!tag?.test(wheel.file)) throw new IncompatibleWheelError(`Roue incompatible : ${name}.`);
    if (wheel.name !== name || !/^[\w.]+(?:-[\w.]+)+\.whl$/.test(wheel.file) ||
        ![wheel.file,`../matplotlib/${wheel.file}`].includes(wheel.asset) ||
        !/^[a-f0-9]{64}$/.test(wheel.sha256) || !Number.isSafeInteger(wheel.bytes) || wheel.bytes < 1 ||
        wheel.bytes > 32*1024**2 || !wheel.licenses?.length) throw new Error(`Manifeste invalide : ${name}.`);
    visiting.add(name);
    wheel.requires.forEach(visit);
    visiting.delete(name);
    result.set(name,wheel);
  }
  for (const profile of profiles) {
    if (!Object.hasOwn(catalog.profiles,profile)) throw new Error(`Profil non autorisé : ${profile}.`);
    catalog.profiles[profile].roots.forEach(visit);
  }
  return [...result.values()];
}

export function detectProfiles(sources) {
  // Les imports indirects ou construits à l’exécution se sélectionnent explicitement.
  const modules = new Set();
  for (const source of sources) {
    for (const match of source.matchAll(/^\s*(?:from\s+([\w.]+)\s+import\b|import\s+([^#;\r\n]+))/gm)) {
      for (const part of (match[1] ?? match[2]).split(',')) modules.add(part.trim().split(/[.\s]/)[0]);
    }
  }
  return Object.entries(manifest.profiles).filter(([,profile])=>profile.imports.some(name=>modules.has(name))).map(([name])=>name);
}
