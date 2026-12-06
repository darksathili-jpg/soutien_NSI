# Atelier NSI 2026 · Revue P3-G

- [Cartographie et seuils établis avant les essais](ETUDE.md) · [Persistance](PERSISTANCE.md) · [Guides élève et enseignant](GUIDES.md)
- [Recette G346 à G370](RECETTE.md) · [Mesures et endurance](MESURES.md) · [Décision et risques](DECISION.md)
- [Paquet autonome](Atelier-NSI-2026-P3-G.zip) · [Sources](lab) · [Preuves](recette/resultats)

La [recette après l’alerte](ALERTE-RECETTE.md) est le point d’entrée pour la revue. Télécharger et extraire le paquet intégralement. Windows : lancer `session-2026/DEMARRER.cmd`. Sur les autres systèmes :

```sh
sha256sum --quiet -c SHA256SUMS
python3 session-2026/servir.py
```

Ouvrir `http://127.0.0.1:3938/session-2026/missions/`. Pour retrouver un profil existant, conserver l’adresse et le port utilisés précédemment. Le lanceur sert les modules avec les types MIME requis. Aucun téléchargement supplémentaire n’est nécessaire pendant l’activité.

## Reproduire les tests

Pour construire le paquet depuis les sources, produire l’éditeur avec `npm ci` et `npm run build` dans le dossier `lab`, puis appeler `python3 docs/atelier-2026/p3g/paquet.py destination.zip`. Les fichiers requis sont sélectionnés parmi les chemins suivis et l’éditeur généré. Les entrées ZIP sont triées et datées de façon fixe. La construction est une étape de préparation distincte d’une séance élève.

Prévoir Node 24, Chromium (`/usr/bin/chromium`) et `NODE_PATH` vers Playwright et axe-core.

```sh
d=docs/atelier-2026/p3g/recette
url=http://127.0.0.1:3938/docs/atelier-2026/p3g/lab/
mkdir -p preuves
node "$d/persistance.cjs" "$url" preuves
node "$d/quota.cjs" "$url" preuves
node "$d/interface.cjs" "$url" preuves
node "$d/zoom.cjs" "$url" preuves
node "$d/contrastes.cjs" "$url" preuves
node "$d/volume.cjs" "$url" preuves
node "$d/connexion.cjs" "$url" preuves
node "$d/accueils.cjs" "$url" preuves
node "$d/contrats.mjs" --jobs | python3 "$d/cpython.py" > preuves/cpython-brut.json
node "$d/contrats.mjs" preuves/cpython-brut.json > preuves/cpython.json
node "$d/navigateur.cjs" "$url" preuves
node "$d/endurance.cjs" "$url" preuves/A.jsonl A
node "$d/endurance.cjs" "$url" preuves/B.jsonl B
```

Le fichier d’endurance doit être nouveau. Les campagnes utilisent un profil Chromium propre et un serveur HTTP local. Le script `rss.py` peut échantillonner une campagne déjà lancée, avec ses PID et les points mesurés. Les limites d’interprétation du RSS et du tas JavaScript restent celles du protocole P2-H.
