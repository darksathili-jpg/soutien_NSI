"""Contrôler la structure et les références des corrections synthétiques."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parents[1]
schema = json.loads((root / "correction-v1.schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
seen = set()
for file in sorted((root / "lab/solutions").glob("*.json")):
    data = json.loads(file.read_text())
    validator.validate(data)
    key = data["laboratoire"], data["phase"]
    assert key not in seen
    seen.add(key)
    assert file.stem == key[0] + ("-transfert" if key[1] == "transfert" else "")
    for entry in data["variantes"]:
        src = file.with_name(entry["programme"])
        compile(src.read_text(), src.name, "exec")
    invalid = {**data, "variantes": [{"titre":"Chemin invalide","programme":"../origine.py"}]}
    assert not validator.is_valid(invalid)
assert len(seen) == 6
print("PASS six dossiers, liaisons et compilation, rejet d’un chemin extérieur.")
