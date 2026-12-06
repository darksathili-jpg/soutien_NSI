"""Construire un ZIP déterministe de l’atelier 2026 et de ses dépendances locales."""
import argparse
import hashlib
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[3]
LAB = Path("docs/atelier-2026/p3g/lab")
FILES = [
    "site/assets/python", "site/assets/licences", "site/assets/favicon.png",
    "site/assets/bricolage.woff2", "site/assets/inter.woff2", "site/assets/plex-mono.woff2",
    "session-2026", str(LAB),
]
GUIDE = r"""# Atelier NSI 2026 · Prévisualisation P3-G

Extraire l’intégralité de l’archive. Sous Windows, lancer
`session-2026/DEMARRER.cmd`. Depuis PowerShell, on peut aussi lancer :

    py -3 .\session-2026\servir.py --ouvrir

Sur les autres systèmes :

    python3 session-2026/servir.py

Ouvrir http://127.0.0.1:3938/session-2026/missions/ dans un navigateur récent.
Les programmes, le moteur, les polices et l’éditeur sont dans le paquet.
Le fichier index.html donne les instructions en cas d’ouverture directe.
L’origine dépend du port et de l’adresse. Exporter le profil avant de changer
d’origine ou de navigateur.
"""

def tracked_files():
    raw = subprocess.check_output(["git", "ls-files", "-z", "--", *FILES], cwd=ROOT)
    return {Path(name) for name in raw.decode().split("\0") if name}


def zip_member(archive, name, data):
    info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)


def package(output):
    paths = tracked_files() | {LAB / "editor.js"}
    entries = {path.as_posix(): (ROOT / path).read_bytes() for path in paths}
    entries["LISEZ-MOI.md"] = GUIDE.encode()
    entries["index.html"] = (
        '<!doctype html><meta charset="utf-8"><title>Atelier NSI 2026</title>'
        '<main><h1>Atelier NSI 2026</h1><p>Extrayez le ZIP. Sous Windows, lancez '
        '<code>session-2026/DEMARRER.cmd</code>. Sinon, lancez '
        '<code>python3 session-2026/servir.py</code>.</p>'
        '<p><a href="http://127.0.0.1:3938/session-2026/missions/">Ouvrir le catalogue sur le serveur local</a></p></main>'
    ).encode()
    sums = "".join(f"{hashlib.sha256(data).hexdigest()}  {name}\n"
                   for name, data in sorted(entries.items()))
    entries["SHA256SUMS"] = sums.encode()
    with ZipFile(output, "w") as archive:
        for name, data in sorted(entries.items()):
            zip_member(archive, name, data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    package(parser.parse_args().output)
