class Sommet:
    def __init__(self, x):
        self.x = x


def experience(operation, valeurs):
    sommets = [Sommet(x) for x in valeurs]
    faces = [[sommets[0], sommets[1]], [sommets[2], sommets[0]]]
    avant = [sommets[:], *[face[:] for face in faces]]
    x_avant = [[s.x for s in ligne] for ligne in avant]

    if operation == "remplacer":
        sommets[0] = Sommet(sommets[0].x + 4)
    elif operation == "modifier":
        sommets[0].x += 4

    apres = [sommets, *faces]
    gardes = [sommet for ligne in avant + apres for sommet in ligne]
    identites = {obj: numero for numero, obj in enumerate(dict.fromkeys(gardes), 1)}

    def trace(lignes, positions):
        return [
            [{"instance": identites[obj], "x": x} for obj, x in zip(ligne, xs)]
            for ligne, xs in zip(lignes, positions)
        ]

    return {
        "avant": trace(avant, x_avant),
        "apres": trace(apres, [[s.x for s in ligne] for ligne in apres]),
        "partage": [face[position] is sommets[0] for face, position in zip(faces, (0, 1))],
        "meme_instance_faces": faces[0][0] is faces[1][1],
        "remplace": avant[0][0] is not sommets[0],
    }


resultat = experience(donnees["operation"], donnees["positions"])
