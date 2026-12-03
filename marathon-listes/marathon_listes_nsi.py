"""Marathon Python — Les listes en première NSI

40 fonctions à écrire en cinq étapes. Commence par les exercices 1 à 16
si tu débutes. Poursuis après avoir étudié les compréhensions, les
matrices, puis les tris et la recherche dichotomique.

Mode d'emploi
    1. Lis la consigne et les exemples dans la fonction.
    2. Remplace pass par ton code en gardant la signature.
    3. Lance « python marathon_listes_nsi.py 1 » pour tester l'exercice 1.
       Change le numéro pour tester un autre exercice.
    4. Quand une fonction fonctionne, ajoute un autre cas de test.

Conventions
    Les listes et matrices contiennent des entiers. Les indices commencent
    à 0. Respecte les préconditions indiquées dans chaque énoncé.
    Une fonction laisse ses arguments inchangés, sauf si l'énoncé demande
    une modification sur place. Une fonction qui modifie sur place renvoie
    None. Pour les exercices 17 à 24, utilise une compréhension.
    Quand une boucle ou un algorithme est demandé, écris-le explicitement.
    Une matrice est ici rectangulaire et contient au moins une ligne et
    une colonne. m[i][j] désigne la ligne i et la colonne j.

Référence
    Programme de première NSI, BO spécial n° 1 du 22 janvier 2019.
    https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/26/8/spe633_annexe_1063268.pdf
"""


# 1 à 8 — Lire et modifier un tableau indexé


def premier(t):
    """Exercice 01 — Renvoie le premier élément. Précondition : t est non vide.

    >>> premier([8, 2, 5])
    8
    >>> premier([0])
    0
    """
    pass


def dernier(t):
    """Exercice 02 — Renvoie le dernier élément en calculant son indice avec len. Précondition
    : t est non vide.

    >>> dernier([8, 2, 5])
    5
    >>> dernier([4])
    4
    """
    pass


def lire_case(t, i):
    """Exercice 03 — Renvoie l’élément d’indice i. Précondition : 0 <= i < len(t).

    >>> lire_case([8, 2, 5], 1)
    2
    """
    pass


def remplacer_case(t, i, valeur):
    """Exercice 04 — Écrit valeur à l’indice i dans t et renvoie None. Précondition : 0 <= i <
    len(t).

    >>> t = [8, 2, 5]
    >>> remplacer_case(t, 1, 9) is None
    True
    >>> t
    [8, 9, 5]
    """
    pass


def echanger_cases(t, i, j):
    """Exercice 05 — Échange dans t les éléments d’indices i et j et renvoie None. Les deux
    indices sont valides. Utilise une variable temporaire.

    >>> t = [8, 2, 5]
    >>> echanger_cases(t, 0, 2) is None
    True
    >>> t
    [5, 2, 8]
    """
    pass


def ajouter_un_partout(t):
    """Exercice 06 — Ajoute 1 à chaque élément de t, directement dans t. Renvoie None. Parcours
    les indices.

    >>> t = [4, -2, 4]
    >>> ajouter_un_partout(t) is None
    True
    >>> t
    [5, -1, 5]
    >>> ajouter_un_partout([]) is None
    True
    """
    pass


def indices_pairs(t):
    """Exercice 07 — Renvoie une nouvelle liste des éléments situés aux indices 0, 2, 4, etc.,
    dans cet ordre. Utilise range et append.

    >>> indices_pairs([7, 4, 8, 2, 3])
    [7, 8, 3]
    >>> indices_pairs([])
    []
    """
    pass


def copier(t):
    """Exercice 08 — Construit une nouvelle liste de même contenu en parcourant les éléments et
    en utilisant append. Même si t est vide, le résultat est une liste
    distincte.

    >>> t = [2, 5]
    >>> copie = copier(t)
    >>> copie
    [2, 5]
    >>> copie is t
    False
    """
    pass


# 9 à 16 — Parcourir, calculer et rechercher


def somme(t):
    """Exercice 09 — Renvoie la somme des éléments avec une boucle et un accumulateur. La somme
    du tableau vide vaut 0.

    >>> somme([2, -3, 5])
    4
    >>> somme([])
    0
    """
    pass


