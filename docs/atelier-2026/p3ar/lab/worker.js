const wheel = 'sqlite3-1.0.0-cp312-cp312-pyodide_2024_0_wasm32.whl';
const sqliteHash = '43061928762b03482676a1e11dcef99a003148e59fe914b6a3e41180c382cfc3';

self.onmessage = async ({data}) => {
  const consoleLines = [];
  let phase = 'initialisation';
  try {
    const indexURL = new URL('../../../../site/assets/python/', self.location).href;
    importScripts(new URL('pyodide.js', indexURL).href);
    const py = await loadPyodide({indexURL, jsglobals: Object.create(null)});
    if (py.version !== '0.27.7') throw Error('Version Python non qualifiée.');
    if (data.sql) {
      phase = 'chargement de SQLite';
      const response = await fetch(new URL(wheel, self.location));
      if (!response.ok) throw Error('Roue SQLite absente. Exécuter prepare.py avant le service local.');
      const bytes = await response.arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest, octet => octet.toString(16).padStart(2, '0')).join('');
      if (hash !== sqliteHash) throw Error('Empreinte SQLite incorrecte.');
      py.unpackArchive(bytes, 'zip', {extractDir: '/sqlite-package'});
      py.runPython("import sys; sys.path.insert(0, '/sqlite-package'); import sqlite3");
    }
    phase = 'exécution';
    self.postMessage({started: true});
    py.setStdout({batched: line => {
      if (consoleLines.length < 20) consoleLines.push(line.slice(0, 150));
    }});
    py.globals.set('entree_json', JSON.stringify(data.input));
    py.globals.set('code_eleve', data.code);
    py.globals.set('support', data.support);
    const json = py.runPython(`
import json
donnees = json.loads(entree_json)
espace = {"donnees": donnees}
exec(compile(support, "<support>", "exec"), espace)
exec(compile(code_eleve, "<programme>", "exec"), espace)
json.dumps(espace["resultat"], ensure_ascii=False, allow_nan=False)
`);
    if (json.length > 200000) throw Error('Le résultat dépasse la taille maximale.');
    self.postMessage({result: JSON.parse(json), consoleLines, python: py.version});
  } catch (error) {
    self.postMessage({error: String(error).slice(-2000), phase, consoleLines});
  }
};
