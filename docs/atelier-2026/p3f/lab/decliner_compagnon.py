"""Construire les attitudes depuis les calques du SVG autorisé."""
import hashlib
from pathlib import Path
import re

root = Path(__file__).resolve().parent
raw = (root / "microalbert.svg").read_bytes()
fingerprint = hashlib.sha1(f"blob {len(raw)}\0".encode() + raw, usedforsecurity=False).hexdigest()
assert fingerprint == "abc2119800a55ad7e5bc6d21dc2b2819e1c2c516"
original = raw.decode()

# Déplacements légers, en unités du dessin. Les contours, vêtements et couleurs
# de l'original restent identiques. La bouche s'articule autour de y = 576.
expressions = {
    "reflechir": ((-6, -4), (-3, -9), (0, 0), .13),
    "verifier": ((0, 0), (0, -5), (0, -5), .43),
    "questionner": ((3, 0), (0, -12), (0, 0), .23),
    "experimenter": ((4, 3), (0, -5), (0, -8), .19),
    "expliquer": ((0, -1), (0, -5), (0, -6), .64),
}

for attitude, (pupil, right, left, mouth) in expressions.items():
    text = original.replace("reconstruction frontale d’après A01", f"attitude pédagogique {attitude}", 1)
    for name, shift in (("pupil-right", pupil), ("pupil-left", pupil),
                        ("brow-right", right), ("brow-left", left)):
        text, count = re.subn(rf'(<g id="{name}"[^>]+)>', rf'\1 transform="translate({shift[0]} {shift[1]})">', text)
        assert count == 1
    text = text.replace("translate(0 472.32) scale(1 .18)", f"translate(0 {576 * (1 - mouth):.3f}) scale(1 {mouth})")
    (root / f"microalbert-{attitude}.svg").write_text(text)