def compter_occurrences(t, valeur):
    """Exercice 10 — Renvoie le nombre de fois où valeur apparaît dans t.

    >>> compter_occurrences([4, 8, 4], 4)
    2
    >>> compter_occurrences([], 4)
    0
    """
    pass


def contient(t, valeur):
    """Exercice 11 — Renvoie True si valeur apparaît dans t, False sinon. Effectue une
    recherche séquentielle avec une boucle.

    >>> contient([4, 8, 4], 8)
    True
    >>> contient([], 8)
    False
    """
    pass


def premier_indice(t, valeur):
    """Exercice 12 — Renvoie l’indice de la première occurrence de valeur, ou -1 si elle est
    absente. Effectue une recherche séquentielle.

    >>> premier_indice([9, 4, 4], 4)
    1
    >>> premier_indice([9], 4)
    -1
    """
    pass


def tous_les_indices(t, valeur):
    """Exercice 13 — Renvoie la liste des indices où apparaît valeur, dans l’ordre croissant.

    >>> tous_les_indices([4, 8, 4], 4)
    [0, 2]
    >>> tous_les_indices([4], 8)
    []
    """
    pass


def minimum(t):
    """Exercice 14 — Renvoie la plus petite valeur en parcourant t avec une boucle.
    Précondition : t est non vide.

    >>> minimum([4, -7, 2])
    -7
    >>> minimum([5])
    5
    """
    pass


def indice_maximum(t):
    """Exercice 15 — Renvoie l’indice de la première apparition du maximum. Précondition : t
    est non vide. Parcours les indices.

    >>> indice_maximum([-4, -2, -2, -5])
    1
    >>> indice_maximum([3])
    0
    """
    pass


def moyenne(t):
    """Exercice 16 — Renvoie la moyenne arithmétique. Précondition : t est non vide. Réutilise
    la fonction somme de l’exercice 9.

    >>> moyenne([1, 3, 6, 8])
    4.5
    >>> moyenne([-2, 3])
    0.5
    """
    pass


# 17 à 24 — Construire des tableaux par compréhension


def entiers(n):
    """Exercice 17 — Construit par compréhension les entiers de 0 à n-1, dans cet ordre.
    Précondition : n est un entier positif ou nul.

    >>> entiers(4)
    [0, 1, 2, 3]
    >>> entiers(0)
    []
    """
    pass


def carres(t):
    """Exercice 18 — Construit la liste des carrés des éléments, dans l’ordre initial.

    >>> carres([-3, 0, 2])
    [9, 0, 4]
    >>> carres([])
    []
    """
    pass


def augmenter(t, delta):
    """Exercice 19 — Construit la liste obtenue en ajoutant l’entier delta à chaque élément,
    dans l’ordre initial.

    >>> augmenter([3, -1], -2)
    [1, -3]
    """
    pass


def garder_pairs(t):
    """Exercice 20 — Construit la liste des éléments pairs, dans l’ordre initial, en conservant
    les répétitions.

    >>> garder_pairs([3, -2, 0, -2, 7])
    [-2, 0, -2]
    >>> garder_pairs([3])
    []
    """
    pass


def au_dessus(t, seuil):
    """Exercice 21 — Construit la liste des valeurs strictement supérieures à l’entier seuil,
    dans l’ordre initial.

    >>> au_dessus([2, 4, 5, 4, 7], 4)
    [5, 7]
    """
    pass


def sommes_case_a_case(a, b):
    """Exercice 22 — Construit un tableau dont l’élément d’indice i vaut a[i] + b[i].
    Précondition : les deux listes ont la même longueur.

    >>> sommes_case_a_case([1, 2], [4, -1])
    [5, 1]
    >>> sommes_case_a_case([], [])
    []
    """
    pass


def ecarts_voisins(t):
    """Exercice 23 — Construit la liste des différences entre chaque élément et son
    prédécesseur : t[i] - t[i-1] pour i allant de 1 à len(t)-1.

    >>> ecarts_voisins([3, 8, 6, 6])
    [5, -2, 0]
    >>> ecarts_voisins([4])
    []
    >>> ecarts_voisins([])
    []
    """
    pass


