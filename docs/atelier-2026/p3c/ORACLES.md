# Qualification et limites

L’interface charge un catalogue de contrats commun et exécute des adaptateurs par famille. L’instantané de l’essai fournit les entrées. L’explorateur affiche la première divergence, puis permet de sélectionner chaque cas. Les références sont capturées par le harnais avec `is`, sur les mêmes objets avant et après l’appel à `transformer`. Les drapeaux facultatifs renvoyés par le programme sont comparés à ces constats. Le laboratoire RLE garde la sortie déclarée distincte du verdict, reconstruit le stockage indépendamment et contrôle les types Python avant sérialisation JSON.

SQLite crée une base en mémoire par requête et perturbe les parcours sans modifier la requête de l’élève. Les jeux varient les insertions et exercent les clés jour et code. Les tuples attendus sont construits indépendamment en JavaScript. Le plan du moteur reste facultatif. En P3-B, le témoin sans tri renvoie E2, E3, E5, tandis que le pragma donne E5, E3, E2 dans SQLite 3.39.0. En CPython local, la version SQLite observée est 3.53.1. La version 3.46.1 était celle de la contre-expertise antérieure, pas celle du laboratoire de cette mission. Un tri peut résister au pragma par effet du plan. La garantie du tri extérieur et l’absence d’égalité indéterminée entre lignes distinctes exigent aussi une lecture humaine.

## Mutation et alternatives

Le corpus versionné décrit la modification et la propriété visée dans [corpus.mjs](recette/corpus.mjs). Le cas discriminant et le diagnostic exact se trouvent dans les sorties CPython et Chromium. Le score est le nombre de mutants non équivalents détectés divisé par le nombre de mutants non équivalents spécifiés à l’avance. Le seul équivalent déclaré ajoute un commentaire, sans changer l’exécution. Chaque moteur exécute également huit programmes conformes. Pour le SQL, jointure et sous-requête IN sont toutes deux admises sur le contrat de sélection. Le rapport agrégé est qualifié séparément.

Sur les quatre cas RLE, les nombres de couples sont 4, 4, 0, 3 pour le fractionnement, et 11, 8, 0, 259 pour le couple unitaire. Les sorties reconstruites sont identiques aux entrées. Le premier programme économise des couples sur ces jeux. Le second privilégie la simplicité et satisfait le contrat. Ces comptes ne mesurent ni la mémoire des objets Python ni la taille d'un flux binaire. Aucun seuil de compacité n'entre dans l'oracle.

## Faux positifs et faux négatifs

Les déclarations falsifiées, la reconstruction contournant le stock et l’ordre fortuit sont reproduits puis rejetés. Une solution qui mémorise tous les jeux publics, un plan qui ne réagit pas au pragma ou une entrée hors domaine peuvent encore masquer une erreur. Les exercices sont formatifs. Le Worker ne sert pas à certifier un candidat.

Les oracles comparent les observables du contrat. Des noms de colonnes différents et des numéros d'identité différents sont admissibles lorsque les valeurs ou relations correspondent. L’interface d’observation attend des listes de résultats compatibles avec JSON et, pour SQL, associe le résultat à la dernière requête instrumentée. Un script d’exploration qui exécute ensuite une autre requête doit réorganiser ses essais pour produire une observation non ambiguë. Une exception de l’outil ou un cas ambigu doit être étudié avant d’être interprété comme une erreur dans la stratégie. Aucun bénéfice d’apprentissage n’est revendiqué.

Si le Worker s’arrête sur une exception de compilation ou d’exécution, le diagnostic indique la phase et, lorsque disponible, le numéro du cas. L’explorateur affiche la série d’observations quand celle-ci aboutit. Aucun résultat n’est attribué aux cas qui n’ont pas été exécutés.

**Résultat mesuré.** CPython et Chromium/Pyodide détectent chacun 16 mutants non équivalents sur 16 et acceptent 8 programmes de référence sur 8. Le mutant de commentaire demeure équivalent. Le mutant de type flottant est détecté à partir du type Python capturé avant la sérialisation des nombres. Les deux moteurs concordent sur la catégorie de chaque résultat du corpus. [CPython](recette/cpython.json) · [Chromium](recette/chromium-corpus.json)
