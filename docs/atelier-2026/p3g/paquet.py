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
GUIDE = """# Atelier NSI 2026 · Prévisualisation P3-G

Extraire cette archive, ouvrir un terminal dans le dossier extrait et lancer :

    python3 -m http.server 3938 --bind 127.0.0.1

Ouvrir http://127.0.0.1:3938/session-2026/ dans Chromium. Les trois missions et le
gestionnaire de projets s'ouvrent depuis ce portail. Le moteur, les polices et
l'éditeur sont déjà fournis. Le navigateur doit autoriser le stockage local.
L'origine dépend du port et de l'adresse. Exporter le profil avant de changer
d'origine ou de navigateur. Les ressources d'apprentissage sont synthétiques.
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
        '<main><a href="session-2026/">Ouvrir la session 2026</a></main>'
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
