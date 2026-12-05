# Modifiez la requête exécutée ci-dessous.
requete = """
SELECT e.code, e.jour
FROM emprunts AS e
JOIN objets AS o ON e.objet = o.code
WHERE o.section = 'science' AND e.jour > 6
ORDER BY e.jour, e.code
"""
resultat = interroger(requete)
