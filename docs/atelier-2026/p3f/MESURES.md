# Recette visuelle, accessibilité et performances

## Mesures comparatives

À 1 280 × 720, avec le cas SQL initial terminé dans Chromium 156.0.8078.79, le cadre de l’éditeur passe de 456 × 234 px à 660 × 338 px, soit environ 109 % de surface supplémentaire au réglage par défaut. La mesure est celle du rectangle du cadre, indépendante du défilement en cours. Les scènes sont disponibles avant et après. [Avant](recette/avant.jpg) · [Après](recette/studio.jpg)

Le délai du premier essai SQL capturé, incluant la création du Worker et l’initialisation, passe de 2761 ms à 2376 ms. Il s’agit d’un seul échantillon de chaque côté, sur le même Cloud Linux et le même Chromium, avec profil Playwright neuf et serveur HTTP local. La suite P3-F inclut 8 exécutions chronométrées. Soixante changements de cas successifs ont pris 80 ms, avec 1 seul graphe présent dans la chronologie à la fin. Le laboratoire réutilise le cycle de vie du Worker existant. [Données avant](recette/avant.json) · [Données après](recette/interface.json)

Le tas V8 de la page, mesuré par CDP, passe de 3122656 octets avant le parcours à 8860876 octets après collecte déclenchée et réouverture du carnet. Les états des deux prélèvements diffèrent. Aucune conclusion de fuite ou de performance en classe ne peut être tirée de ces deux points. Aucun Worker ne reste au point de repos vérifié, et les ressources graphiques livrées sont des SVG statiques distribués localement. Les mesures ne couvrent ni la mémoire WebAssembly des Workers ni le RSS de Chromium.

## Matrice visuelle

Les 15 fenêtres parcourent cinq formats, de 390 × 844 à 1 920 × 1 080, dans les trois thèmes. Le journal conserve les résultats axe-core pour chaque couple. L’absence de débordement global est vérifiée à chaque taille. Les panneaux se juxtaposent sur poste et s’empilent sur mobile. Les contrôles du code et des grandes tables peuvent défiler dans leur région. [Journal et captures](recette)

Le zoom navigateur natif est réglé à 200 % dans les paramètres Chromium. La largeur CSS passe de 1 280 à 640 pixels, sans débordement global. Un contrôle distinct applique un zoom CSS à 200 % après le déroulement du parcours. [Zoom natif](recette/zoom.json) · [Capture](recette/zoom.jpg)

Le clavier a servi au lien d’évitement, au déclenchement d’une relance et au réglage du panneau. Les tables et alternatives textuelles exposent les données significatives. Le plus faible rapport relevé parmi les paires sondées est de 5.83:1, incluant les couleurs de code, d’actions, de texte et de focus. La recette automatisée et la lecture des fenêtres ne constituent pas une certification d’accessibilité. [Ratios](recette/contrastes.json)
