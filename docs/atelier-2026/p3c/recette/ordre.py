"""Observer l'effet du pragma SQLite sur les mêmes données synthétiques."""
import json
from pathlib import Path

lab = Path(__file__).resolve().parents[1] / "lab"
inputs = {"objets":[["A","science"]],"emprunts":[["E2","A",8],["E3","A",8],["E5","A",10]]}
scope = {"donnees":inputs}
exec((lab / "sql-support.py").read_text(), scope)
query = "SELECT code, jour FROM emprunts"
run = scope["interroger"]
normal = run(query)
reverse = run(query,reverse=True)
ordered = run(query+" ORDER BY jour, code",reverse=True)
assert reverse["lignes"] == list(reversed(normal["lignes"]))
assert ordered["lignes"] == normal["lignes"]
print(json.dumps({"sqlite":normal["sqlite"],"normal":normal["lignes"],
                  "inverse":reverse["lignes"],"tri_explicite":ordered["lignes"]},indent=2))
