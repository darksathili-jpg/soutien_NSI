# Mesures P3-G

Seuils définis avant essai dans [l’étude](ETUDE.md) à partir du protocole P2-H. Linux Cloud, quota de deux cœurs et 8 Gio, CPU Intel Xeon Platinum 8573C, Chromium 156.0.8078.79, serveur HTTP local. Chaque campagne utilise son propre contexte Chromium. Les campagnes et une partie de la recette ont tourné en parallèle sur ce poste partagé. Les délais ne constituent pas une mesure isolée sur une machine élève.

La campagne A compte le temps monotone réellement écoulé et une seule navigation principale. La campagne B compare les sorties de chaque Worker à un résultat attendu et alterne avec des parcours UI. Le journal enregistre les sélections, l’arrêt, le temps complet des essais, le nombre de Workers au repos et le tas JavaScript. Le RSS est échantillonné séparément par les descendants du PID Chromium. L’accès à `smaps_rollup` a été refusé et le PSS reste indisponible. Le tas de la page ne couvre ni toute la mémoire Blink ni la mémoire WebAssembly.

Données [dans le dossier de résultats](recette/resultats). Les états d’un autre scénario ne sont pas utilisés pour inférer une fuite. **G344 reste PARTIEL.**

## Premier passage et relance

La première campagne A s’est arrêtée à 1 080,046 secondes, au délai d’attente d’un changement de mission. La première campagne B a exécuté 224 cycles vérifiés, puis une exécution a renvoyé une erreur de chargement locale. Ces deux campagnes sont en échec au regard du protocole et leurs journaux sont conservés. [A](recette/resultats/A-v1.jsonl) · [B](recette/resultats/B-v1.jsonl)

L’atelier possède une commande de rechargement des sources après échec. La recette Chromium a bloqué une source de mission, vérifié l’état indisponible, puis rouvert la mission après rétablissement du serveur. L’enregistrement et l’export fonctionnent aussi pendant une déconnexion simulée par Chromium après ouverture de la page. [Connexion et reprise](recette/resultats/connexion.json)

Les deux campagnes ont été relancées après correction, avec serveur et tests sous un superviseur commun. La série comparative courte C de douze cycles par version est terminée. Elle compare des observations homologues et ne remplace ni la séance longue ni la série de 300 cycles. [Synthèse mesurée](recette/resultats/endurance-observee.json) · [C P3-F-R](recette/resultats/C-p3fr.jsonl) · [C P3-G](recette/resultats/C-p3g.jsonl)
