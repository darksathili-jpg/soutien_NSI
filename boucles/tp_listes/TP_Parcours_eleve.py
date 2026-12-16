# MicroAlbert | Première NSI | Parcours et voisins
# Compléter les fonctions dans Thonny. Activer les tests au fur et à mesure.
# Les exercices de lecture et de correction sont dans la fiche Word.


# Exercice 04 : Compter les cases positives
def compter_positifs(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert compter_positifs([[1, -2, 0], [3]]) == 2
# assert compter_positifs([]) == 0
# assert compter_positifs([[], [-3, 0]]) == 0


# Exercice 05 : Localiser toutes les occurrences
def positions(G, cible):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert positions([[2, 0, 2], [1, 2]], 2) == [(0, 0), (0, 2), (1, 1)]
# assert positions([[], [0]], 7) == []
# assert positions([], 2) == []


# Exercice 06 : Modifier les cases négatives
def annuler_negatifs(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# g = [[-2, 4], [0, -1, 3]]
# assert annuler_negatifs(g) is None
# assert g == [[0, 4], [0, 0, 3]]
# g = []
# annuler_negatifs(g)
# assert g == []


# Exercice 07 : Somme des lignes
def somme_lignes(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert somme_lignes([[1, 2, 3], [4, 5, 6]]) == [6, 15]
# assert somme_lignes([]) == []
# assert somme_lignes([[], []]) == [0, 0]


# Exercice 08 : Somme des colonnes : corriger le bug
def somme_colonnes(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert somme_colonnes([[1, 2, 3], [4, 5, 6]]) == [5, 7, 9]
# assert somme_colonnes([]) == []
# assert somme_colonnes([[], []]) == []
# assert somme_colonnes([[-3, 2], [1, -2]]) == [-2, 0]


# Exercice 09 : Changer l’ordre des boucles
def somme_colonnes_bis(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert somme_colonnes_bis([[1, 2, 3], [4, 5, 6]]) == [5, 7, 9]
# assert somme_colonnes_bis([[3], [-1], [4]]) == [6]
# assert somme_colonnes_bis([]) == []
# assert somme_colonnes_bis([[]]) == []


# Exercice 11 : Comparer deux valeurs successives
def ecarts(L):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert ecarts([8, 3, 9, 9]) == [-5, 6, 0]
# assert ecarts([]) == []
# assert ecarts([7]) == []
# assert ecarts([2, -2]) == [-4]


# Exercice 13 : Compter les montées
def compter_montees(L):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert compter_montees([3, 5, 5, 2, 8]) == 2
# assert compter_montees([]) == 0
# assert compter_montees([3]) == 0
# assert compter_montees([3, 2, 1]) == 0


# Exercice 14 : Tester si une liste est triée
def est_triee(L):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert est_triee([1, 2, 2, 3])
# assert not est_triee([1, 4, 3])
# assert est_triee([]) and est_triee([5])
# assert not est_triee([2, 1])


# Exercice 16 : Voisins horizontaux égaux
def egalites_horizontales(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert egalites_horizontales([[1, 1, 2], [3, 3, 3]]) == 3
# assert egalites_horizontales([[1], [1]]) == 0
# assert egalites_horizontales([]) == 0
# assert egalites_horizontales([[0, 0]]) == 1


# Exercice 17 : Voisins verticaux égaux
def egalites_verticales(G):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert egalites_verticales([[1, 2, 3], [1, 0, 3]]) == 2
# assert egalites_verticales([[1, 1, 1]]) == 0
# assert egalites_verticales([]) == 0
# assert egalites_verticales([[], []]) == 0


# Exercice 19 : Détecter une ligne gagnante
def gagne_ligne(G, joueur):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert gagne_ligne([[1,1,1],[0,-1,0],[0,0,-1]], 1)
# assert not gagne_ligne([[1,0,1],[0,1,0],[0,0,0]], 1)
# assert gagne_ligne([[0,0,0],[0,0,0],[-1,-1,-1]], -1)


# Exercice 20 : Détecter une colonne gagnante
def gagne_colonne(G, joueur):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert gagne_colonne([[0,0,-1],[0,1,-1],[1,0,-1]], -1)
# assert not gagne_colonne([[1,1,1],[0,0,0],[0,0,0]], 1)
# assert not gagne_colonne([[0,0,0],[0,0,0],[0,0,0]], 1)


# Exercice 21 : Bonus : trois valeurs consécutives
def triple(L):
    raise NotImplementedError("À compléter")

# Tests : décommenter après avoir écrit la fonction.
# assert triple([1, 2, 2, 2])
# assert not triple([2, 2, 1, 2])
# assert not triple([]) and not triple([1])
# assert not triple([2, 2])
# assert triple([0, 0, 0])
