"""Contrôler le schéma versionné sur les données du véritable moteur."""
import json
from pathlib import Path
import sys
from jsonschema import Draft202012Validator

schema = json.loads((Path(__file__).resolve().parents[1] / "trace-v1.schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
records = json.loads(Path(sys.argv[1]).read_text())
for item in records:
    validator.validate(item["trace"])
assert not validator.is_valid({"version":1,"etats":[{"source":"simulation","phase":"fausse provenance"}],"tronquee":False})
print(f"PASS {len(records)} traces authentiques et rejet d’une provenance inconnue.")
