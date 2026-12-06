# Atelier NSI 2026 · Revue P3-E

- [Étude préalable](ETUDE.md) · [Référentiel PACO et carnet](CONTRAT.md) · [Schéma v1](paco-v1.schema.json)
- [Guide enseignant et protocole](ENSEIGNANT.md) · [Banque et matrice des relances](lab/questions-v1.json)
- [Recette G296 à G320](RECETTE.md) · [Risques et décision](DECISION.md)
- [Captures claire](recette/clair.jpg), [sombre](recette/sombre.jpg) et [vidéoprojecteur](recette/projecteur.jpg)

## Exécuter

Depuis la racine du dépôt extrait, préparer les dépendances avant la séance. Utiliser une roue SQLite locale avec `python3 prepare.py --wheel /chemin/vers/la/roue` si la préparation s’effectue sans Internet.

```sh
cd docs/atelier-2026/p3e/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3935 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3935/docs/atelier-2026/p3e/lab/` et développer « Préparer l’oral et ouvrir le carnet PACO ». Une fois préparée, l’application fonctionne via le serveur local en profil vierge, sans réseau externe. Le carnet exporté peut être rouvert depuis le formulaire. Ce dossier de revue est destiné à l’apprentissage et à l’entraînement.

Pour rejouer la recette, installer Playwright et axe-core dans un espace d’outils local, définir `NODE_PATH` vers leurs modules et disposer de Chromium sous `/usr/bin/chromium`, de Node.js 24 et de Python avec jsonschema. Préparer aussi P3-D via son [guide](../p3d/LISEZ-MOI.md) pour le test avant correction.

```sh
d=docs/atelier-2026/p3e/recette
url=http://127.0.0.1:3935/docs/atelier-2026
mkdir -p preuves
node "$d/avant.cjs" "$url/p3d/lab/" preuves/avant.json
node "$d/modele.mjs"
python3 "$d/schema.py"
node "$d/corpus.mjs" --jobs | python3 "$d/cpython.py" > preuves/cpython-brut.json
node "$d/corpus.mjs" preuves/cpython-brut.json > preuves/cpython.json
node "$d/navigateur.cjs" "$url/p3e/lab/" preuves
node "$d/interface.cjs" "$url/p3e/lab/" preuves
node docs/atelier-2026/p3b/recette/contraste.cjs "$url/p3e/lab/"
```