def renverser(t):
    """Exercice 24 — Construit une nouvelle liste qui contient les éléments dans l’ordre
    inverse. Parcours les indices en ordre décroissant avec range.

    >>> renverser([1, 8, 2])
    [2, 8, 1]
    >>> renverser([])
    []
    """
    pass


# 25 à 32 — Manipuler des tableaux de tableaux


def lire_cellule(m, i, j):
    """Exercice 25 — Renvoie la valeur de la ligne i et de la colonne j. Les indices sont
    valides.

    >>> lire_cellule([[1, 3, 5], [8, 2, 4]], 1, 0)
    8
    """
    pass


def ecrire_cellule(m, i, j, valeur):
    """Exercice 26 — Écrit valeur dans la cellule (i, j) de m et renvoie None. Les indices sont
    valides.

    >>> m = [[1, 3], [8, 2]]
    >>> ecrire_cellule(m, 0, 1, 9) is None
    True
    >>> m
    [[1, 9], [8, 2]]
    """
    pass


def ligne(m, i):
    """Exercice 27 — Renvoie une nouvelle liste contenant les valeurs de la ligne i dans
    l’ordre. L’indice i est valide.

    >>> m = [[1, 3], [8, 2]]
    >>> resultat = ligne(m, 1)
    >>> resultat
    [8, 2]
    >>> resultat is m[1]
    False
    """
    pass


def colonne(m, j):
    """Exercice 28 — Renvoie la liste des valeurs de la colonne j, de haut en bas. L’indice j
    est valide.

    >>> colonne([[1, 3, 5], [8, 2, 4]], 1)
    [3, 2]
    """
    pass


def matrice_nulle(p, q):
    """Exercice 29 — Construit p lignes de q zéros. Chaque ligne est une liste distincte.
    Précondition : p et q sont des entiers strictement positifs.

    >>> m = matrice_nulle(2, 3)
    >>> m
    [[0, 0, 0], [0, 0, 0]]
    >>> m[0][1] = 4
    >>> m
    [[0, 4, 0], [0, 0, 0]]
    """
    pass


def sommes_lignes(m):
    """Exercice 30 — Renvoie la liste des sommes des lignes de haut en bas. Réutilise somme
    (exercice 9).

    >>> sommes_lignes([[1, 3, 5], [8, 2, 4]])
    [9, 14]
    """
    pass


def diagonale_principale(m):
    """Exercice 31 — Renvoie la liste m[0][0], m[1][1], etc., de haut en bas. Précondition : m
    est carrée.

    >>> diagonale_principale([[1, 7], [8, 3]])
    [1, 3]
    """
    pass


def transposee(m):
    """Exercice 32 — Construit la transposée de m : la colonne j devient la ligne j. Chaque
    ligne du résultat est une nouvelle liste.

    >>> transposee([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]
    >>> transposee([[7], [8]])
    [[7, 8]]
    """
    pass


# 33 à 40 — Tris et recherche dichotomique


def est_trie(t):
    """Exercice 33 — Renvoie True si t est dans l’ordre croissant au sens large. Les listes
    vides ou à un seul élément sont triées. Compare les voisins.

    >>> est_trie([1, 1, 5])
    True
    >>> est_trie([1, 5, 2])
    False
    >>> est_trie([])
    True
    """
    pass


def indice_minimum_depuis(t, debut):
    """Exercice 34 — Renvoie l’indice de la première plus petite valeur à partir de debut
    inclus. Précondition : 0 <= debut < len(t).

    >>> indice_minimum_depuis([0, 5, 2, 2], 1)
    2
    """
    pass


def etape_selection(t, i):
    """Exercice 35 — Échange dans t la case i avec celle du premier minimum trouvé entre i et
    la fin. Renvoie None. L’indice i est valide. Réutilise les exercices 34 et
    5.

    >>> t = [0, 5, 2, 4]
    >>> etape_selection(t, 1) is None
    True
    >>> t
    [0, 2, 5, 4]
    """
    pass


