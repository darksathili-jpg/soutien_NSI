# Revue P3-F-R · MicroAlbert

Base locale `4cd9c76f3b9cfed0dcb16f86a296b725459a19e9`. Base publique `aca967b259ae2d9cb5f63bc3928b725027ff5877`. Les contrôles portent sur l’archive transmise, les fichiers extraits et le véritable atelier sous Chromium.

| Barrière | Statut | Preuve |
|---|---|---|
| RF01 | PASS | [Empreintes et formats](MICROALBERT.md), vérifiés avant intégration. Le second fichier est un WebP RGB portant une extension PNG dans l’archive. |
| RF02 | PASS | Les douze cellules sont identiques aux pixels RGBA source, y compris les valeurs alpha faibles. [Manifeste](lab/microalbert/manifeste.json) et [reproducteur](sprites/extraire.py). |
| RF03 | PASS | SVG historique et variantes retirés de l’arborescence active. Les cinq espaces chargent le même sprite PNG officiel. [Recette](recette/p3fr/fidelite.json) |
| RF04 | PASS | Contrôle d’identité des pixels sous Pillow et Chromium, et inspection agrandie du visage, des cheveux, du costume et des appuis. [Comparaison](recette/p3fr/comparaison.png) |
| RF05 | PARTIEL | Direction Comics proposée, trames périphériques contrôlées et illustrations scientifiques maintenues. Validation artistique indépendante attendue. [Design system](DESIGN.md) |
| RF06 | PASS | Compagnon en flux dans cinq espaces, pose au repos, textes contextualisés et aucune superposition observée avec l’éditeur, les commandes ou les résultats. [Recette](recette/p3fr/fidelite.json) |
| RF07 | PARTIEL | Les trois thèmes ont été inspectés, avec projection sur fonds clairs. Appréciation artistique indépendante attendue. [Clair](recette/p3fr/microalbert-clair.jpg) · [Sombre](recette/p3fr/microalbert-sombre.jpg) · [Vidéoprojecteur](recette/p3fr/microalbert-projecteur.jpg) |
| RF08 | PASS | À 1 280 × 720, le cadre mesuré à 660 × 338 px reste identique à la base P3-F. Redimensionnement vérifié au clavier. [Studio](recette/p3fr/studio.jpg) |
| RF09 | PASS | Cinq résolutions et trois thèmes, zoom natif à 200 % et reflow. [Matrice](recette/p3fr/interface.json) · [Zoom](recette/p3fr/zoom.json) |
| RF10 | PASS | Contrôles clavier, contrastes et axe-core dans les quinze configurations. Alternatives textuelles des graphes préservées. [Contrastes](recette/p3fr/contrastes.json) |
| RF11 | PASS | Neuf références conformes et 22 mutants détectés dans les deux moteurs. [Chromium](recette/p3fr/chromium-corpus.json) · [CPython](recette/p3fr/cpython.json) |
| RF12 | PASS | Parcours avec transfert effectif, modes de correction et relances de l’oral. [Parcours](recette/p3fr/interface.log) |
| RF13 | PASS | Export et réouverture d’annotation authentique, import invalide rejeté, carnet à 2 Mio réimporté à l’octet près. [Carnet](recette/p3fr/carnet-synthetique.json) · [Frontière](recette/p3fr/volume.json) |
| RF14 | PASS | [79 originaux](recette/p3fr/integrite.json) et 308 fichiers 2025 vérifiés. |
| RF15 | PASS | Dossier de revue vérifié publiquement. Voir l’attestation de transfert. |

## Captures

[Avant, prototype P3-F](recette/pilotage.jpg) · [Après, centre de pilotage](recette/p3fr/pilotage.jpg) · [Studio Python](recette/p3fr/studio.jpg) · [RLE](recette/p3fr/rle.jpg) · [Références](recette/p3fr/graphe.jpg) · [SQL](recette/p3fr/sql.jpg) · [Oral](recette/p3fr/oral.jpg) · [Carnet](recette/p3fr/carnet.jpg). Les autres fenêtres de la matrice figurent dans [le dossier de preuves](recette/p3fr).

## Décision proposée

Soumettre la fidélité et l’intégration graphique à ChatGPT et au propriétaire. **G337 est vérifié sur l’identité des fichiers et l’intégration technique. R13 reste PARTIEL** jusqu’à la revue artistique indépendante. **G161 reste BLOCKED et G344 reste PARTIEL**. La conservation durable du carnet et des brouillons via le stockage P2-H devra constituer une barrière bloquante lors de P3-G. Avis favorable conditionnel pour P3-G après revue, sans l’engager à ce stade.

## Attestation de transfert

Les 73 changements sont confinés au dossier P3-F. Le transfert part du commit audité. Les 705 objets historiques et les fichiers nouveaux ou modifiés ont été confrontés à l’inventaire d’exclusion. Le SVG historique, déjà présent sur la branche publique précédente, est supprimé de l’arborescence active. Les deux planches intégrales, les originaux NSI et les corrections privées sont absents des ajouts.

Les 154 fichiers courants du dossier P3-F ont été téléchargés anonymement et comparés octet par octet. La référence de `main` est restée inchangée. GitHub Pages reste configuré sur `main` et GitHub Actions indique zéro exécution pour `revue-p3fr`. [Livraison initiale vérifiée](https://github.com/darksathili-jpg/soutien_NSI/commit/2429e4a1c5a5786a45ae493f0a42df1dc8cb71dc)
