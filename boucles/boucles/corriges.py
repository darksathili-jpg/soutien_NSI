# Corrigés de référence — Python 3


# Mission 1, exercice 1 — Balise caractère par caractère
def balise(texte):
    for c in texte:
        print(c)


# Mission 1, exercice 2 — Signal répété
def signal(texte):
    for c in texte:
        print("Bip")
    print("Fin")


# Mission 1, exercice 3 — Compter les caractères
def longueur(texte):
    n = 0
    for c in texte:
        n = n + 1
    return n


# Mission 2, exercice 1 — De 1 à n
def numeros(n):
    t = []
    for i in range(1, n + 1):
        t.append(i)
    return t


# Mission 2, exercice 2 — Compte à rebours
def decompte(n):
    for i in range(n, 0, -1):
        print(i)
    print("Décollage")


# Mission 2, exercice 3 — Canaux pairs
def pairs(n):
    t = []
    for i in range(0, n + 1, 2):
        t.append(i)
    return t


# Mission 3, exercice 1 — Journal indexé
def journal(texte):
    for i in range(len(texte)):
        print(i, texte[i])


# Mission 3, exercice 2 — Calibrer les mesures
def calibrer(t):
    for i in range(len(t)):
        t[i] = 2 * t[i]


# Mission 3, exercice 3 — Écarts successifs
def ecarts(t):
    r = []
    for i in range(len(t) - 1):
        r.append(t[i+1] - t[i])
    return r


# Mission 4, exercice 1 — Compter les alertes
def alertes(t, seuil):
    n = 0
    for x in t:
        if x > seuil:
            n += 1
    return n


# Mission 4, exercice 2 — Filtre de sécurité
def filtre(t):
    r = []
    for x in t:
        if 10 <= x and x <= 20:
            r.append(x)
    return r


# Mission 4, exercice 3 — Occurrences
def occurrences(texte, c):
    n = 0
    for lettre in texte:
        if lettre == c:
            n += 1
    return n


# Mission 5, exercice 1 — Affichage avec while
def affiche(n):
    i = 1
    while i <= n:
        print(i)
        i += 1


# Mission 5, exercice 2 — Charge progressive
def cycles(seuil):
    charge = 0
    n = 0
    while charge < seuil:
        charge += 3
        n += 1
    return n


# Mission 5, exercice 3 — Troisième parcours du message
def lire_while(texte):
    i = 0
    while i < len(texte):
        print(texte[i])
        i += 1


# Mission 6, exercice 1 — Somme des mesures
def total(t):
    s = 0
    for x in t:
        s += x
    return s


# Mission 6, exercice 2 — Moyenne des mesures
def moyenne(t):
    assert len(t) > 0
    s = 0
    for x in t:
        s += x
    return s / len(t)


# Mission 6, exercice 3 — Maximum et recherche
def maximum(t):
    assert len(t) > 0
    m = t[0]
    for x in t:
        if x > m:
            m = x
    return m

def contient(t, cible):
    for x in t:
        if x == cible:
            return True
    return False


# Mission 7, exercice 1 — Rectangle
def rectangle(L, C):
    for i in range(L):
        ligne = ""
        for j in range(C):
            ligne += "*"
        print(ligne)


# Mission 7, exercice 2 — Somme d’une grille
def somme_grille(g):
    s = 0
    for ligne in g:
        for x in ligne:
            s += x
    return s


# Mission 7, exercice 3 — Coordonnées des anomalies
def anomalies(g):
    r = []
    for i in range(len(g)):
        for j in range(len(g[i])):
            if g[i][j] < 0:
                r.append((i,j))
    return r


# Mission 8, exercice 1 — Triangles croissant et inversé
def triangle(n):
    for i in range(1, n+1):
        print("*" * i)

def triangle_while(n):
    i = 1
    while i <= n:
        print("*" * i)
        i += 1

def triangleInverse(n):
    for i in range(n, 0, -1):
        print("*" * i)


# Mission 8, exercice 2 — Triangle aligné à droite
def triangleGauche(n):
    for i in range(1, n+1):
        print(" " * (n-i) + "*" * i)


# Mission 8, exercice 3 — Pyramide centrée
def pyramide(b):
    assert b > 0 and b % 2 == 1
    h = (b+1)//2
    for i in range(h):
        print(" " * (h-1-i) + "*" * (2*i+1))
