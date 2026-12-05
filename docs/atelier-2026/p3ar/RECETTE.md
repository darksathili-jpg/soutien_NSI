# Barrières P3-A-R

| Barrière | Statut | Éléments de recette |
|---|---|---|
| R01 | PASS | Rejeu du portail 2025, du prototype P3-A et de son schéma, du guide P2-G et du cycle de vie P2-H. Aucun changement dans le socle. G161 reste BLOCKED. |
| R02 | PASS | 308 SHA-256 de fichiers protégés et 79 SHA-256 du kit P0 vérifiés. Dossier de révision seul ajouté. |
| R03 | PASS | Liste de sommets, deux assemblages et distinction entre remplacement et mutation en Python. |
| R04 | PASS | Compteurs d’identité et comparaisons `is` exercés dans le vrai Worker Pyodide sur deux cas de partage. |
| R05 | PASS | Encodage RLE, représentation bornée, décodage et comparaison effectivement exécutés dans Python. |
| R06 | PASS | Requêtes et plan réels, SQLite 3.39.0, frontière, doublons, résultat vide, jointure incorrecte et erreur SQL. |
| R07 | PASS | Schéma v1.1 et tests négatifs sur la cohérence des modes, des identifiants et des références. |
| R08 | PASS | Six oracles exécutés avec CPython et Pyodide, à partir du même contrat de test v1. |
| R09 | PASS | Exclusion des références privées en diffusion synthétique et projection de simulation distincte, testée contre la reprise de sources d’apprentissage. |
| R10 | PASS | Trois parcours automatisés avec prédiction, exécution, inspection, édition réelle, puis code changé pour une situation de transfert. Reprise après une exception Python. |
| R11 | PASS | Hypothèse exigée avant affichage du programme. Indices à la demande et affichage progressif après la prédiction. |
| R12 | PASS | Nouvelles données et nouveaux objectifs de transfert, testés avec un programme réellement modifié. |
| R13 | PARTIEL | Trois thèmes, coloration Python et captures réelles. Indices MicroAlbert textuels. Aucun visuel MicroAlbert identifié et autorisé dans les ressources accessibles. |
| R14 | PASS | Parcours clavier et focus vérifiés. Contrôles axe-core des neuf couples taille/thème, avec correction du focus de défilement. |
| R15 | PASS | La branche revue-p3ar est accessible. Les 27 fichiers du premier commit de transfert ont été téléchargés sans authentification et comparés octet pour octet. |

[Résultats de recette expurgés](recette/resultats.json) · [Clair](recette/references-clair.jpg) · [Sombre](recette/rle-sombre.jpg) · [Vidéoprojecteur](recette/sql-projecteur.jpg)

## Décision proposée

Soumettre la révision à la revue P3-A-R avec le visuel MicroAlbert comme réserve explicite. Aucun gain d’apprentissage n’a été mesuré auprès d’élèves. Les actions constatées et les essais synthétiques qualifient les mécanismes de travail, les résultats scientifiques et la recette d’interface. La phase P3-B reste à autoriser après la revue.

## Attestation de transfert

Le commit de transfert `20d73240404b2f029b52f93dbd9fcbc902db6eb4` descend du dossier de revue P3-A public `25117dfa3d91736ebfa8a893ec995bc4a2fb50ce`. Chaque fichier ajouté a répondu HTTP 200 sans authentification et son contenu correspond à l’arbre contrôlé avant transfert. L’index a également été relu via le nom de branche. Le contrôle GitHub a retrouvé `main` à `5f058924130b44cb2d6a9a8576a0dd68e37ce3a0`, GitHub Pages configuré sur `main` et aucune exécution Actions sur `revue-p3ar`.

[Commit de transfert](https://github.com/darksathili-jpg/soutien_NSI/commit/20d73240404b2f029b52f93dbd9fcbc902db6eb4) · [Dossier de revue](https://github.com/darksathili-jpg/soutien_NSI/tree/revue-p3ar/docs/atelier-2026/p3ar)
