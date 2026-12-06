# Préparation des sprites P3-F-R

Le manifeste transmis a permis de contrôler les deux empreintes avant l’intégration. La validation de format accepte la référence Comics en WebP RGB, conformément à sa signature réelle. Le PNG RGBA reste requis pour la planche de sprites.

Le découpage est déterministe et sans rééchantillonnage. Il conserve les trois cellules de chaque rangée, ainsi que le cadrage d’origine. Un contrôle de silhouette distingue la transparence résiduelle et vérifie que l’alpha au seuil de 8 sur 255 ne touche aucun bord. Le seuil ne modifie aucun pixel source ou exporté. L’appui est estimé par la dernière ligne de la silhouette. Le point horizontal est le centre de sa boîte. Ces ancres décrivent les images, sans modifier la pose.

Depuis la racine du dépôt, avec Pillow installé et les fichiers transmis disponibles localement :

```sh
python3 docs/atelier-2026/p3f/sprites/extraire.py \
  microalbert-sprites-original.png microalbert-comics-reference.png extraction
```

Le dossier de sortie doit être nouveau. Les planches y restent byte pour byte identiques. Les vignettes sont relues et comparées à leurs rectangles RGBA source avant la livraison.
