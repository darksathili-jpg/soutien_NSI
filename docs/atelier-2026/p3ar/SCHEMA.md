# Schéma pédagogique 1.1.0

Le [schéma 1.0.0](../p3a/pedagogie.schema.json) et son validateur restent consultables et inchangés. Le [schéma 1.1.0](pedagogie.schema.json) ajoute une validation de catalogue et des règles interchamps dans `verifier.py`. Le programme vérifie les identifiants, les modes des enfants, les sources et références autorisées et le registre d'oracles. Un diagnostic pointe vers un test automatique et son mode doit être visible là où ce test est disponible.

## Migration de 1.0 à 1.1

1. Passer `schema_version` à `1.1.0`. Vérifier les identifiants et renseigner les sources synthétiques du registre local. Pour un corpus privé, passer un registre explicite de références habilitées au validateur privé; aucun registre officiel n'est distribué.
2. Donner des identifiants aux tests et leur associer des modes inclus dans ceux de la question. Un ancien oracle textuel doit soit être conservé comme critère de lecture humaine, soit être implémenté dans `contrats-v1.json` avec données, laboratoire et résultat attendu. Le validateur n'invente aucune correspondance.
3. Rattacher chaque diagnostic à une observation automatique identifiée et vérifier les modes de l'aide, du laboratoire et de toute correction. Une correction confidentielle est une référence de registre réservée au catalogue privé. Une correction distribuable est une production synthétique séparée, sur demande explicite, en apprentissage.
4. Si la question est mobilisable en simulation, lui associer explicitement un support neutre approuvé distinct du laboratoire. Générer la projection de simulation, limitée aux identifiants et aux références de ses supports. Produire cet artefact en copiant uniquement les supports approuvés et la projection. Les tests, aides, corrections, diagnostics et sources du laboratoire en sont exclus.

Les trois exemples ont été migrés vers un catalogue d’apprentissage synthétique. Le catalogue est contrôlé à la fois sur les cas valides et sur des cas invalides, dont la tentative d’utiliser une source de laboratoire comme support de simulation. Le fichier `contrats-v1.json` contient des attentes exécutées avec CPython et rejouées avec le Worker Pyodide. Le navigateur importe les mêmes données d’essai et vérifie les résultats JSON. Aucun oracle n'évalue une intention, un oral, une compétence ou la qualité d’une justification.
