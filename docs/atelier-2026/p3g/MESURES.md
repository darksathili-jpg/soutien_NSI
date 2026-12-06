# Mesures P3-G

Seuils définis avant essai dans [l’étude](ETUDE.md) à partir du protocole P2-H. Linux Cloud, quota de deux cœurs et 8 Gio, CPU Intel Xeon Platinum 8573C, Chromium 156.0.8078.79, serveur HTTP local. Chaque campagne utilise son propre contexte Chromium. Les campagnes et une partie de la recette ont tourné en parallèle sur ce poste partagé. Les délais ne constituent pas une mesure isolée sur une machine élève.

La campagne A compte le temps monotone réellement écoulé et une seule navigation principale. La campagne B compare les sorties de chaque Worker à un résultat attendu et alterne avec des parcours UI. Le journal enregistre les sélections, l’arrêt, le temps complet des essais, le nombre de Workers au repos et le tas JavaScript. Le RSS est échantillonné séparément par les descendants du PID Chromium. L’accès à `smaps_rollup` a été refusé et le PSS reste indisponible. Le tas de la page ne couvre ni toute la mémoire Blink ni la mémoire WebAssembly.

Données [dans le dossier de résultats](recette/resultats). Les états d’un autre scénario ne sont pas utilisés pour inférer une fuite. **G344 reste PARTIEL.**
