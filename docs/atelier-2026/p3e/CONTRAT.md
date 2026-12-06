# Référentiel PACO et contrat v1

| Compétence | Activité | Observable technique | Appréciation humaine |
|---|---|---|---|
| Programmation | Modifier, puis confronter le programme à un cas frontière. | Programme et données lancés, diagnostic, invariants et cas précis. | Justesse du raisonnement, stratégie choisie, limites de couverture. |
| Autonomie | Faire une hypothèse et choisir un essai qui départage deux explications. | L’essai, lorsqu’il est effectivement lancé. | Pertinence de l’essai et de la demande d’aide. Le temps, les échecs et les clics ne sont pas utilisés. |
| Compréhension | Expliquer un état, un lien, une projection ou une multiplicité. | État du harnais et résultat pour un cas. | Cohérence du raisonnement, exemples, portée du constat. |
| Oral | Répondre, préciser, justifier, reformuler puis transférer. | Présence d’une préparation ou d’une auto-évaluation si renseignée. | Dialogue et justification dans le mode de communication de l’élève. |

Le [catalogue](lab/questions-v1.json) constitue la matrice des questions et relances. Chaque entrée précise laboratoire, contrats, compétence, objectif, activité, relances graduées, éléments à comparer, appréciation humaine et transfert. Le [schéma](paco-v1.schema.json) valide les deux formats JSON indépendants. Les documents pédagogiques 1.1 hérités restent inchangés.

Le carnet situe les entrées par laboratoire, contrat, identifiant opaque d’essai, cas, état et question. Un cas et un état sont locaux à un essai. Les données de l’essai et son programme sont des faits sur l’exécution. Les hypothèses, stratégies, annotations, auto-explications et auto-évaluations sont déclaratives. Une appréciation est saisie manuellement dans un champ identifié. L’application n’authentifie pas son auteur. Les essais désactivés et les entrées importées sont historiques.

Le carnet v1 est conservé en mémoire jusqu’à fermeture puis réouvert explicitement depuis un export JSON local. Il est borné à 500 entrées et 2 Mio. L’import applique une validation avant remplacement. Pour l’intégration durable, le socle P2-H fournit les transactions, la gestion d’erreur et le stockage IndexedDB dans `session-2026/projets/stockage.mjs`. Prévoir un adaptateur de document pédagogique versionné dans ce stockage, avec une clé liée au projet, contrôle des écritures concurrentes, gestion de quota et import/export identiques. La livraison P3-E ne crée aucune base concurrente. Le carnet complet et les brouillons restent des objets distincts.

L’accès aux exemples exécutables, comparaisons et relances d’oral est explicite en apprentissage. En entraînement, les ressources d’aide du diagnostic suivent le moteur précédent et les voies de correction sont bloquées dans l’application. Les fichiers de correction du dossier de revue restent accessibles comme sources publiques synthétiques. Le dossier de revue n’est pas destiné à une simulation. La qualification de l’artefact séparé de simulation relève de P5.

Le filtre AST retire les nœuds `pass` avant comparaison, sans décider l’équivalence d’un programme. L’accès au transfert en modification requiert un changement structurel retenu, des cas indépendants conformes et une justification déclarée. L’adéquation de cette justification et de la stratégie au contrat relève du dialogue. Le guide SQLite reste réservé au contrat initial, avec contrôle dans l’interface et dans le Worker.
