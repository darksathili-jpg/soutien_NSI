# Les clés des objets forment l'ensemble des références admises.
resultat = interroger("""
    SELECT e.code, e.jour
    FROM emprunts AS e
    WHERE e.objet IN (
        SELECT code FROM objets WHERE section = 'science'
    ) AND e.jour > 6
    ORDER BY e.jour, e.code
""")
