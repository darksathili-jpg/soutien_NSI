# Planches de recherche · design system v1

| Décision | Mise en œuvre |
|---|---|
| Structure | Navigation continue par ancres. Centre de pilotage pour le contexte et les données, Studio Python et Laboratoire scientifique côte à côte quand la place le permet, Studio oral et Carnet scientifique distincts. |
| Composition | Unité de 4 px à la taille nominale, paliers de 8–16 px. Accents de filets francs et surface claire stable. Deux panneaux ajustables de 45 à 65 % pour le code, sur formats larges. Empilement selon la place réelle du conteneur. |
| Typographie | Bricolage Grotesque pour les titres, Inter pour les commandes, IBM Plex Mono pour le code. Polices locales avec licences héritées. |
| Palette | Fond papier, encre bleutée, accent vert pour les actions. En sombre, ardoise et vert clair. En projection, fonds clairs et taille racine de 18 px. Safran réservé à la médiation, avec encre foncée. Les états comportent toujours un texte. |
| Contrôles | Boutons nommés, focus de 3 px, liens de navigation marqués par filet. Messages distincts pour initialisation, exécution, interruption, erreur et absence d’observation. Pas d’animation imposée. |
| Visualisations | Fenêtre RLE numérotée, valeurs et longueurs explicites, embranchements SVG calculés depuis les identités ou associations observées et alternatives textuelles. |
| Oral | Question et contexte en premier, notes et bilan à la demande. Les suggestions de comparaison et les relances suivent la politique de mode héritée. |

Le [prototype](lab/index.html) est la maquette exécutable. Les [captures avant/après](recette) montrent des fenêtres Chromium complètes. Les mesures de disponibilité du studio portent sur le même moteur et le même cas SQL. Les panneaux partagent le contexte d’essai, et l’observation expire après changement d’entrée ou de code.

Les conventions transversales sont centralisées dans [planches.css](lab/planches.css). Licences des trois polices dans [le dépôt](../../../site/assets/licences). Le graphe réutilisable reçoit des nœuds, des liens et une fonction de libellé. Le harnais d’identité et les oracles restent indépendants de cette représentation.

## Révision P3-F-R

La trame safran vient des marges de la planche Comics et reste cantonnée au portrait. Les filets d’encre et les bleus scientifiques structurent les titres et les encadrés. La pose frontale de repos issue de la planche officielle accompagne désormais les cinq espaces. Les textes évoquent une action propre à l’espace, et les interventions dynamiques du centre suivent l’état pédagogique. Les panneaux ajustables et les rendus scientifiques conservent leur structure. [Dossier artistique](MICROALBERT.md)
