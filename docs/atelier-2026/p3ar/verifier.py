"""Validation 1.1 des situations synthétiques et exécution des oracles versionnés."""
import argparse
import copy
import csv
import json
from pathlib import Path
import re
import unittest

from jsonschema import Draft202012Validator, ValidationError

ROOT = Path(__file__).resolve().parent
SCHEMA = json.loads((ROOT / "pedagogie.schema.json").read_text())
CONTRACTS = json.loads((ROOT / "contrats-v1.json").read_text())
EXAMPLES = json.loads((ROOT / "exemples.json").read_text())
LABS = {"references", "rle", "sql"}
SOURCES = {f"lab/{name}.py" for name in LABS}
REFERENCES = {"../p3a/INSTITUTION.md", "../p3a/SCIENCES.md"}
PRIVATE_MARKER = re.compile(r"(?:prive:|originaux-retenus|/workspace/|extrait_brut_pdftotext)", re.I)
with (ROOT / "../p3a/capacites.psv").open() as source:
    CAPACITIES = {row["code"] for row in csv.DictReader(source, delimiter="|")}


def check_modes(child, parent):
    if not set(child["modes"]) <= set(parent["modes"]):
        raise ValueError("Visibilité incompatible avec le parent")


def validate_catalogue(situations, private_refs=frozenset()):
    ids = set()
    for situation in situations:
        Draft202012Validator(SCHEMA).validate(situation)
        if situation["id"] in ids:
            raise ValueError("Identifiant de situation dupliqué")
        ids.add(situation["id"])
        is_private = situation["diffusion"] == "privee"
        if is_private and not private_refs:
            raise ValueError("Situation privée hors périmètre")
        if not is_private and PRIVATE_MARKER.search(json.dumps(situation, ensure_ascii=False)):
            raise ValueError("Marqueur privé dans un paquet synthétique")
        if any(ref not in REFERENCES or not (ROOT / ref).is_file() for ref in situation["references"]):
            raise ValueError("Référence de référentiel inconnue")
        if [q["id"] for q in situation["questions"]] != list(range(1, len(situation["questions"]) + 1)):
            raise ValueError("Questions attendues dans l’ordre et sans doublon")
        for q in situation["questions"]:
            source = q["source"]
            if source["nature"] == "reference_privee":
                if not is_private or source["reference"] not in private_refs:
                    raise ValueError("Référence privée hors contrat")
            elif source["reference"] not in SOURCES or not (ROOT / source["reference"]).is_file():
                raise ValueError("Source synthétique inconnue")
            if set(q["capacites"]) - CAPACITIES:
                raise ValueError("Capacité inconnue")
            levels = [aid["niveau"] for aid in q.get("aides", [])]
            if levels != sorted(set(levels)):
                raise ValueError("Niveaux d’aide en doublon ou désordonnés")
            for key in ("laboratoire", "correction_privee", "correction_synthetique"):
                if key in q:
                    check_modes(q[key], q)
            if "correction_privee" in q and (not is_private or q["correction_privee"]["reference"] not in private_refs):
                raise ValueError("Correction privée absente du registre ou hors périmètre")
            if ("simulation" in q["modes"]) != ("source_simulation" in q):
                raise ValueError("La simulation requiert une consigne séparée")
            if "source_simulation" in q and (is_private or not (ROOT / q["source_simulation"]).is_file()):
                raise ValueError("Consigne de simulation indisponible ou privée")
            if "correction_synthetique" in q and is_private:
                raise ValueError("Extraire la correction distribuable dans une situation synthétique séparée")
            lab = q.get("laboratoire", {}).get("id")
            if lab is not None and (lab not in LABS or source["reference"] != f"lab/{lab}.py"):
                raise ValueError("Laboratoire inconnu ou incohérent")
            tests = {}
            for entry in q.get("tests", []):
                check_modes(entry, q)
                if entry["id"] in tests:
                    raise ValueError("Identifiant de test dupliqué")
                tests[entry["id"]] = entry
                if entry["type"] == "automatique":
                    case = CONTRACTS["cas"].get(entry["oracle"]["cas"])
                    if not case or case["laboratoire"] != lab or not case["attendu"]:
                        raise ValueError("Oracle absent ou incompatible")
            for aid in q.get("aides", []):
                check_modes(aid, q)
            for diag in q.get("diagnostics", []):
                anchor = tests.get(diag["test"])
                if not anchor or anchor["type"] != "automatique":
                    raise ValueError("Diagnostic sans observation automatique correspondante")
                check_modes(diag, anchor)


