# Ingénierie pédagogique

## Formats de travail

| Fonction | Apprentissage | Entraînement | Simulation pédagogique |
|---|---|---|---|
| Support | Situation synthétique, contrat, rappel contextuel | Énoncé de la situation d'entraînement et contrat | Situation synthétique contextualisée, 60 minutes par défaut |
| Programmer, exécuter, exporter | Oui, avec environnement qualifié | Oui | Oui, y compris en fin de chronomètre |
| Tests | Essais, observation guidée et tests formatifs | Tests formatifs et bilan descriptif sur demande | Tests écrits par l'élève et console. Pas d'oracle pédagogique de l'atelier |
| Aides | Gradation, laboratoire et correction sur demande explicite | Indices sur demande, avec bilan; correction réservée au passage explicite vers l'apprentissage | Aides, corrections et laboratoires absents des ressources distribuées |
| Auto-explication et dialogue | Questions de compréhension et de transfert | Justifier un choix, un contre-exemple et un test | Repères neutres pour expliquer son travail à l'examinateur ou à l'enseignant |
| Données persistantes | Brouillon explicite et export; observations privées séparées | Brouillon et export | Brouillon et export; le chronomètre ne détruit ni ne bloque le travail |

La simulation n'est pas une passation officielle. Prévoir orientation temporelle, adaptation pédagogique locale, absence de classement et export reproductible. Les trois modes sont des contrats pour P3-B. La maquette P3-A illustre seulement l'interaction des laboratoires d'apprentissage et n'est pas une extension du portail.

## Aides et retour formatif

1. Comprendre la tâche. Reformuler l'entrée et le résultat et isoler la clause du contrat concernée.
2. Observer. Demander une prédiction sur une donnée minimale, puis offrir l'exécution ou une trace utile.
3. Raisonner. Suggérer une représentation, un invariant ou une décomposition de tâches. Retirer le support dans la variante suivante.
4. Expliquer une solution. Après action explicite au seul mode apprentissage, présenter un raisonnement, ses hypothèses, ses limites et une variante conforme. Éviter la révélation automatique après un échec.

Chaque question peut utiliser un sous-ensemble des niveaux, avec ordre croissant. Le niveau d'aide n'est pas une mesure d'autonomie. Un diagnostic fiable porte sur une observation, par exemple « le deuxième élément est absent pour ce jeu », avec comparaison attendue/obtenue, portée et prochain essai. Un échec ne prouve pas sa cause. Si plusieurs hypothèses subsistent, donner une observation discriminante. Statuts distincts pour exécution interrompue, dépendance indisponible, cas hors contrat, attente non satisfaite et réponse suffisante pour les seuls cas testés. Aucun service distant n'est nécessaire.

## Politique des tests et corrections

| Famille | Règle |
|---|---|
| Comportement | Tester entrées et résultats avec un oracle indépendant. Exécuter le code réel et conserver le cas minimal. Confronter au moins deux solutions conformes lorsque disponibles. |
| Types | Exiger un type seulement quand le contrat l'impose ou que la distinction est observable. Le booléen ne se réduit pas aux entiers 0 et 1 si le type booléen est demandé. |
| Frontières | Prévoir cas adjacent au seuil et à la borne, ordre des arguments, et cas hors contrat clairement étiquetés. |
| Propriétés | Tester des propriétés comme l'aller-retour ou la symétrie. Associer à un contre-exemple et à une spécification, pour éviter des solutions qui satisfont une propriété faible. |
| Implémentation | Contrôler nom, signature, fichier ou contrainte algorithmique uniquement si prescrits. Les contraintes internes ambigües demandent une lecture humaine. Aucune comparaison textuelle avec un corrigé. |
| Lecture humaine | Raisonnement, pertinence et diversité des tests, choix de modélisation, hypothèses d'égalité, explication orale et solutions alternatives. Aucune note officielle générée. |

Flottants comparés avec tolérance motivée par les opérations, par défaut aucune tolérance cachée. SQL comparé comme multiensemble si l'énoncé ne spécifie pas l'ordre, ce qui conserve la multiplicité. La géométrie se vérifie sur coordonnées, arêtes et références. Les données d'image se vérifient par dimensions et pixels. Une solution erronée sur un cas synthétique doit échouer à au moins un contrôle discriminant. Une exécution réussie fournit une preuve locale, sans prouver une correction générale.

## Matrice PACO et auto-évaluation

| Compétence | Activité | Trace d'auto-évaluation | Observation réservée à l'enseignant |
|---|---|---|---|
| Programmation | Produire un programme et le faire évoluer après un test | Je peux citer un test et sa sortie, montrer le code concerné et indiquer ce que le test couvre. | Pertinence de la décomposition, conformité, test de frontière et choix de correction. |
| Autonomie | Choisir le prochain essai et solliciter une aide adaptée | Je peux nommer mon blocage, dire ce que j'ai essayé et expliquer la prochaine action. | Qualité de l'initiative et réutilisation de l'aide. Les clics et le temps ne sont pas des indicateurs de maîtrise. |
| Compréhension | Prédire et tracer avant l'exécution | Je peux relier la différence entre prédiction et résultat à une donnée ou à une instruction. | Justification contre un cas discordant et explication d'une hypothèse. |
| Oral | Présenter un choix, un test, un résultat et une limite | Je peux répondre à « que se passe-t-il si cette hypothèse change ? ». | Clarté de la justification en dialogue. L'atelier conserve un guide d'observation sans barème officiel. |

Repères d'auto-évaluation utilisables sous chaque ligne, « je ne peux pas encore l'expliquer », « je peux le montrer avec un exemple », « je peux le justifier sur une variante ». L'enseignant peut noter une observation et un levier de progression dans son espace séparé. Aucun compte d'élève n'est nécessaire pour les maquettes.

## Protection statique et conception visuelle

Un rendu masqué reste lisible dans les ressources téléchargées. Préparer des manifestes de publication à liste positive, auditer aussi les archives transitives et distinguer l'artefact de simulation de celui contenant les aides. Un correctif privé ne doit apparaître ni dans les paquets publics, ni dans les caches, ni dans Git. Les maquettes utilisent des exemples synthétiques et un support local séparé de l'application. Originaux et extraits exacts du kit sont hors Git. Une observation enseignant doit rester hors télémétrie publique.

Le socle 2025 conserve ses conventions d'éditeur, console, navigation et thème. Reprendre caractères système, accent vert, titres hiérarchisés, cartes délimitées et contraste clair en vidéoprojecteur. Mettre la tâche et la prédiction avant les détails secondaires. MicroAlbert peut désigner discrètement une aide volontaire sous forme de libellé, sans animation ou masquage d'éditeur. Le prototype retient une aide textuelle seule. Examiner à la revue l'intérêt d'un compagnon, avec la possibilité explicite de s'en passer.
