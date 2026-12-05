# Étude préalable et critères gelés

Base locale cee4bcfdcd24c6b3f6f68b073f6a9c593df8b60a, revue publique bae814c4beecae32c88b7df8a136adb91a52efed. Le protocole part des contrats P3-C et maintient R13 PARTIEL et G161 BLOCKED.

Python Tutor associe le texte exécuté, les cadres et les objets à une navigation avant/arrière. P3-D retient l’association au code réellement exécuté et la consultation d’états capturés. Son périmètre se limite à des variables observables et à un graphe spécialisé; il ne représente pas le tas complet. Le modèle notionnel de Sorva invite à expliciter les conventions de mémoire et à séparer nom, emplacement et instance. Les identifiants du graphe sont symboliques. [Guo, Online Python Tutor, SIGCSE 2013](https://doi.org/10.1145/2445196.2445368) · [Sorva, Notional Machines](https://research.aalto.fi/en/publications/notional-machines-and-introductory-programming-education/)

Les synthèses de Hundhausen et de Naps motivent l’engagement actif : prédire, confronter, expliquer puis modifier. Une représentation trop riche peut ajouter de la charge. L’étude PRIMM et les travaux sur l’auto-explication motivent une tâche explicite après chaque observation et le retrait progressif du guidage; leur transposition reste à expérimenter. Les observations et le diagnostic restent contigus, les détails sont repliés. Aucun effet d’apprentissage n’est déduit de l’animation ou de la recette. [Hundhausen et al.](https://doi.org/10.1006/jvlc.2002.0237) · [Naps et al.](https://doi.org/10.1145/960568.782998) · [Bibliographie P3-A](../p3a/SCIENCES.md)

SQL-Tutor rapproche schéma et tâche et vérifie des contraintes en contexte. Ici, une série de requêtes pédagogiques réellement exécutées montre jointure, prédicat, projection, DISTINCT, tri et agrégation. Le résultat libre est celui de la requête saisie; les étapes logiques illustrées restent un parcours guidé distinct du plan physique. [Mitrovic et al.](https://doi.org/10.1007/s40593-015-0049-9)

## Critères d’acceptation

- Trace v1 : chaque état possède source, phase et données. L’instantané est lié à l’essai actif et au cas. Le clavier consulte les états enregistrés; revenir en arrière ne réexécute pas Python. Les volumes, les limites et toute troncature sont visibles.
- RLE : capter les événements de ligne du programme élève effectivement lancé, diagnostiquer indépendamment à partir du stockage, comparer une version fondamentale à l’approfondissement.
- Objet : produire les liens à partir des instances effectivement observées par le harnais Python, y compris si deux coordonnées coïncident. Identifier l’ancien sommet retenu par l’instrumentation et distinguer le registre des emplacements des faces.
- SQL : reproduire le faux positif P3-C, qualifier dans CPython et Pyodide la capture des types avant JSON et protéger uniquement les colonnes dont les types sont imposés par la consigne. Rejouer les huit références et les seize mutants historiques, puis ajouter les mutants de transfert.
- Étudier et tester interruption, édition, changement de laboratoire, mémoire et coût des captures. P2-H conserve IndexedDB et ses preuves antérieures; P3-D garde le brouillon de session et ne crée aucun stockage concurrent.
