"""Contrôler le schéma et les règles qui s'appliquent à l'ensemble d'une situation."""
import copy
import csv
import json
from pathlib import Path
import unittest

from jsonschema import Draft202012Validator, ValidationError

ROOT = Path(__file__).resolve().parent
SCHEMA = json.loads((ROOT / "pedagogie.schema.json").read_text())
EXAMPLES = json.loads((ROOT / "exemples.json").read_text())
with (ROOT / "capacites.psv").open() as stream:
    CAPACITIES = {row["code"] for row in csv.DictReader(stream, delimiter="|")}


def validate(situation):
    Draft202012Validator(SCHEMA).validate(situation)
    ids = set()
    for question in situation["questions"]:
        number = question["id"]
        if number in ids:
            raise ValueError(f"Question dupliquée {number}")
        ids.add(number)
        if set(question["capacites"]) - CAPACITIES:
            raise ValueError("Capacité inconnue")
        if situation["diffusion"] == "synthetique" and (
                question["source"]["nature"] == "reference_privee" or "correction_privee" in question):
            raise ValueError("Référence privée dans une situation distribuable")
        aids = [aid["niveau"] for aid in question.get("aides", [])]
        if aids != sorted(set(aids)):
            raise ValueError("Ordre ou unicité des aides")


class Tests(unittest.TestCase):
    def test_examples(self):
        Draft202012Validator.check_schema(SCHEMA)
        for example in EXAMPLES:
            with self.subTest(id=example["id"]):
                validate(example)

    def test_bad_values(self):
        for bad in [
            {"modes": ["public"]}, {"capacites": ["T-ABSENT"]},
            {"source": {"nature": "reference_privee", "reference": "prive:exo", "pages": [2], "sha256": "a" * 64}},
            {"correction_privee": {"reference": "prive:exo", "demande_explicite": True, "modes": ["apprentissage"]}},
            {"aides": [{"niveau": 4, "texte": "Test", "demande_explicite": True, "modes": ["entrainement"]}]},
            {"aides": [{"niveau": 2, "texte": "Test", "demande_explicite": True, "modes": ["simulation"]}]},
        ]:
            with self.subTest(bad=bad):
                example = copy.deepcopy(EXAMPLES[0])
                example["questions"][0].update(bad)
                with self.assertRaises((ValueError, ValidationError)):
                    validate(example)

    def test_duplicate_question(self):
        example = copy.deepcopy(EXAMPLES[0])
        example["questions"].append(example["questions"][0])
        with self.assertRaises(ValueError):
            validate(example)


if __name__ == "__main__":
    unittest.main(verbosity=2)
