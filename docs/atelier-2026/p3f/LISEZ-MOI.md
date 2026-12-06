# Atelier NSI 2026 · Revue P3-F

- [Étude préalable et comparaison des concepts](ETUDE.md) · [Design system et prototype](DESIGN.md) · [MicroAlbert](MICROALBERT.md)
- [Recette G321–G345](RECETTE.md) · [Performances et accessibilité](MESURES.md) · [Risques et décision](DECISION.md)
- [Captures et preuves](recette) · [Schéma du carnet](paco-v1.schema.json) · [45 questions](lab/questions-v1.json)

## Préparer et ouvrir en local

Depuis la racine du dépôt extrait, préparer les dépendances avant l’usage hors ligne.

```sh
cd docs/atelier-2026/p3f/lab
npm ci
npm run build
python3 prepare.py
cd ../../../..
python3 -m http.server 3936 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:3936/docs/atelier-2026/p3f/lab/`. Une roue SQLite locale peut être fournie à `prepare.py --wheel`. Le serveur local distribue les polices et le moteur. Utiliser le Centre de pilotage pour choisir un laboratoire, puis les liens d’espace pour retrouver le programme, l’observation, l’oral et le carnet.

## Rejouer

Définir `NODE_PATH` vers Playwright et axe-core. Prévoir Chromium sous `/usr/bin/chromium`, Node.js 24 et Python avec jsonschema. Préparer également le [prototype P3-E](../p3e/LISEZ-MOI.md) pour la comparaison.

```sh
d=docs/atelier-2026/p3f/recette
url=http://127.0.0.1:3936/docs/atelier-2026
mkdir -p preuves
node "$d/avant.cjs" "$url/p3e/lab/" preuves
node "$d/modele.mjs"
node "$d/interface.cjs" "$url/p3f/lab/" preuves
node "$d/volume.cjs" "$url/p3f/lab/" preuves
node "$d/zoom.cjs" "$url/p3f/lab/" preuves
node "$d/contrastes.cjs" "$url/p3f/lab/" preuves
python3 "$d/schema.py" preuves/carnet-synthetique.json
node "$d/corpus.mjs" --jobs | python3 "$d/cpython.py" > preuves/cpython-brut.json
node "$d/corpus.mjs" preuves/cpython-brut.json > preuves/cpython.json
node "$d/navigateur.cjs" "$url/p3f/lab/" preuves
```

## Révision P3-F-R

[Barrières RF01 à RF15](REVUE-P3FR.md) · [Dossier artistique MicroAlbert](MICROALBERT.md) · [Captures et preuves P3-F-R](recette/p3fr). Les deux planches officielles sont disponibles auprès du propriétaire. Pour rejouer la comparaison, placer la planche RGBA originale sous `sprites/originaux/8494.png`, dans le dossier du laboratoire. Le serveur local distribue les douze sprites versionnés pendant une séance, sans charger les planches intégrales.

```sh
node "$d/fidelite.cjs" "$url/p3f/lab/" preuves
```
