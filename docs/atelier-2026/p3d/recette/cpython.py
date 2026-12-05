"""Exécute le même contrat d'entrée/sortie dans CPython, avec base SQLite neuve par requête."""
import json
from pathlib import Path
import sqlite3
import sys

lab = Path(__file__).resolve().parents[1] / "lab"
support = (lab / "sql-support.py").read_text()
observer = {}
exec((lab / "observer.py").read_text(), observer)
def execute(job, data):
    namespace = {"donnees": data}
    execution = None
    if job["lab"] == "sql":
        exec(support, namespace)
        query = namespace["interroger"]

        def record(sql):
            nonlocal execution
            result = query(sql)
            reverse = query(sql, reverse=True)
            execution = {**result, "inverse": reverse["lignes"], "typesInverse": reverse["types"]}
            return result
        namespace["interroger"] = record
    exec(job["code"], namespace)
    result = (observer["observer"](namespace["transformer"], data["operation"], data["positions"])
              if job["lab"] == "references" else namespace["resultat"])
    if job["lab"] == "rle":
        execution = observer["types_rle"](result)
    return {"result": result, "execution": execution}


jobs = json.load(sys.stdin)
print(json.dumps({"sqlite": sqlite3.sqlite_version, "resultats": [
    [execute(job, data) for data in job["inputs"]] for job in jobs]}))
