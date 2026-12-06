"""Contrôler les originaux dans l'espace privé et publier seulement le bilan."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

root = Path(sys.argv[1])
inventory = json.loads((root / "inventaire.json").read_bytes())
files = [file for subject in inventory["subjects"] for file in subject["files"]]
with zipfile.ZipFile(root / "originaux-retenus.zip") as archive:
    assert len(files) == len(set(archive.namelist())) == 79
    for file in files:
        assert hashlib.sha256(archive.read(file["path"])).hexdigest() == file["sha256"]
print(json.dumps({"originaux_verifies": len(files), "divergences": 0}))
