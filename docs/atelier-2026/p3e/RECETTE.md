# Recette P3-E · G296 à G320

Les résultats utilisent Chromium 156.0.8078.79, profil neuf, Pyodide 0.27.7 et SQLite 3.39.0. Les contrôles CPython utilisent SQLite 3.53.1. Les commandes de rejeu sont dans le [guide](LISEZ-MOI.md). Les captures et exports proviennent de données synthétiques.

| Barrière | Statut | Preuve |
|---|---|---|
| G296 | PASS | 308 empreintes 2025 et [79 originaux](recette/integrite.json) contrôlés. Diff Git limité à P3-E et corpus rejoué. |
| G297 | PASS | [Étude](ETUDE.md), textes 2026 et 2027, programmes et littérature. |
| G298 | PASS | [Schéma](paco-v1.schema.json), [contrat](CONTRAT.md) et [validation des deux documents](recette/schema.log). |
| G299 | PASS | [Carnet de test](recette/carnet-synthetique.json), catégories et auteurs structurés, tests de validation. |
| G300 | PASS | [Reproduction sous Pyodide](recette/avant.json) et [transfert sans guide](recette/interface.json). Le guide initial comptait trois emprunts d’histoire, la requête du transfert en compte deux. |
| G301 | PASS | [AST avant correction](recette/avant.json). [Après](recette/interface.json), commentaire et `pass` seuls sont écartés, variantes réellement exécutées. L’appréciation de la stratégie reste humaine. |
| G302 | PASS | Les deux accès aux programmes corrigés et les éléments de comparaison partagent la politique. [Avant](recette/avant.json) et [scénario Chromium](recette/interface.cjs) avec clic forcé et changement de mode pendant le chargement. |
| G303 | PASS | Retour au premier cas sans perte, [test Chromium](recette/interface.cjs). |
| G304 | PASS | Nouvel essai, changement de laboratoire et réimport. Identifiants dans le [carnet](recette/carnet-synthetique.json). |
| G305 | PASS | Activités P et objectifs de modification, [banque](lab/questions-v1.json) et [essais réels](recette/interface.json). |
| G306 | PASS | Activités A, hypothèses et cas discriminants dans la [banque](lab/questions-v1.json). Les entrées élève n’alimentent aucun score. |
| G307 | PASS | Activités C, champ d’auto-explication et [banque](lab/questions-v1.json). |
| G308 | PASS | Relances au clavier, préparation facultative, comparaison explicite, auto-évaluation et transfert. [Interface](recette/interface.json). |
| G309 | PASS | Douze questions par laboratoire, quatre compétences présentes dans chacun. [Tests du modèle](recette/modele.log). |
| G310 | PASS | Relecture scientifique des relances et éléments liés aux bornes, identités et opérations relationnelles. [Matrice](lab/questions-v1.json). |
| G311 | PASS | Les cas issus du moteur portent identifiant et diagnostic. Le scénario sélectionne le cas RLE et exécute les parcours objet et SQLite. [Test](recette/interface.cjs). |
| G312 | PASS | L’interruption et l’invalidation ramènent à une question générique. [Test](recette/interface.cjs). |
| G313 | PASS | Préparation libre avec formulation alternative, variantes conformes dans les deux moteurs, critères humains dans la [banque](lab/questions-v1.json). |
| G314 | PASS | Auto-évaluation volontaire et bilan descriptif. [Carnet test](recette/carnet-synthetique.json). |
| G315 | PASS | Export, réouverture dans une page neuve, préservation des contextes et refus des entrées invalides. [Test navigateur](recette/interface.cjs) et [modèle](recette/modele.mjs). |
| G316 | PASS | Profil Chromium neuf, ressources locales, aucune requête externe observée. Le scénario comprend l’export et la réouverture. [Traces](recette/interface.json). |
| G317 | PASS | Neuf références conformes, 22 mutants détectés et un mutant équivalent identifié. [Chromium](recette/chromium-corpus.json) · [CPython](recette/cpython.json). |
| G318 | PASS | Neuf combinaisons format/thème, clavier et focus. Axe-core signale un contrôle de contraste incomplet sur le symbole décoratif de la marque. Les ratios complémentaires de la marque sont de 7,39, 10,80 et 8,73. [Audit](recette/interface.json) · [Sondes](recette/contraste.json). |
| G319 | PASS | [Guide et protocole](ENSEIGNANT.md), sans expérimentation élève revendiquée. |
| G320 | PASS | [Décision](DECISION.md) et attestation de transfert ci-dessous. |

G161 demeure **BLOCKED**. R13 demeure **PARTIEL**.

## Attestation de transfert

Le paquet de revue ajoute 66 fichiers au seul dossier P3-E, depuis le commit public audité de P3-D. Les 462 blobs parmi les 583 objets de l’historique de base et les 66 fichiers ajoutés ont été vérifiés contre l’inventaire d’exclusion. Les 308 empreintes protégées de 2025 correspondent. Le corpus original et les corrections privées restent dans l’espace de travail privé.

Les 66 fichiers du premier commit de la branche ont été téléchargés anonymement et comparés octet par octet. La référence de `main` est restée à `5f058924130b44cb2d6a9a8576a0dd68e37ce3a0`. GitHub Pages reste en mode historique sur `main`. GitHub Actions indique zéro exécution pour `revue-p3e`. [Premier commit de revue](https://github.com/darksathili-jpg/soutien_NSI/commit/612824f71f1e4289c66b8c5cd197048d7c9399d6)
