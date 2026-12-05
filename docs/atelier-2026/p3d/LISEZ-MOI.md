# Atelier NSI 2026 · Revue P3-D

- [Étude préalable](ETUDE.md) · [Architecture et contrat de trace](ARCHITECTURE.md) · [Schéma v1](trace-v1.schema.json)
- [Laboratoires et sources](lab/index.html) · [Corrections synthétiques](lab/solutions)
- [Barrières G271 à G295](RECETTE.md) · [Accessibilité et mesures](MESURES.md) · [Risques et décision](DECISION.md)
- [Corpus CPython](recette/cpython.json) · [Corpus Chromium/Pyodide](recette/chromium-corpus.json) · [Traces](recette/traces.json)
- Captures [claire](recette/clair.jpg), [sombre](recette/sombre.jpg) et [vidéoprojecteur](recette/projecteur.jpg)

Depuis la racine du dépôt extrait, préparer le laboratoire et démarrer un serveur local.

```sh
cd docs/atelier-2026/p3d/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3934 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3934/docs/atelier-2026/p3d/lab/`. Les composants générés sont ignorés par Git. La préparation SQLite reprend la roue P2-C vérifiée et accepte `--wheel /chemin/vers/la/roue`. Après préparation, les exécutions ne chargent que les ressources locales.

Pour le bout en bout, définir `NODE_PATH` vers Playwright et axe-core et disposer de Chromium sous `/usr/bin/chromium`.

```sh
dir=docs/atelier-2026/p3d/recette
node "$dir/corpus.mjs" --jobs | python3 "$dir/cpython.py" > resultats-cpython.json
node "$dir/corpus.mjs" resultats-cpython.json
node "$dir/types-avant.cjs" URL_P3C
node "$dir/traces.cjs" URL_P3D traces.json
python3 "$dir/trace-schema.py" traces.json
node "$dir/navigateur.cjs" URL_P3D DOSS_PREUVES corpus
node "$dir/navigateur.cjs" URL_P3D DOSS_PREUVES ui
```
