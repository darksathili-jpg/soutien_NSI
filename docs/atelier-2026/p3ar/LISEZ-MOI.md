# Atelier NSI 2026 · Revue P3-A-R

Cette révision répond à la contre-expertise du commit public P3-A `25117dfa3d91736ebfa8a893ec995bc4a2fb50ce`. Sa base locale est `b8d80ccabb86f930d403da460c0600228d10e6de`. Le parcours et les fichiers du socle P2-H restent inchangés. G161 reste BLOCKED.

- [Conception des trois laboratoires, PRIMM et direction graphique](CONCEPTION.md)
- [Contrat pédagogique v1.1 et migration](SCHEMA.md), [schéma JSON](pedagogie.schema.json) et [oracles synthétiques](contrats-v1.json)
- [Barrières de révision et décision](RECETTE.md), [preuves expurgées](recette/resultats.json) et captures [clair](recette/references-clair.jpg), [sombre](recette/rle-sombre.jpg), [vidéoprojecteur](recette/sql-projecteur.jpg)
- [Sources du poste de travail](lab/index.html) et [recette Chromium](recette/navigateur.cjs)

## Lancement local

Depuis la racine du dépôt extrait, avec Node/npm et Python disponibles.

```sh
cd docs/atelier-2026/p3ar/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3931 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3931/docs/atelier-2026/p3ar/lab/`. Les ressources Pyodide 0.27.7 et polices proviennent de `site/assets/`, déjà présent. La roue SQLite établie par P2-C est vérifiée par SHA-256 avant enregistrement puis avant décompression par le Worker. En environnement hors ligne, utiliser `python3 prepare.py --wheel /chemin/vers/la/roue-P2-C`. La préparation de l’éditeur et de la roue peut utiliser le réseau; les laboratoires n’en ont pas besoin ensuite. L’éditeur généré et la roue ne font pas partie des sources Git de revue.

Préparer Playwright et axe-core dans un répertoire de test séparé, ainsi que Chromium (la recette utilise `/usr/bin/chromium`). Avec Python et `jsonschema` disponible, exécuter `python3 docs/atelier-2026/p3ar/verifier.py`. Pour le bout en bout, définir `NODE_PATH` vers les modules de test et lancer `node docs/atelier-2026/p3ar/recette/navigateur.cjs URL REPERTOIRE_PREUVES`, avec un répertoire de preuves déjà créé. Le test met axe à disposition sur une route interceptée de la même origine.
