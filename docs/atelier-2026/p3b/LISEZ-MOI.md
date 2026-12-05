# Atelier NSI 2026 · Revue P3-B

- [Étude préalable et provenance MicroAlbert](ETUDE.md)
- [Contrats et matrice des diagnostics](CONTRATS.md) · [Schéma du diagnostic v1](diagnostic-v1.schema.json)
- [Moteur générique](lab/diagnostic.mjs) · [Trois laboratoires](lab/index.html)
- [Protocole d’expérimentation](EXPERIMENTATION.md) · [Registre des risques](RISQUES.md)
- [Barrières G221 à G245 et décision](RECETTE.md) · [Résultats Chromium](recette/resultats.json)
- Captures [claire](recette/clair.jpg), [sombre](recette/sombre.jpg) et [vidéoprojecteur](recette/projecteur.jpg)

Depuis la racine d’un extrait du dépôt, préparer puis lancer les laboratoires.

```sh
cd docs/atelier-2026/p3b/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3932 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3932/docs/atelier-2026/p3b/lab/`. Les étapes de préparation peuvent utiliser le réseau. La roue SQLite qualifiée est disponible en copie locale via `python3 prepare.py --wheel /chemin/vers/la/roue`. Ensuite, seules les ressources du serveur local sont chargées, dont le moteur Pyodide déjà présent sous `site/assets/`. Le module généré par npm et la roue SQLite sont ignorés par Git.

Pour le rejeu, installer Playwright et axe-core dans un répertoire de test séparé, puis définir `NODE_PATH` vers ses modules. Avec Chromium disponible dans `/usr/bin/chromium`, lancer les commandes suivantes depuis la racine.

```sh
node --test docs/atelier-2026/p3b/recette/oracles.test.mjs
node docs/atelier-2026/p3b/recette/navigateur.cjs URL REPERTOIRE_PREUVES
node docs/atelier-2026/p3b/recette/contraste.cjs URL
python3 docs/atelier-2026/p3ar/verifier.py
```

La recette Chromium part d’un profil neuf, bloque toute origine externe, emploie la bibliothèque axe locale et exécute les programmes en saisissant de vraies modifications dans l’éditeur. Pour distribuer la simulation, utiliser uniquement les supports explicitement autorisés par la projection du catalogue 1.1. Le répertoire des laboratoires est un paquet d’apprentissage et d’entraînement.
