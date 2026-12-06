# Étude préalable et direction artistique

La version 2025 conserve une navigation compacte, des thèmes utiles en classe et un rapport direct entre énoncé et programmation. Le prototype P3-E préserve cette cohérence mais réserve une colonne à la mission dans le poste de travail et mêle préparation orale, bilan et historique. La refonte isole cinq points d'entrée et garde les domaines scientifiques ensemble quand ils doivent être comparés.

| Référence | Ce que nous retenons | Application |
|---|---|---|
| [VS Code](https://code.visualstudio.com/docs/editing/getting-started/userinterface) | Éditeur central, vues latérales persistantes, manipulation du partage d’écran | Deux panneaux adjacents, réglage accessible et contexte commun |
| [Thonny](https://thonny.org/) | Débogueur accessible et état courant explicite | Numéro d’état et provenance avant les variables |
| [Python Tutor](https://pythontutor.com/) · [Sorva](https://doi.org/10.1145/2483710.2483713) | Montrer l’identité et les liens comme modèle d’exécution | Graphe et alternative textuelle construits depuis les mêmes relations |
| [Chandler et Sweller](https://doi.org/10.1207/s1532690xci0804_2) | La juxtaposition peut limiter le travail de rapprochement | RLE entrée et restitution côte à côte, progression verticale au mobile |
| [Cleveland et McGill](https://doi.org/10.1080/01621459.1984.10478080) | Préférer position et longueur aux seuls codes couleur pour une comparaison | Indices et valeurs écrites, longueurs exactes des suites |
| [USWDS](https://designsystem.digital.gov/design-tokens/) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Rôles sémantiques de palette et d'espacement, réorganisation et focus | Jetons communs, commandes libellées, tests à plusieurs largeurs et ratios |

Une visualisation ne démontre aucun effet pédagogique par elle-même. La trace désigne des états capturés, les jointures du guide désignent des requêtes réellement exécutées et les conclusions restent liées au cas. Les références scientifiques P3-D et P3-E restent applicables.

## Deux concepts

**Atlas analytique.** Surface bleu ardoise et vert minéral, grilles de laboratoire, encadrés discrets. Très bonne continuité avec 2025 et densité contrôlée. Le compagnon ressort difficilement et la distinction entre science et médiation reste diffuse.

**Planches de recherche.** La navigation et le code restent institutionnels, avec une hiérarchie éditoriale plus nette. Des encres contrastées, l’accent safran et des encadrés à filet franc signalent des moments de médiation. MicroAlbert figure dans ces encadrés uniquement. Les mises en page rappellent des planches de bande dessinée sans imitation d’une œuvre existante. Concept retenu pour la séparation des rôles et le contraste en projection. Le risque d’agitation visuelle est limité par une mise en scène immobile, à une seule zone de médiation active à la fois.

## Critères fixés avant développement

Cinq espaces sans réinitialisation de l’essai. À 1 280 px le studio doit mettre code et observation côte à côte. À 390 px, empiler les panneaux sans défilement horizontal global. Faire mesurer la hauteur visible de l’éditeur au même état avant et après. Comparer les trois thèmes aux cinq formats demandés, le zoom et les cas longs. Exiger une réponse textuelle aux états et un focus visible. Capturer les fenêtres entières. CPython et Chromium doivent maintenir 9 références et 22 mutants détectés. Aucune requête externe durant l’usage. Les métriques de tas sont expérimentales et ne couvrent pas la mémoire WASM ou l’ensemble du navigateur.