def simulation(situations):
    validate_catalogue(situations)
    return [{"id": s["id"], "titre": s["titre"],
             "questions": [{"id": q["id"], "support": q["source_simulation"]}
                           for q in s["questions"] if "simulation" in q["modes"]]}
            for s in situations if any("simulation" in q["modes"] for q in s["questions"])]


def execute_case(case):
    scope = {"donnees": copy.deepcopy(case["donnees"])}
    lab = case["laboratoire"]
    if lab == "sql":
        path = ROOT / "lab/sql-support.py"
        exec(compile(path.read_text(), path.name, "exec"), scope)
    path = ROOT / f"lab/{lab}.py"
    exec(compile(path.read_text(), path.name, "exec"), scope)
    return json.loads(json.dumps(scope["resultat"]))


class Validation(unittest.TestCase):
    def test_examples(self):
        Draft202012Validator.check_schema(SCHEMA)
        validate_catalogue(EXAMPLES)

    def test_oracles(self):
        self.assertEqual(CONTRACTS["version"], 1)
        for key, case in CONTRACTS["cas"].items():
            with self.subTest(case=key):
                actual = execute_case(case)
                self.assertEqual({name: actual[name] for name in case["attendu"]}, case["attendu"])

    def test_bad_values(self):
        edits = [
            {"modes": ["simulation"]},
            {"modes": ["entrainement"]},
            {"capacites": ["T-ABSENT"]},
            {"source": {"nature": "synthetique", "reference": "../orig.py"}},
            {"contrat": "Voir prive:correction"},
            {"laboratoire": {"id": "sql", "modes": ["apprentissage"]}},
            {"correction_privee": {"reference": "prive:exo", "demande_explicite": True, "modes": ["apprentissage"]}},
            {"tests": [{"id":"t","categorie":"frontiere","type":"automatique","consigne":"Texte","modes":["apprentissage"]}]},
            {"tests": [{"id":"t","categorie":"frontiere","type":"automatique","consigne":"Texte","modes":["apprentissage"],"oracle":{"contrat":"contrats-v1.json","cas":"jointure-vide"}}]},
            {"diagnostics": [{"observation":"x","limite":"x","suite":"x","test":"absent","modes":["apprentissage"]}]},
            {"diagnostics": [{"observation":"x","limite":"x","suite":"x","test":"execution","modes":["entrainement"]}]},
        ]
        for change in edits:
            sample = copy.deepcopy(EXAMPLES[0])
            sample["questions"][0].update(change)
            with self.subTest(change=change), self.assertRaises((ValueError, ValidationError)):
                validate_catalogue([sample])

    def test_ids(self):
        with self.assertRaises(ValueError):
            validate_catalogue([EXAMPLES[0], EXAMPLES[0]])
        sample = copy.deepcopy(EXAMPLES[0])
        sample["questions"] *= 2
        with self.assertRaises(ValueError):
            validate_catalogue([sample])

    def test_simulation_projection(self):
        sample = copy.deepcopy(EXAMPLES[0])
        sample["questions"][0]["modes"].append("simulation")
        with self.assertRaises(ValueError):
            simulation([sample])
        sample["questions"][0]["source_simulation"] = "simulation/trace.md"
        projection = simulation([sample])
        self.assertEqual(projection[0]["questions"], [{"id": 1, "support": "simulation/trace.md"}])
        sample["questions"][0]["source_simulation"] = "lab/rle.py"
        with self.assertRaises(ValidationError):
            simulation([sample])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--simulation", action="store_true", help="afficher la projection JSON de simulation")
    args = parser.parse_args()
    if args.simulation:
        print(json.dumps(simulation(EXAMPLES), ensure_ascii=False, indent=2))
    else:
        unittest.main(argv=[__file__], verbosity=2)
