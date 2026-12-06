"""Observer les objets fournis au programme candidat, indépendamment de ses déclarations."""


class Sommet:
    def __init__(self, x):
        self.x = x


def observer(transformer, operation, valeurs):
    sommets = [Sommet(x) for x in valeurs]
    faces = [[sommets[0], sommets[1]], [sommets[2], sommets[0]]]
    gardes = []

    def identite(objet):
        for index, connu in enumerate(gardes):
            if objet is connu:
                return index + 1
        gardes.append(objet)
        return len(gardes)

    def trace():
        return [[{"instance": identite(objet), "x": objet.x} for objet in ligne]
                for ligne in [sommets, *faces]]

    ancien = sommets[0]
    avant = trace()
    declaration = transformer(operation, sommets, faces)
    apres = trace()
    return {
        "avant": avant,
        "apres": apres,
        "partage": [faces[0][0] is sommets[0], faces[1][1] is sommets[0]],
        "meme_instance_faces": faces[0][0] is faces[1][1],
        "remplace": ancien is not sommets[0],
        "declarations": declaration,
    }


def types_rle(resultat):
    """Conserver le type Python exact avant la conversion en nombres JSON."""
    if not isinstance(resultat, dict):
        return None
    stock = resultat.get("stockes")
    sortie = resultat.get("sortie")
    if not isinstance(stock, list) or not isinstance(sortie, list):
        return None
    return {"entiers": all(isinstance(pair, (list, tuple)) and len(pair) == 2
                           and all(type(value) is int for value in pair) for pair in stock)
                       and all(type(value) is int for value in sortie)}
