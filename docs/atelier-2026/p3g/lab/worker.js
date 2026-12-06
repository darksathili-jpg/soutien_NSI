const wheel = 'sqlite3-1.0.0-cp312-cp312-pyodide_2024_0_wasm32.whl';
const sqliteHash = '43061928762b03482676a1e11dcef99a003148e59fe914b6a3e41180c382cfc3';

self.onmessage = async ({data}) => {
  const consoleLines = [];
  let phase = 'initialisation';
  const send = payload => self.postMessage({...payload,id:data.id});
  try {
    const indexURL = new URL('../../../../site/assets/python/', self.location).href;
    importScripts(new URL('pyodide.js', indexURL).href);
    const py = await loadPyodide({indexURL, jsglobals: Object.create(null)});
    if (py.version !== '0.27.7') throw Error('Version Python non qualifiée.');
    if (data.sql) {
      phase = 'chargement de SQLite';
      const response = await fetch(new URL('../../../../session-2026/projets/vendor/'+wheel, self.location));
      if (!response.ok) throw Error('Roue SQLite absente du paquet local.');
      const bytes = await response.arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest, octet => octet.toString(16).padStart(2, '0')).join('');
      if (hash !== sqliteHash) throw Error('Empreinte SQLite incorrecte.');
      py.unpackArchive(bytes, 'zip', {extractDir: '/sqlite-package'});
      py.runPython("import sys; sys.path.insert(0, '/sqlite-package'); import sqlite3");
    }
    phase = 'exécution';
    send({started: true});
    py.setStdout({batched: line => {
      if (consoleLines.length < 20) consoleLines.push(line.slice(0, 150));
    }});
    if (data.lab === 'references' || data.lab === 'rle') {
      const instrument = await fetch(new URL('observer.py', self.location));
      if (!instrument.ok) throw Error('Harnais d’identité indisponible.');
      py.runPython(await instrument.text());
    }
    if (data.trace && data.lab === 'rle') {
      const collector = await fetch(new URL('capture.py', self.location));
      if (!collector.ok) throw Error('Instrument de trace indisponible.');
      py.runPython(await collector.text());
    }
    py.globals.set('collecter', Boolean(data.trace));
    py.globals.set('guide_sql', Boolean(data.guide && data.step !== 4));
    py.globals.set('laboratoire', data.lab || '');
    py.globals.set('entree_json', JSON.stringify(data.inputs));
    py.globals.set('code_eleve', data.code);
    py.globals.set('base_programme', data.baseline ?? '');
    py.globals.set('support', data.support);
    const json = py.runPython(`
import ast
import json
from sys import version_info
def run():
    try:
        program = compile(code_eleve, "<programme>", "exec")
    except SyntaxError as error:
        return {"category":"syntaxe", "error":f"Ligne {error.lineno} : {error.msg}"}
    try:
        # Indicateur structurel limité : on neutralise les instructions pass,
        # sans tenter de décider l'équivalence sémantique.
        def structure(code):
            tree = ast.parse(code)
            for node in ast.walk(tree):
                for field, value in ast.iter_fields(node):
                    if isinstance(value, list):
                        setattr(node, field, [item for item in value if not isinstance(item, ast.Pass)])
            return ast.dump(tree)
        modification = structure(code_eleve) != structure(base_programme)
    except SyntaxError:
        modification = True
    observations = []
    for case_number, donnees in enumerate(json.loads(entree_json), 1):
        executions = []
        espace = {"donnees": donnees}
        try:
            exec(compile(support, "<support>", "exec"), espace)
            if "interroger" in espace:
                query = espace["interroger"]
                def recorded(sql):
                    result = query(sql)
                    reverse = query(sql, reverse=True)
                    executions.append(json.loads(json.dumps({**result, "inverse": reverse["lignes"], "typesInverse": reverse["types"]})))
                    return result
                espace["interroger"] = recorded
            trace = None
            if collecter and laboratoire == "rle":
                trace = capture_execution(program, espace, code_eleve)
            else:
                exec(program, espace)
            if laboratoire == "references":
                espace["resultat"] = observer(espace["transformer"], donnees["operation"], donnees["positions"])
                if collecter:
                    vue = espace["resultat"]
                    trace = {"version":1, "tronquee":False, "etats":[
                        {"source":"harnais", "phase":"Avant", "liens":vue["avant"], "ancien":vue["avant"][0][0]["instance"]},
                        {"source":"harnais", "phase":"Après", "liens":vue["apres"], "ancien":vue["avant"][0][0]["instance"]}]}
            if collecter and guide_sql and laboratoire == "sql" and case_number == 1:
                trace = espace["guider"](query)
        except Exception as error:
            import traceback
            frames = traceback.extract_tb(error.__traceback__)
            line = next((frame.lineno for frame in reversed(frames) if frame.filename == "<programme>"), None)
            return {"category":"exception", "error":f"Cas {case_number}, ligne {line or '?'} : {type(error).__name__}: {error}"}
        if "resultat" not in espace:
            return {"category":"format", "error":f"Cas {case_number} : la variable resultat est absente."}
        result = espace["resultat"]
        execution = types_rle(result) if laboratoire == "rle" else (executions[-1] if executions else None)
        output = {"result":result, "execution":execution}
        try:
            if len(json.dumps(output, allow_nan=False)) > 200000:
                raise ValueError("taille maximale dépassée")
        except (TypeError, ValueError, RecursionError) as error:
            return {"category":"format", "error":f"Cas {case_number} : {error}"}
        observations.append({**output, "trace":trace})
    return {"observations":observations, "modification":modification, "python":".".join(map(str, version_info[:3]))}
json.dumps(run(), ensure_ascii=False)
`);
    send({...JSON.parse(json),consoleLines,pyodide:py.version});
  } catch (error) {
    send({category:phase==='exécution'?'exception':'dependance',error:String(error).slice(-2000),phase,consoleLines});
  }
};
