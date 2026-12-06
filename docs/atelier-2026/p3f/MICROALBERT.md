# MicroAlbert · référentiel P3-F-R

Le propriétaire a autorisé l’utilisation et l’adaptation des deux planches dans Atelier NSI 2026. La planche transparente transmise est la source du personnage. La seconde fournit la référence de style. Le SVG de MicroAlbert-Studio a été retiré du code actif, avec ses variantes et son générateur. L’historique audité conserve la livraison antérieure.

| Nom transmis | Format détecté et taille | SHA-256 |
|---|---|---|
| microalbert-sprites-original.png | PNG RGBA, 1086 × 1448 | `3df202bf440b66933c6ff6319131534edf29304aa2de96e1bc73fce7da8c736a` |
| microalbert-comics-reference.png | WebP RGB, 1152 × 1536 | `5617596a68658c0c098a685d9395fa9e525bc0c0c9e7ea65dfaa3902736600fc` |

Les octets des deux fichiers correspondent au manifeste fourni. L’extension de la copie privée `8493.webp` reflète le format réel. Les deux planches sont conservées à l’octet près hors Git. La branche de revue contient les vignettes autorisées et le manifeste, sans publier les planches intégrales.

## Découpe et contrôle

La grille est composée de cellules de 362 px, rangées dans l’ordre face, gauche, droite et dos. Les colonnes correspondent aux deux pas et à la pose de repos au centre. Les vignettes conservent le rectangle complet, transparence résiduelle comprise. Le manifeste relève les boîtes alpha brutes et au seuil de 8 sur 255. Ce seuil est utilisé pour mesurer les silhouettes et signaler une coupe, sans filtrer les images exportées. Des pixels très transparents atteignent des bords de certaines cellules. La chevelure et les chaussures visibles restent à l’intérieur des rectangles.

L’ancrage mesuré correspond au centre horizontal de la boîte de silhouette et à sa dernière ligne. Dans une même orientation, les appuis verticaux varient d’au plus un pixel au seuil retenu. Les décalages horizontaux d’origine sont conservés. Une animation future devra utiliser les ancres et faire l’objet d’une recette distincte. La pose frontale de repos est statique dans les cinq espaces et les interventions changent de texte selon le contexte. [Manifeste](lab/microalbert/manifeste.json) · [Comparaison agrandie](recette/p3fr/comparaison.png)

## Direction artistique

La planche Comics associe dessin encré, papier clair et éclats safran et bleu. La refonte reprend les filets francs et la trame périphérique, avec le turquoise de la palette scientifique. Les trames restent sur les bords des bandeaux et dans les cadres du compagnon. Les illustrations scientifiques existantes décrivent les données réelles : bande de valeurs, graphe d’identités et arcs de relations. Le code et les résultats gardent leurs aplats. La lecture en projection conserve un fond clair. [Jetons et composition](lab/planches.css)

La vérification Chromium compare le rectangle source au sprite dans les douze cas et mesure l’absence de recouvrement par les portraits. L’inspection visuelle des captures a vérifié la pose, les proportions et la séparation des illustrations et des commandes. Le dossier permet la revue artistique indépendante de ChatGPT et du propriétaire. **R13 reste PARTIEL en attendant cette revue.**
