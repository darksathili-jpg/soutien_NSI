def encoder(pixels):
    couples = []
    for pixel in pixels:
        if couples and couples[-1][1] == pixel:
            couples[-1][0] += 1
        else:
            couples.append([1, pixel])
    return couples


def stocker(couples, bits):
    maximum = (1 << bits) - 1
    return [[min(compteur, maximum), valeur] for compteur, valeur in couples]


def decoder(couples):
    pixels = []
    for compteur, valeur in couples:
        pixels.extend([valeur] * compteur)
    return pixels


entree = donnees["pixels"]
couples = encoder(entree)
stockes = stocker(couples, donnees["bits"])
sortie = decoder(stockes)
resultat = {
    "original": entree,
    "couples": couples,
    "stockes": stockes,
    "sortie": sortie,
    "identique": sortie == entree,
}
