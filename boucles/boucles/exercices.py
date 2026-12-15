# Archives de l’Alliance — Première NSI
# Compléter les fonctions, puis utiliser le bouton Exécuter de Thonny.
# Les tests proposés dans le site peuvent être reproduits ici.


# Mission 1, exercice 1 — Balise caractère par caractère
# Afficher chaque caractère de texte sur sa propre ligne, sans utiliser les indices.
# Chaîne éventuellement vide.
def balise(texte):
    pass


# Mission 1, exercice 2 — Signal répété
# Afficher « Bip » pour chacun des caractères de texte, puis « Fin » une seule fois.
def signal(texte):
    pass


# Mission 1, exercice 3 — Compter les caractères
# Renvoyer le nombre de caractères sans len(). Initialiser un compteur à zéro.
def longueur(texte):
    pass


# Mission 2, exercice 1 — De 1 à n
# Renvoyer la liste des entiers de 1 à n inclus (n entier ≥ 0), en utilisant une boucle
# et append.
def numeros(n):
    pass


# Mission 2, exercice 2 — Compte à rebours
# Afficher les entiers de n à 1 inclus, puis « Décollage ». n ≥ 0.
def decompte(n):
    pass


# Mission 2, exercice 3 — Canaux pairs
# Renvoyer les entiers pairs entre 0 et n inclus, n ≥ 0, sans if.
def pairs(n):
    pass


# Mission 3, exercice 1 — Journal indexé
# Afficher chaque indice suivi du caractère correspondant, séparés par un espace.
def journal(texte):
    pass


# Mission 3, exercice 2 — Calibrer les mesures
# Doubler sur place chaque entier du tableau t ; renvoyer None (pas de return de
# valeur).
def calibrer(t):
    pass


# Mission 3, exercice 3 — Écarts successifs
# Renvoyer la liste des différences t[i+1] - t[i] entre valeurs voisines (tableau
# d’entiers). Moins de deux valeurs : liste vide.
def ecarts(t):
    pass


# Mission 4, exercice 1 — Compter les alertes
# Renvoyer le nombre de mesures strictement supérieures à seuil.
def alertes(t, seuil):
    pass


# Mission 4, exercice 2 — Filtre de sécurité
# Renvoyer la liste des mesures comprises entre 10 et 20 inclus.
def filtre(t):
    pass


# Mission 4, exercice 3 — Occurrences
# Renvoyer le nombre d’occurrences du caractère c dans texte, sans count. c est une
# chaîne de longueur 1.
def occurrences(texte, c):
    pass


# Mission 5, exercice 1 — Affichage avec while
# Afficher 1 à n inclus (n ≥ 0) uniquement avec while.
def affiche(n):
    pass


# Mission 5, exercice 2 — Charge progressive
# Renvoyer le nombre de cycles nécessaires pour atteindre au moins seuil en ajoutant 3
# unités à chaque cycle. seuil entier ≥ 0, charge initiale 0.
def cycles(seuil):
    pass


# Mission 5, exercice 3 — Troisième parcours du message
# Afficher chaque caractère de texte sur une ligne avec while et un indice. Chaîne
# éventuellement vide.
def lire_while(texte):
    pass


# Mission 6, exercice 1 — Somme des mesures
# Renvoyer la somme des entiers de t, sans sum. La somme du tableau vide vaut 0.
def total(t):
    pass


# Mission 6, exercice 2 — Moyenne des mesures
# Renvoyer la moyenne de t, tableau non vide de nombres. Ne pas utiliser sum.
def moyenne(t):
    pass


# Mission 6, exercice 3 — Maximum et recherche
# Écrire maximum(t), t non vide, sans max ; puis contient(t, cible), tableau
# éventuellement vide, sans in pour la recherche.
def maximum(t):
    pass

def contient(t, cible):
    pass


# Mission 7, exercice 1 — Rectangle
# Afficher L lignes de C étoiles contiguës, avec deux boucles for. L et C entiers ≥ 0 ;
# si C=0, chaque ligne est vide.
def rectangle(L, C):
    pass


# Mission 7, exercice 2 — Somme d’une grille
# Renvoyer la somme des entiers du tableau de tableaux g ; des lignes peuvent être
# vides.
def somme_grille(g):
    pass


# Mission 7, exercice 3 — Coordonnées des anomalies
# Renvoyer une liste de tuples (i,j) des cases négatives d’une grille g, dans l’ordre
# ligne puis colonne.
def anomalies(g):
    pass


# Mission 8, exercice 1 — Triangles croissant et inversé
# Écrire triangle(n) avec for et triangle_while(n) avec while, puis triangleInverse(n)
# avec for. n ≥ 0. Une ligne par rangée.
def triangle(n):
    pass

def triangle_while(n):
    pass

def triangleInverse(n):
    pass


# Mission 8, exercice 2 — Triangle aligné à droite
# Écrire triangleGauche(n), nom conservé du notebook : afficher n lignes, alignement à
# droite (n-i espaces puis i étoiles). n ≥ 0.
def triangleGauche(n):
    pass


# Mission 8, exercice 3 — Pyramide centrée
# Écrire pyramide(b) pour une largeur impaire positive b. Ajouter une assertion de
# précondition. Ne pas afficher d’espaces à droite.
def pyramide(b):
    pass
