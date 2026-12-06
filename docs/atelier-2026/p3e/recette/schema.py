"""Validation JSON Schema des deux formats PACO."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator

base = Path(__file__).resolve().parent.parent
load = lambda file: json.loads((base / file).read_bytes())
schema = load("paco-v1.schema.json")
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
for file in ("lab/questions-v1.json", "recette/carnet-synthetique.json"):
    validator.validate(load(file))
    print(f"PASS {file}")
