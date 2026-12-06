"""Contrôler et extraire les douze vignettes officielles sans rééchantillonnage."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile

from PIL import Image

DIRECTIONS = ("face", "gauche", "droite", "dos")
POSES = ("pas-a", "repos", "pas-b")
CELL = 362


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_image(path, size, mode, formats):
    with Image.open(path) as source:
        if source.format not in formats or source.size != size or (mode and source.mode != mode):
            raise ValueError(f"{path.name} doit être au format {formats} en {size[0]} × {size[1]}" +
                             (f" en mode {mode}." if mode else "."))
        return source.copy(), source.format


def extract(sheet_path, reference_path, output):
    sheet, _ = read_image(sheet_path, (1086, 1448), "RGBA", ("PNG",))
    _, reference_format = read_image(reference_path, (1152, 1536), "RGB", ("PNG", "WEBP"))
    reference_name = "8493.webp" if reference_format == "WEBP" else "8493.png"
    manifest = {
        "version": 1,
        "originaux": {
            "8494.png": {"sha256": sha(sheet_path), "dimensions": [1086, 1448]},
            reference_name: {"sha256": sha(reference_path), "dimensions": [1152, 1536],
                             "nom_transmis": reference_path.name, "format": reference_format},
        },
        "sprites": [],
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        stage = Path(tmp) / output.name
        stage.mkdir()
        (stage / "8494.png").write_bytes(sheet_path.read_bytes())
        (stage / reference_name).write_bytes(reference_path.read_bytes())
        for row, direction in enumerate(DIRECTIONS):
            for col, pose in enumerate(POSES):
                x, y = col * CELL, row * CELL
                cell = (x, y, x + CELL, y + CELL)
                pixels = sheet.crop(cell)
                alpha = pixels.getchannel("A")
                raw_box = alpha.getbbox()
                box = alpha.point(lambda value: 255 if value >= 8 else 0).getbbox()
                if not box or box[0] == 0 or box[1] == 0 or box[2] == CELL or box[3] == CELL:
                    raise ValueError(f"Cellule {direction}/{pose} vide ou silhouette au bord. "
                                     "Vérifier ses limites sur l’original.")
                name = f"{direction}-{pose}.png"
                target = stage / name
                pixels.save(target)
                if read_image(target, (CELL, CELL), "RGBA", ("PNG",))[0].tobytes() != pixels.tobytes():
                    raise ValueError(f"Pixels modifiés dans {name}.")
                manifest["sprites"].append({
                    "fichier": name, "direction": direction, "pose": pose,
                    "rectangle_source": list(cell), "boite_alpha_locale_seuil_8": list(box),
                    "boite_alpha_locale_non_nulle": list(raw_box),
                    "ancrage": {"x": (box[0] + box[2] - 1) / 2, "y": box[3] - 1,
                                 "methode": "centre de la boîte alpha ≥ 8, dernière ligne opaque"},
                    "sha256": sha(target),
                })
        (stage / "manifeste.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        if output.exists():
            raise FileExistsError(f"Le dossier {output} contient déjà une extraction.")
        stage.rename(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("planche", type=Path)
    parser.add_argument("reference", type=Path)
    parser.add_argument("sortie", type=Path)
    args = parser.parse_args()
    extract(args.planche, args.reference, args.sortie)
