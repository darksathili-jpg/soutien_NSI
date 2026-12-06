# P3-G · Reprise après la recette du propriétaire

**Décision : NO GO P3-G.** Cette version est soumise au propriétaire pour nouvelle recette des trois missions. Aucun élève réel n’a participé à cette vérification.

## Diagnostic

Le vrai ZIP de la livraison précédente a été extrait et ouvert dans un profil Chromium neuf. Sous HTTP, `atelier.mjs` et `editor.js` étaient présents et servis comme JavaScript, et la mission RLE s’ouvrait. En imposant un mauvais type MIME au module de ce même paquet, Chromium a rejeté le chargement et l’ancien écran est resté sur « Missions MicroAlbert » et « Ouverture du stockage local… ». Cette reproduction établit une cause possible de l’écran, sans attribuer une cause certaine au poste du propriétaire.

Le démarrage est désormais contrôlé par un script classique distinct. Il garde les commandes masquées jusqu’à la fin de l’initialisation, signale l’échec du module et affiche un diagnostic après un délai d’attente. IndexedDB traite aussi `blocked` et `error`. En mode dégradé, le travail reste exportable. Aucun nettoyage de la base n’est pratiqué. Le lanceur local impose des types MIME pour JavaScript, JSON et Wasm. La politique CSP reste limitée à l’origine du paquet.

Le Chromium Cloud bloque la navigation directe vers `file://` par politique d’administration. Le cas a été tenté et cette limite est enregistrée. Le paquet fournit un index statique et un lanceur Windows. Edge, Chrome de distribution et PowerShell sur Windows restent à qualifier sur les postes concernés. [Journal](recette/alerte/alerte.json)

## Recette de parcours

- Découverte enseignant. Le catalogue et les fiches sont accessibles sans les modules du moteur. Chaque fiche présente le problème, un exemple, les prérequis, trois consignes et le transfert. [Catalogue](recette/alerte/catalogue.jpg)
- Parcours élève. Une question concrète remplace la demande d’hypothèse générique. Pour le RLE, le code devient visible au premier essai. Les trois parcours ont été rejoués dans Chromium jusqu’à une solution conforme et à l’ouverture du transfert. [RLE](recette/alerte/rle-resolution.jpg) · [Objet](recette/alerte/references-resolution.jpg) · [SQL](recette/alerte/sql-resolution.jpg)
- Parcours élève en difficulté. Le bouton « Aide pour commencer » a été actionné avant la réponse dans chaque mission. Après exécution, les diagnostics, cas et aides hérités restent disponibles. Les captures et la recette décrivent des chemins joués par l’équipe de développement, sans validation pédagogique par les profils représentés.

Le comparatif inclut un module absent, un type MIME erroné et le scénario IndexedDB bloqué injecté. Les requêtes des trois scénarios exécutés sont restées sur le serveur local. [Captures et résultats](recette/alerte)

## Endurance préservée

Les campagnes de la version précédente ont terminé : séance A de 7 200,018 secondes et charge B de 300 exécutions. Les journaux attestent une seule navigation principale et aucune exception de page ni requête externe signalée. Ces preuves portent sur la version antérieure à cette reprise visuelle et au nouveau démarrage. Elles ne qualifient pas l’endurance du paquet révisé. G367 reste PARTIEL pour la révision, G368 et G344 restent PARTIEL et G161 reste BLOCKED. [Synthèse](recette/alerte/endurance-version-precedente.json)

La suite reste à la revue du propriétaire sur les trois missions. P3-H et les 26 situations restent hors périmètre.
