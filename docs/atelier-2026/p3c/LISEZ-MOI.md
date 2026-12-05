# Atelier NSI 2026 · Revue P3-C

- [Étude préalable et critères](ETUDE.md) · [Architecture et qualification des oracles](ORACLES.md)
- [Contrats v2](lab/oracles-v2.json) · [Schéma de correction v1](correction-v1.schema.json) · [Dossiers synthétiques et programmes](lab/solutions)
- [Barrières G246 à G270](RECETTE.md) · [Risques et décision](DECISION.md)
- [Contre-expertise reproduite](recette/avant.json) · [CPython](recette/cpython.json) · [Corpus Chromium/Pyodide](recette/chromium-corpus.json) · [Recette d’interface](recette/chromium-interface.json)
- Captures [claire](recette/clair.jpg), [sombre](recette/sombre.jpg) et [vidéoprojecteur](recette/projecteur.jpg)

Depuis la racine du dépôt extrait, préparer le laboratoire.

```sh
cd docs/atelier-2026/p3c/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3933 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3933/docs/atelier-2026/p3c/lab/`. Les composants générés sont ignorés par Git. La préparation SQLite reprend la roue P2-C vérifiée et accepte `--wheel /chemin/vers/la/roue`. À l’exécution, les ressources restent locales.

Pour le rejeu hors navigateur, utiliser Node.js et CPython depuis la racine. Pour le bout en bout, définir `NODE_PATH` vers Playwright et axe-core et disposer de Chromium sous `/usr/bin/chromium`.

```sh
dir=docs/atelier-2026/p3c/recette
node "$dir/corpus.mjs" --jobs | python3 "$dir/cpython.py" > resultats-cpython.json
node "$dir/corpus.mjs" resultats-cpython.json
python3 "$dir/ordre.py"
python3 "$dir/schema.py"
node "$dir/avant.cjs" URL_P3B
node "$dir/navigateur.cjs" URL DOSS_PREUVES corpus
node "$dir/navigateur.cjs" URL DOSS_PREUVES ui
```

Les correctifs sont isolés dans P3-C. Les sources de P3-B restent disponibles pour reproduire les constats avant révision. La simulation reste un artefact séparé, lié à la projection du catalogue 1.1.
