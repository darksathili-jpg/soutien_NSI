# Persistance · contrat de stockage v1

L’application passe par `openStorage()` de P2-H, sur l’origine du portail. Elle utilise l’object store `preferences` existant, dans la base `atelier-nsi:2026:projets` de version physique 1. Les documents de mission occupent les clés `missions-p3g:A`, `missions-p3g:B` et `missions-p3g:C`. Les fiches et brouillons du gestionnaire gardent leur format et leurs clés. Une installation P2-H sans clé de mission ouvre un profil vide. Les carnets P3-F-R restent importables dans l’onglet Carnet. Ils ne contiennent pas le code de reprise de toutes les missions.

## Document portable

[Schéma v1](travail-v1.schema.json) et [validateur](lab/travail.mjs). L’enveloppe durable contient `revision` et `value`. Le JSON portable contient uniquement le document : mission, thèmes, mode, largeur des panneaux, espace, état du guide SQLite, brouillons par mission et carnet. Un brouillon garde le code et son programme de comparaison, l’hypothèse, l’explication, la stratégie, les données éditables et l’étape. Une exécution en cours reprend à une étape sans activité en vol. Le carnet conserve les données exactes de l’essai, son identifiant, les observations et les instantanés annotés conformément au format P3-F-R. Aucun Worker ni résultat actif n’est réactivé par l’import.

L’enveloppe IndexedDB est indépendante du format portable. Une version portable future inconnue est rejetée avant toute écriture. Avant une migration future, valider l’ancien document, construire le nouveau puis l’écrire dans une seule transaction. Une modification de version physique provenant d’un autre client ferme la connexion par `onversionchange`. La reprise peut alors nécessiter un client compatible avec la version ouverte.

## Écriture et conflits

1. Une modification change immédiatement l’indicateur. La file prend un instantané au terme d’un court délai et regroupe les modifications intermédiaires.
2. Une transaction lecture-écriture relit la révision du profil dans le même object store. Si la révision est celle attendue, elle écrit le document complet avec la révision suivante.
3. Seul l’événement `complete` déclenche le statut confirmé. Le rejet conserve le document en mémoire. Un conflit entre onglets n’est jamais fusionné automatiquement.
4. Si le navigateur quitte alors qu’une transaction ou une modification reste non confirmée, le gestionnaire `beforeunload` demande une confirmation lorsque le navigateur l’autorise. En cas d’arrêt brutal ou de fermeture imposée, seule la dernière révision confirmée est garantie.
5. Le profil est effacé uniquement après confirmation. Le marqueur de révision sans contenu empêche un onglet obsolète de recréer silencieusement le document.

Périmètre du quota : 4 Mio UTF‑8 par profil portable, dont 2 Mio pour le carnet compact, 500 entrées de carnet et 96 Kio par programme. Le dépassement fait échouer la sauvegarde et ne détruit pas la révision précédente. Un export de carnet seul est disponible indépendamment du document complet. Le navigateur peut refuser l’écriture pour des raisons de quota ou d’origine. Un refus est visible et la file reste réessayable. L’espace disque, le mode privé, le nettoyage du navigateur et les quotas d’origine dépendent du poste. Les profils A, B et C sont des espaces de travail locaux et ne procurent aucune séparation d’accès entre utilisateurs du même navigateur.

Le paquet effectue les requêtes vers le même serveur local. Aucun compte, service d’analyse d’usage ou collecte distante n’est prévu. Une production exportée reste un document modifiable et peut contenir des informations que l’élève y a saisies.

Les annotations créées en P3-G portent une copie exacte de leur contexte dans l’instantané. L’import vérifie cette concordance et refuse un changement accidentel d’essai, de cas ou d’état. Les carnets P3-F-R sans ce champ restent lisibles. Ce contrôle de cohérence ne constitue pas une signature.
