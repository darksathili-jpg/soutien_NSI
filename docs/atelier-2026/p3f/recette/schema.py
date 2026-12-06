"""Construire ou valider le schéma versionné à partir du format P3-E et du catalogue."""
import json
from pathlib import Path
import sys

base = Path(__file__).resolve().parents[1]
load = lambda file: json.loads(file.read_bytes())
path = base / "paco-v1.schema.json"
schema = load(base.parent / "p3e/paco-v1.schema.json")
questions = load(base / "lab/questions-v1.json")["questions"]
schema["oneOf"][0]["properties"]["questions"]["items"]["properties"]["observation"] = {"type": "boolean"}
entry = schema["oneOf"][1]["properties"]["entrees"]["items"]
context = entry["properties"]["contexte"]

def obj(fields):
    return {"type": "object", "properties": fields, "required": list(fields), "additionalProperties": False}

def when(properties, **then):
    return {"if": {"properties": properties}, "then": {"properties": then}}

def const(value):
    return {"const": value}

text = {"type": "string"}
integer = {"type": "integer", "minimum": 1}
entry["properties"]["texte"]["pattern"] = r"\S"
source_fields = {
    "python": {"ligne": {**integer, "maximum": 100000}, "fonction": text, "variables": {"type": "object"}},
    "harnais": {"liens": {"type": "array", "minItems": 3, "maxItems": 3,
                         "items": {"type": "array", "maxItems": 20,
                                   "items": obj({"instance": {**integer, "maximum": 100}, "x": {"type": "number"}})}},
                "ancien": {**integer, "maximum": 100}},
    "sqlite-guide": {"requete": text, "colonnes": {"type": "array", "items": text},
                     "lignes": {"type": "array", "items": {"type": "array", "items": {"type": ["string", "number", "null"]}}}},
}
entry["properties"]["instantane"] = obj({
    "version": const(1), "extrait": {**text, "maxLength": 1000},
    "etat": {"oneOf": [obj({"source": const(source), "phase": text, **fields})
                      for source, fields in source_fields.items()]},
})
sources = {"rle": "python", "references": "harnais", "sql": "sqlite-guide"}
for lab, source in sources.items():
    entry["allOf"].append(when({"contexte": {"properties": {"laboratoire": const(lab)}}},
                               instantane={"properties": {"etat": {"properties": {"source": const(source)}}}}))
entry["allOf"] += [
    {"if": {"required": ["instantane"]}, "then": {"properties": {"type": const("annotation")}}},
    when({"type": const("observation")}, contexte={"properties": {"essai": text}}),
    when({"type": const("annotation")}, contexte={"properties": {"etat": {"type": "integer"}}}),
    when({"type": {"not": const("annotation")}}, contexte={"properties": {"etat": const(None)}}),
    when({"type": {"not": {"enum": ["preparation", "autoevaluation", "appreciation"]}}},
         contexte={"properties": {"question": const(None)}}),
    {"if": {"required": ["instantane"], "properties": {"contexte": {"properties": {"laboratoire": const("sql")}}}},
     "then": {"properties": {"contexte": {"properties": {"contrat": const("initial")}}}}},
]
context["allOf"] = [
    when({"cas": {"type": "integer"}}, essai=text),
    when({"etat": {"type": "integer"}}, cas={"type": "integer"}),
    when({"question": {"enum": [q["id"] for q in questions
                          if q.get("observation") or q["id"].endswith("-observation")]}}, cas={"type": "integer"}),
]
for lab in sources:
    for contract in ("initial", "transfert"):
        ids = [q["id"] for q in questions if q["laboratoire"] == lab and contract in q["contrats"]]
        condition = {"type": {"enum": ["preparation", "autoevaluation", "appreciation"]},
                     "contexte": {"properties": {"laboratoire": const(lab), "contrat": const(contract)}}}
        entry["allOf"].append(when(condition, contexte={"properties": {"question": {"enum": ids}}}))

if "--write" in sys.argv:
    path.write_text(json.dumps(schema, ensure_ascii=False, indent=2) + "\n")
else:
    from jsonschema import Draft202012Validator
    assert load(path) == schema
    validator = Draft202012Validator(schema)
    validator.check_schema(schema)
    for file in [base / "lab/questions-v1.json", *map(Path, sys.argv[1:])]:
        validator.validate(load(file))
        print("PASS", file.name)
