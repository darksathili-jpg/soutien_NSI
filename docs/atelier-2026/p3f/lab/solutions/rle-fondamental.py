# Une boucle rassemble les suites; une autre émet des morceaux bornés.
borne = 2 ** donnees["bits"] - 1
couples = []
for pixel in donnees["pixels"]:
    if couples and couples[-1][1] == pixel:
        couples[-1][0] += 1
    else:
        couples.append([1, pixel])

stockes = []
for compteur, valeur in couples:
    restant = compteur
    while restant > 0:
        longueur = restant
        if longueur > borne:
            longueur = borne
        stockes.append([longueur, valeur])
        restant -= longueur

sortie = []
for compteur, valeur in stockes:
    for position in range(compteur):
        sortie.append(valeur)

resultat = {"stockes": stockes, "sortie": sortie}
