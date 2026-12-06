# Cartographie et critères P3-G

Base locale vérifiée `95b1b75fcd26155dc1dd34c7d35241473176901c`. Base de transfert `02603c5c131414785499c4cc1dbbd65d770bdee1`.

| Couche | Acquisition | Intégration |
|---|---|---|
| P2-H · portail et projets | Portail statique, projets importables, validation des chemins, export ZIP, services locaux et stockage `stockage.mjs` | Lier les trois missions depuis le portail. Conserver la navigation du gestionnaire et ses formats. |
| P2-H · exécution | Pyodide 0.27.7 livré avec le site et roue SQLite locale avec empreinte | Réutiliser les binaires et la roue. L’exécution pédagogique complète le moteur avec les mesures d’oracle. |
| P3-A et P3-A-R | Schéma versionné et cadrage institutionnel | Catalogue synthétique distinct du catalogue des situations d’examen. |
| P3-B et P3-C | Diagnostics, validation indépendante, corrections et corpus | Conserver les sources et contrôler également les nouvelles données. |
| P3-D | Traces bornées, graphes d’identités et SQL typé | Réutiliser les visualisations et le Worker unique des trois missions. |
| P3-E | PACO, carnet JSON importable, politique de corrections | Garder les contextes d’essai, valider le carnet avant toute reprise. |
| P3-F et P3-F-R | Cinq espaces, thèmes, panneaux ajustables et sprites officiels | Une instance paramétrable des cinq espaces. Cadrage CSS non destructif sur les notes compactes. |

Les missions réutilisent les programmes synthétiques et corrections exécutables qualifiés. Elles introduisent un contexte et des données initiales propres. Le contrat et les cas de transfert restent explicites. Le mode simulation désigne une préparation séparée pour P5. Les contenus d’aide et corrections du paquet d’apprentissage ne constituent pas une simulation cloisonnée.

La durabilité utilise la base IndexedDB P2-H et son magasin existant `preferences`. Une nouvelle clé par profil stocke un document de travail versionné, sans migration physique de base. La transaction compare sa révision avant écriture. Une erreur ou un conflit conserve les données de l’onglet et laisse téléchargeable une copie locale. Toute confirmation d’enregistrement suit `oncomplete`. Les documents durables regroupent programmes, parcours, carnet et contexte. La restauration n’affiche jamais une trace comme si elle venait d’être calculée. Les documents exportés sont des données locales non authentifiées.

Budgets avant exécution d’endurance, repris de [P2-H](../p2h/PROTOCOLE.md) pour comparabilité. Campagne A ≥ 7 200 s sans rechargement. Campagne B ≥ 300 cycles mixtes. Au repos, RSS Chromium cumulée ≤ 1 200 Mio, PSS ≤ 800 Mio si disponible, tas JS ≤ 80 Mio et aucun Worker. Hausse maximale entre médianes de cinq points correspondants : 256 Mio RSS et 32 Mio de tas. Changement de thème p95 ≤ 500 ms, initialisation p95 ≤ 20 s, préparation des dépendances p95 ≤ 25 s et délai élève de 6 s. Document portable ≤ 4 Mio, carnet hérité ≤ 2 Mio. Une mesure partielle ne valide pas G344.

Les fenêtres de qualification sont 390 × 844, 1 280 × 720, 1 366 × 768, 1 440 × 1 000 et 1 920 × 1 080. Les scènes doivent conserver la lecture et les commandes en trois thèmes, y compris au zoom natif 200 %. Un délai d’édition ou une fermeture forcée peut interrompre une transaction en cours. Seule la révision confirmée est garantie et l’interface doit rendre cette distinction visible.
