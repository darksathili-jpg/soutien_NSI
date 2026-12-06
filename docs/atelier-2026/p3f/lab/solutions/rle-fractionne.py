from itertools import groupby

borne = 2 ** donnees["bits"] - 1
stockes = []
for pixel, groupe in groupby(donnees["pixels"]):
    restant = sum(1 for _ in groupe)
    # Chaque tour stocke un préfixe et réduit strictement la quantité restante.
    while restant:
        longueur = min(restant, borne)
        stockes.append([longueur, pixel])
        restant -= longueur
sortie = [valeur for compteur, valeur in stockes for _ in range(compteur)]
resultat = {"stockes": stockes, "sortie": sortie}
