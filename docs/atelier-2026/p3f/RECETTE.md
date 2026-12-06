# Recette P3-F · G321 à G345

Les preuves d’interface proviennent de Chromium 156.0.8078.79 et de Pyodide 0.27.7. Les contrôles de référence utilisent SQLite 3.39.0 dans Chromium et 3.53.1 dans CPython. [Protocole reproductible](LISEZ-MOI.md)

| Barrière | Statut | Preuve |
|---|---|---|
| G321 | PASS | Non-régression de l’arborescence antérieure, 308 empreintes 2025 et [79 originaux](recette/integrite.json) contrôlés. |
| G322 | PASS | [Étude préalable](ETUDE.md) sur composition, typographie, couleurs, accessibilité et visualisation. |
| G323 | PASS | [Comparatif](ETUDE.md) des concepts Atlas analytique et Planches de recherche avec justification du choix. |
| G324 | PASS | [Design system v1](DESIGN.md) et [jetons](lab/planches.css). |
| G325 | PASS | Les cinq espaces sont navigationnels, avec maintien du cas actif, du code et du réglage partagé. [Scénario](recette/interface.cjs) |
| G326 | PASS | Zone de code mesurée à 1 280 × 720, [comparatif](MESURES.md) et [capture](recette/studio.jpg). |
| G327 | PASS | Cas de 259 pixels, fenêtre navigable, compteurs, décodage indépendant et limites explicites. [Capture](recette/rle.jpg) |
| G328 | PASS | Graphe vectoriel dynamique, réglage du panneau et alternative textuelle. [Capture](recette/graphe.jpg) |
| G329 | PASS | Test Chromium sur deux instances de même valeur et quatre liens vers l’instance partagée. [Assertions](recette/interface.cjs) |
| G330 | PASS | Graphe de jointure guidée, statuts retenu/exclu à partir de SQLite et restitution des résultats par étape. [Assertions](recette/interface.cjs) |
| G331 | PASS | Question en premier, notes facultatives, relance au clavier, comparaison et règle de mode. [Capture](recette/oral.jpg) |
| G332 | PASS | [Reproduction P3-E](recette/avant.json) et questions distinctes observées pour conformité, invariant, écart et arrêt sans cas. [Recette](recette/interface.json) |
| G333 | PASS | Essai actif séparé des archives et association de l’annotation à un état. [Carnet de test](recette/carnet-synthetique.json) |
| G334 | PASS | Avant, 2 097 052 octets compacts et 2 099 353 octets indentés. Après, [aller-retour Chromium à 2 097 152 octets](recette/volume.json) et rejet à la frontière. |
| G335 | PASS | [Schéma](paco-v1.schema.json) et [validations d’intégrité](recette/modele.mjs), y compris références au catalogue, cardinalité, propriétés et doublons. Les contraintes d’octets, de longueur de ligne SQL et d’unicité sont vérifiées dans l’application. |
| G336 | PASS | Réouverture de la trace Python annotée avec extrait, ligne, variables et provenance. Validation des trois formes d’instantané. [Test](recette/interface.cjs) |
| G337 | PASS | [Autorisation, empreinte et intégration des six SVG](MICROALBERT.md). R13 demeure PARTIEL. |
| G338 | PASS | [Fenêtre en clair](recette/1280-clair.jpg) et mesures dans les cinq configurations. |
| G339 | PASS | [Fenêtre sombre](recette/1280-sombre.jpg) et mesures dans les cinq configurations. |
| G340 | PASS | [Fenêtre vidéoprojecteur](recette/1280-projecteur.jpg), couleurs et agrandissement du texte. |
| G341 | PASS | [Matrice résolution/thème](recette/interface.json), [zoom Chromium natif](recette/zoom.json), états longs, erreur et interruption. |
| G342 | PASS | Liens et boutons au clavier, réglage fléché, alternatives textuelles, [contrastes](recette/contrastes.json) et contrôles axe-core. |
| G343 | PASS | [Corpus Chromium](recette/chromium-corpus.json) · [CPython](recette/cpython.json). Neuf références, 22 mutants détectés et un mutant équivalent. [Parcours](recette/interface.json) jusqu’au transfert et au carnet. |
| G344 | PARTIEL | Mesures du tas de la page, latences et 60 changements de cas. Profil neuf, zéro requête externe et zéro Worker restant au point de repos. Comparaison ponctuelle avant/après, aucune qualification statistique de la mémoire WASM. [Mesures](MESURES.md) |
| G345 | À VÉRIFIER | [Décision](DECISION.md). Vérification GitHub du paquet de revue en attente. |

G161 **BLOCKED**. R13 **PARTIEL**.
