# Barrières P3-C

| Barrière | Statut | Preuve |
|---|---|---|
| G246 | PASS | 308 fichiers protégés, 79 originaux contrôlés, changement limité au dossier P3-C. |
| G247 | PASS | [Étude et critères](ETUDE.md). |
| G248 | PASS | Schéma de correction 1.0, six documents structurés et variantes exécutables. |
| G249 | PASS | Contradiction P3-B reproduite, vue et diagnostic fondés sur le cas mesuré en P3-C. |
| G250 | PASS | Booléen RLE falsifié et déclaration d’identité contredite, rejetés dans Chromium. |
| G251 | PASS | Sélecteur de cas et navigation clavier réelle. |
| G252 | PASS | Cas 2 affiché par défaut au premier écart, puis retour au cas 1 vérifié. |
| G253 | PASS | Ordre nominal fortuit et inversion réels sous SQLite 3.39.0. |
| G254 | PASS | Permutations d’insertion, clé secondaire et prédicats discriminants. |
| G255 | PASS | Catalogue v2, adaptateurs indépendants et observation des objets et requêtes. |
| G256 | PASS | Corpus synthétique exécuté dans CPython et Chromium. |
| G257 | PASS | [Analyse des limites](ORACLES.md). |
| G258 | PASS | Variantes unitaires, fractionnées, mutation/réaffectation, jointure et sous-requête. |
| G259 | PASS | Dossier RLE avec invariant, trace, alternatives et transfert. |
| G260 | PASS | Comptes de couples mesurés et distinction avec taille binaire. |
| G261 | PASS | Dossier objet, variantes et phase de réattachement. |
| G262 | PASS | Identités Python réellement observées sur objets égaux en valeur. |
| G263 | PASS | Dossier SQL, sélection, projection, multiplicité, tri et agrégation. |
| G264 | PASS | Requêtes et résultats exécutés dans SQLite réel. |
| G265 | PASS | Huit programmes de référence qualifiés dans chaque moteur. |
| G266 | PASS | Aides issues du contrat actif, corrections initiales et de transfert distinctes. |
| G267 | PASS | Ressources synthétiques seulement, demande explicite, accès masqué en entraînement, projection simulation préservée. |
| G268 | PASS | Rejeu P3-B et tests P3-C de reprise et brouillon; stockage durable du socle inchangé. |
| G269 | PASS | Clavier, trois thèmes, neuf combinaisons de format/thème et captures. |
| G270 | PASS | [Décision](DECISION.md) et vérification GitHub du paquet de revue. |

Les statuts et les captures concernent des scénarios techniques sur données synthétiques. R13 reste PARTIEL et G161 reste BLOCKED. Les vérifications incomplètes d’axe restent dans la trace avec les limites d’accessibilité de cette recette.

## Attestation de transfert

Les 50 fichiers du commit public `214c5cc38a88e373b6aced31cb62e983f79e92f3` ont répondu HTTP 200 sans authentification et correspondent octet pour octet aux fichiers audités. Leur ascendance reprend uniquement le dossier public de revue P3-B. Le contrôle a retrouvé `main` à `5f058924130b44cb2d6a9a8576a0dd68e37ce3a0`, Pages configuré sur `main` et aucune exécution Actions sur `revue-p3c`. [Dossier public](https://github.com/darksathili-jpg/soutien_NSI/tree/revue-p3c/docs/atelier-2026/p3c)
