# Comptage de toutes les lignes admises, y compris les emprunts d'un même objet.
resultat = interroger("""
    SELECT o.section, COUNT(*) AS n
    FROM emprunts AS e
    JOIN objets AS o ON e.objet = o.code
    WHERE e.jour >= 12
    GROUP BY o.section
    ORDER BY o.section
""")
