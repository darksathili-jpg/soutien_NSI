# Contrats exécutables

- RLE-stockage v1. Couples [compteur, valeur] avec entiers, compteur de 1 à 2^bits−1 et valeur entre 0 et 5. Reconstruire indépendamment en parcourant les couples stockés et comparer à l’entrée. La sortie annoncée doit être celle reconstruite depuis ces couples. Le booléen du programme et les couples avant stockage sont hors oracle. Des segmentations différentes sont admissibles. Ce contrat porte sur des entiers bornés, pas sur un flux binaire empaqueté.
- Références v1. Comparer les liens et coordonnées avant/après, avec deux sommets distincts ayant la même valeur et deux faces partageant un sommet. La qualification de l’identité compare les relations d’équivalence entre les étiquettes, indépendamment de leurs numéros. Le transfert réattache uniquement le second assemblage.
- SQL v1. Comparer projection et tuples aux lignes synthétiques, calculer le résultat de référence par rapprochement des clés et filtre, puis tester d’autres données dans le vrai SQLite. Préserver la multiplicité. L’ordre est contrôlé lorsqu’il est prescrit. Le plan SQLite reste facultatif et sans effet sur la conformité. Une sortie divergente ne suffit pas à isoler la clause responsable.
- Événement v1. Identifiant, code, entrées et tâche immuables par exécution. L’éditeur courant n’est jamais implicitement le code qui a produit un résultat ancien. Écriture, révision des entrées et changement de laboratoire invalident la vue. L’accès au transfert est suspendu pendant l’exécution.
- Diagnostic v1. Les catégories d’exécution sont distinctes des catégories de contrat. Données et textes sont affichés comme texte. Les vérifications sont formatives et limitées à l’observation et aux jeux effectivement testés.

## Matrice de déclenchement

| Constat | Déclencheur | Expérience proposée |
|---|---|---|
| Syntaxe, exception | Compilation distincte d’exécution, ligne du programme quand disponible | Isoler la ligne puis réduire l’entrée. |
| Dépendance, délai, arrêt | Chargement local, minuterie de phase ou demande de l’élève | Vérifier le paquet, réduire le cas ou reprendre. |
| Précondition, format | Domaine d’entrée, variable résultat absente ou observation non exploitable | Corriger l’entrée ou contrôler types et clés. |
| Écart fonctionnel, invariant | Divergence avec l’oracle, ou relation interne violée | Comparer un cas minimal, puis une seule variation. |
| Conforme, insuffisant | Tous les cas observés conformes, ou aucune observation exploitable | Justifier un contre-exemple et proposer un cas discriminant. |

Le [schéma 1.1](../p3ar/SCHEMA.md) reste la référence du contenu. L’extension [Diagnostic v1](diagnostic-v1.schema.json) décrit l’observation distinctement, et les déclencheurs sont les adaptateurs exécutables de contrat. Aucune migration des contenus 1.1 n’est requise. L’aide graduée part du contrat, propose une observation guidée, invite à écrire une hypothèse puis oriente vers une stratégie. En entraînement, elle s’arrête au niveau 2. La simulation reste un artefact séparé du catalogue 1.1 et ne charge pas ce laboratoire. Les solutions synthétiques sont des fichiers séparés, demandés explicitement dans le transfert en apprentissage. Une application statique n’empêche pas l’accès direct aux sources déjà distribuées. La simulation doit être assemblée avec la projection de simulation et ses supports approuvés uniquement.

## Faux positifs et limites

Le test RLE décode le stockage indépendamment, sans lire le booléen `identique`. Il accepte des découpages différents. Sur un jeu où le stockage est déjà sans perte, le contrat comportemental ne peut pas distinguer deux chemins d’exécution équivalents. Les entrées discriminantes comportent notamment les frontières, une suite vide et plusieurs valeurs. Un programme conçu pour connaître et imiter tous les cas accessibles reste hors des garanties.

Pour SQL, la jointure peut être remplacée par une sous-requête équivalente. Un jeu supplémentaire change les relations entre identifiants pour départager des requêtes qui coïncident sur un jeu nominal. L’oracle ne conclut pas qu’une clause précise est fautive. Pour les références, les identifiants sont comparés comme relations et les coordonnées indépendamment. Ce contrôle qualifie les traces rapportées, pas les détails internes de toute implémentation.
