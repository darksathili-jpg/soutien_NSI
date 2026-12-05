"""Préparer la roue exacte de P2-C. Réseau optionnel, avant l'usage des laboratoires."""
import argparse
import hashlib
from pathlib import Path
import urllib.request

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--wheel", type=Path, help="copie locale de la roue P2-C")
args = parser.parse_args()
name = "sqlite3-1.0.0-cp312-cp312-pyodide_2024_0_wasm32.whl"
expected = "43061928762b03482676a1e11dcef99a003148e59fe914b6a3e41180c382cfc3"
if args.wheel:
    data = args.wheel.read_bytes()
else:
    url = f"https://cdn.jsdelivr.net/pyodide/v0.27.7/full/{name}"
    with urllib.request.urlopen(url, timeout=30) as response:
        data = response.read(563077)
if hashlib.sha256(data).hexdigest() != expected:
    raise SystemExit("Empreinte inattendue. Aucune roue installée.")
Path(__file__).with_name(name).write_bytes(data)
print("Roue SQLite P2-C vérifiée et prête pour le service local.")
