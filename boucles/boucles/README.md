# Les boucles — Archives de l’Alliance

Chapitre Première NSI, adapté du notebook `LesBoucles(1).ipynb` et de la charte du chapitre Photographie de codageImageAlliance.

## Utilisation
- Version autonome : ouvrir `Les_boucles_NSI.html` dans Edge, Chrome ou Firefox. Aucun CDN ni réseau requis.
- Version modulaire : extraire le dossier `boucles`, ouvrir `index.html` ou le déposer dans le dépôt GitHub Pages à l'emplacement choisi (par exemple `boucles/`). Conserver les fichiers CSS, JS et Python à côté.
- Les élèves téléchargent `exercices.py` ou leurs brouillons individuels, puis les complètent/exécutent dans Thonny. Les simulateurs web ne sont pas un interpréteur Python.
- Les corrections figurent dans les détails repliés et dans `corriges.py`. Les réponses du quiz résident côté client : outil d'entraînement, pas une évaluation surveillée.
- Sur un poste partagé, exporter le carnet et effacer ses données avant de quitter. Le stockage navigateur peut être indisponible sur certains postes ou pour des fichiers locaux.

## Organisation pédagogique proposée (5 à 6 heures, modulable)

| Mission | Objectif | Durée indicative |
|---|---|---:|
| 1 | Variable d'itération, corps, indentation | 25 min |
| 2 | range et bornes | 30 min |
| 3 | Indices et valeurs | 35 min |
| 4 | Booléens et conditions | 35 min |
| 5 | while, terminaison, variant | 45 min |
| 6 | Accumulateurs, recherche, invariant | 45 min |
| 7 | Boucles imbriquées | 35 min |
| 8 | Figures, spécifications, tests | 45 min |
| Test final | 40 questions (27 choix uniques + 13 réponses entières) | 35 min |

Le barème du test est de 1 point par réponse correcte, sans pénalité, sur 40 puis sur 20. Les exercices de programmation et leurs justifications restent à évaluer séparément. Les validations de mission sont déclaratives, pas des preuves d'acquisition.

## Référentiel officiel
- [BO spécial n° 1 du 22 janvier 2019, arrêté du 17 janvier 2019](https://www.education.gouv.fr/bo/19/Special1/MENE1901633A.htm)
- [Annexe de Première NSI](https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/26/8/spe633_annexe_1063268.pdf)
- [Éduscol — programmes et ressources NSI](https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g)

| Référence (pagination du PDF) | Mobilisation |
|---|---|
| p. 8, constructions élémentaires | Missions 1–8 |
| p. 4, expressions booléennes | Mission 4 et conditions de 5, 6, 7 |
| p. 5, tableaux et indexation | Missions 2, 3, 6 et 7 |
| p. 8, spécification et mise au point | Exercices 1–8, mission 8 |
| p. 9, parcours séquentiel | Mission 6 |
| p. 9, variant et invariant (exemples simples) | Missions 5 et 6 |

Ne prétend pas couvrir tout le programme de Première NSI : il s'agit d'une séquence sur les boucles et leurs applications.

## Audit du notebook original
- `for` parcourt un itérable, pas uniquement une séquence. La variable n'est affectée qu'en cas d'itération effective.
- `range` représente une progression d'entiers, borne finale exclue. Il ne construit pas une liste.
- L'exemple `pass` est valide, ne démontre pas une erreur d'indentation.
- Comparer des chaînes en Python 3 repose sur les points de code Unicode, non uniquement ASCII.
- La boucle dite infinie du notebook est d'abord syntaxiquement invalide (corps non indenté). Après correction de l'indentation, elle ne termine pas car `i` ne change pas.
- Pour exiger une saisie strictement supérieure à 10, utiliser `while i <= 10`. La saisie est supposée convertible en entier ; sinon ValueError.
- Les trois parcours du message, l'affichage sur une ligne et les quatre figures ont été conservés dans le cours, les exercices ou la fiche mémo. La pyramide a une largeur de base impaire positive ; le nom historique `triangleGauche` est conservé malgré l'alignement à droite.

## Recette technique
- 58 cas de tests Python exécutés avec succès (valeurs renvoyées et sorties affichées), sur les corrigés de référence. Rejouer : `python test_corriges.py` depuis ce dossier.
- Vérification syntaxique JavaScript : `node --check site.js`.
- Chromium : rendu et interactions du document autonome via injection HTML (navigation par fragments, 8 missions, 3 laboratoires, quiz complet 40/40, quiz vide 0/40, export carnet, conservation d'état entre vues, 36 combinaisons de 3 largeurs × 3 thèmes × 4 routes, aucune erreur JavaScript relevée). Capture d'accueil incluse séparément.
- Limite : la politique du Chromium de recette interdisait les URL file:// et localhost. Le stockage persistant entre rechargements et le chargement direct sur un poste cible ne sont donc pas qualifiés. Tester ces points au lycée avant diffusion. Aucune publication GitHub effectuée.
- Charte inspirée des fichiers sources `photographie/index.html` et `photographie/site.css` (palette, structure, cartes, carnet, thèmes) ; illustrations SVG originales et polices système, pas de réutilisation des images de photographie. Pas de comparaison visuelle pixel à pixel avec le site original, URL publique inaccessible dans l'outil web.
