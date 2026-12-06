# Une capacité positive permet toujours un compteur égal à un.
stockes = [[1, pixel] for pixel in donnees["pixels"]]
sortie = [valeur for compteur, valeur in stockes for _ in range(compteur)]
resultat = {"stockes": stockes, "sortie": sortie}