def tri_selection(t):
    """Exercice 36 — Trie t sur place par sélection en appliquant l’étape de l’exercice 35.
    Renvoie None. Indique en commentaire ce qu’on sait du préfixe déjà traité
    avant chaque itération.

    >>> t = [4, -2, 4, 0]
    >>> tri_selection(t) is None
    True
    >>> t
    [-2, 0, 4, 4]
    >>> tri_selection([]) is None
    True
    """
    pass


def inserer_dans_prefixe(t, i):
    """Exercice 37 — Insère t[i] à sa place parmi les i premiers éléments, déjà triés. Décale
    vers la droite les valeurs plus grandes. Les cases après i restent
    identiques. Renvoie None. L’indice i est valide.

    >>> t = [1, 3, 5, 2, 0]
    >>> inserer_dans_prefixe(t, 3) is None
    True
    >>> t
    [1, 2, 3, 5, 0]
    """
    pass


def tri_insertion(t):
    """Exercice 38 — Trie t sur place par insertion en réutilisant l’exercice 37. Renvoie None.
    Indique en commentaire ce qu’on sait du préfixe avant chaque insertion.

    >>> t = [5, 2, -1, 2]
    >>> tri_insertion(t) is None
    True
    >>> t
    [-1, 2, 2, 5]
    >>> tri_insertion([]) is None
    True
    """
    pass


def indice_milieu(gauche, droite):
    """Exercice 39 — Renvoie l’indice du milieu arrondi à l’entier inférieur. Précondition :
    gauche et droite sont deux indices entiers avec 0 <= gauche <= droite.

    >>> indice_milieu(2, 5)
    3
    >>> indice_milieu(4, 4)
    4
    """
    pass


def recherche_dichotomique(t, valeur):
    """Exercice 40 — Renvoie un indice où apparaît valeur, ou -1 si elle est absente.
    Précondition : t est trié dans l’ordre croissant au sens large. Utilise
    une boucle et des bornes inclusives. Explique en commentaire pourquoi la
    taille de l’intervalle diminue strictement à chaque itération sans succès.

    >>> recherche_dichotomique([-3, 0, 4, 7, 8], 7)
    3
    >>> recherche_dichotomique([1, 5, 9], 7)
    -1
    >>> recherche_dichotomique([], 2)
    -1
    >>> indice = recherche_dichotomique([1, 2, 2, 3], 2)
    >>> indice in [1, 2]
    True
    """
    pass


# Outil fourni pour exécuter les exemples d'un seul exercice.
if __name__ == "__main__":
    import doctest
    import sys

    exercices = [
        premier,
        dernier,
        lire_case,
        remplacer_case,
        echanger_cases,
        ajouter_un_partout,
        indices_pairs,
        copier,
        somme,
        compter_occurrences,
        contient,
        premier_indice,
        tous_les_indices,
        minimum,
        indice_maximum,
        moyenne,
        entiers,
        carres,
        augmenter,
        garder_pairs,
        au_dessus,
        sommes_case_a_case,
        ecarts_voisins,
        renverser,
        lire_cellule,
        ecrire_cellule,
        ligne,
        colonne,
        matrice_nulle,
        sommes_lignes,
        diagonale_principale,
        transposee,
        est_trie,
        indice_minimum_depuis,
        etape_selection,
        tri_selection,
        inserer_dans_prefixe,
        tri_insertion,
        indice_milieu,
        recherche_dichotomique,
    ]
    if len(sys.argv) != 2 or sys.argv[1] not in [str(i) for i in range(1, 41)]:
        print("Utilisation : python marathon_listes_nsi.py NUMERO (de 1 à 40)")
    else:
        numero = int(sys.argv[1])
        exercice = exercices[numero - 1]
        test = doctest.DocTestParser().get_doctest(
            exercice.__doc__, globals(), exercice.__name__, __file__, 0
        )
        bilan = doctest.DocTestRunner().run(test)
        if bilan.failed == 0:
            print("Exercice", numero, ":", bilan.attempted, "exemples réussis.")
        else:
            sys.exit(1)
