# MicroAlbert — correction du TP et tests du script élève

def compter_positifs(G):
    compteur = 0
    for ligne in G:
        for valeur in ligne:
            if valeur > 0:
                compteur += 1
    return compteur

def positions(G, cible):
    resultat = []
    for i in range(len(G)):
        for j in range(len(G[i])):
            if G[i][j] == cible:
                resultat.append((i, j))
    return resultat

def annuler_negatifs(G):
    for i in range(len(G)):
        for j in range(len(G[i])):
            if G[i][j] < 0:
                G[i][j] = 0

def somme_lignes(G):
    resultat = []
    for ligne in G:
        somme = 0
        for valeur in ligne:
            somme += valeur
        resultat.append(somme)
    return resultat

def somme_colonnes(G):
    if G == []:
        return []
    resultat = [0] * len(G[0])
    for ligne in G:
        for j in range(len(ligne)):
            resultat[j] += ligne[j]
    return resultat

def somme_colonnes_bis(G):
    if G == []:
        return []
    resultat = []
    for j in range(len(G[0])):
        somme = 0
        for i in range(len(G)):
            somme += G[i][j]
        resultat.append(somme)
    return resultat

def ecarts(L):
    resultat = []
    for i in range(len(L) - 1):
        resultat.append(L[i+1] - L[i])
    return resultat

def compter_montees(L):
    compteur = 0
    for i in range(len(L) - 1):
        if L[i] < L[i+1]:
            compteur += 1
    return compteur

def est_triee(L):
    for i in range(len(L) - 1):
        if L[i] > L[i+1]:
            return False
    return True

def egalites_horizontales(G):
    compteur = 0
    for ligne in G:
        for j in range(len(ligne) - 1):
            if ligne[j] == ligne[j+1]:
                compteur += 1
    return compteur

def egalites_verticales(G):
    compteur = 0
    for i in range(len(G) - 1):
        for j in range(len(G[i])):
            if G[i][j] == G[i+1][j]:
                compteur += 1
    return compteur

def gagne_ligne(G, joueur):
    for ligne in G:
        compteur = 0
        for valeur in ligne:
            if valeur == joueur:
                compteur += 1
        if compteur == 3:
            return True
    return False

def gagne_colonne(G, joueur):
    for j in range(3):
        compteur = 0
        for i in range(3):
            if G[i][j] == joueur:
                compteur += 1
        if compteur == 3:
            return True
    return False

def triple(L):
    for i in range(len(L) - 2):
        if L[i] == L[i+1] and L[i] == L[i+2]:
            return True
    return False

if __name__ == "__main__":
    # Exercice 04
    assert compter_positifs([[1, -2, 0], [3]]) == 2
    assert compter_positifs([]) == 0
    assert compter_positifs([[], [-3, 0]]) == 0
    # Exercice 05
    assert positions([[2, 0, 2], [1, 2]], 2) == [(0, 0), (0, 2), (1, 1)]
    assert positions([[], [0]], 7) == []
    assert positions([], 2) == []
    # Exercice 06
    g = [[-2, 4], [0, -1, 3]]
    assert annuler_negatifs(g) is None
    assert g == [[0, 4], [0, 0, 3]]
    g = []
    annuler_negatifs(g)
    assert g == []
    # Exercice 07
    assert somme_lignes([[1, 2, 3], [4, 5, 6]]) == [6, 15]
    assert somme_lignes([]) == []
    assert somme_lignes([[], []]) == [0, 0]
    # Exercice 08
    assert somme_colonnes([[1, 2, 3], [4, 5, 6]]) == [5, 7, 9]
    assert somme_colonnes([]) == []
    assert somme_colonnes([[], []]) == []
    assert somme_colonnes([[-3, 2], [1, -2]]) == [-2, 0]
    # Exercice 09
    assert somme_colonnes_bis([[1, 2, 3], [4, 5, 6]]) == [5, 7, 9]
    assert somme_colonnes_bis([[3], [-1], [4]]) == [6]
    assert somme_colonnes_bis([]) == []
    assert somme_colonnes_bis([[]]) == []
    # Exercice 11
    assert ecarts([8, 3, 9, 9]) == [-5, 6, 0]
    assert ecarts([]) == []
    assert ecarts([7]) == []
    assert ecarts([2, -2]) == [-4]
    # Exercice 13
    assert compter_montees([3, 5, 5, 2, 8]) == 2
    assert compter_montees([]) == 0
    assert compter_montees([3]) == 0
    assert compter_montees([3, 2, 1]) == 0
    # Exercice 14
    assert est_triee([1, 2, 2, 3])
    assert not est_triee([1, 4, 3])
    assert est_triee([]) and est_triee([5])
    assert not est_triee([2, 1])
    # Exercice 16
    assert egalites_horizontales([[1, 1, 2], [3, 3, 3]]) == 3
    assert egalites_horizontales([[1], [1]]) == 0
    assert egalites_horizontales([]) == 0
    assert egalites_horizontales([[0, 0]]) == 1
    # Exercice 17
    assert egalites_verticales([[1, 2, 3], [1, 0, 3]]) == 2
    assert egalites_verticales([[1, 1, 1]]) == 0
    assert egalites_verticales([]) == 0
    assert egalites_verticales([[], []]) == 0
    # Exercice 19
    assert gagne_ligne([[1,1,1],[0,-1,0],[0,0,-1]], 1)
    assert not gagne_ligne([[1,0,1],[0,1,0],[0,0,0]], 1)
    assert gagne_ligne([[0,0,0],[0,0,0],[-1,-1,-1]], -1)
    # Exercice 20
    assert gagne_colonne([[0,0,-1],[0,1,-1],[1,0,-1]], -1)
    assert not gagne_colonne([[1,1,1],[0,0,0],[0,0,0]], 1)
    assert not gagne_colonne([[0,0,0],[0,0,0],[0,0,0]], 1)
    # Exercice 21
    assert triple([1, 2, 2, 2])
    assert not triple([2, 2, 1, 2])
    assert not triple([]) and not triple([1])
    assert not triple([2, 2])
    assert triple([0, 0, 0])
    print("Tous les tests du TP sont réussis.")
