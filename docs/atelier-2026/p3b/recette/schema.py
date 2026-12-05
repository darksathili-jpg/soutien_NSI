"""Vérifier le contrat Diagnostic v1 sur les onze catégories générées."""
import json
from pathlib import Path
import subprocess

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
schema = json.loads((ROOT / "diagnostic-v1.schema.json").read_text())
Draft202012Validator.check_schema(schema)
js = """
import {diagnostic,categories} from './lab/diagnostic.mjs';
console.log(JSON.stringify(Object.keys(categories).map(code=>diagnostic(code,'Exemple',null))));
"""
samples = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e", js], cwd=ROOT, text=True))
assert {item["code"] for item in samples} == set(schema["properties"]["code"]["enum"])
validator = Draft202012Validator(schema)
for sample in samples:
    validator.validate(sample)
    invalid = {name: value for name, value in sample.items() if name != "portee"}
    assert not validator.is_valid(invalid)
print(f"PASS : {len(samples)} catégories et rejet de la portée manquante.")
