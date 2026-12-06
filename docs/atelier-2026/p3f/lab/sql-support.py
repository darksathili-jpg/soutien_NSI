from contextlib import closing
import sqlite3


def interroger(requete, *, reverse=False):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys = ON")
        db.executescript("""
        CREATE TABLE objets(code TEXT PRIMARY KEY, section TEXT NOT NULL);
        CREATE TABLE emprunts(code TEXT PRIMARY KEY,
            objet TEXT NOT NULL REFERENCES objets(code), jour INTEGER NOT NULL);
        """)
        db.executemany("INSERT INTO objets VALUES (?, ?)", donnees["objets"])
        db.executemany("INSERT INTO emprunts VALUES (?, ?, ?)", donnees["emprunts"])
        db.execute("PRAGMA reverse_unordered_selects = " + ("ON" if reverse else "OFF"))
        db.execute("PRAGMA query_only = ON")
        curseur = db.execute(requete)
        if curseur.description is None:
            raise ValueError("Écrivez une requête qui renvoie un tableau.")
        lignes = curseur.fetchmany(101)
        return {
            "colonnes": [colonne[0] for colonne in curseur.description],
            "lignes": lignes[:100],
            "tronque": len(lignes) > 100,
            "types": [[type(valeur).__name__ for valeur in row] for row in lignes[:100]],
            "sqlite": sqlite3.sqlite_version,
            "requete": requete.strip(),
            "plan": [row[3] for row in db.execute("EXPLAIN QUERY PLAN " + requete).fetchmany(20)],
        }


def guider(executer):
    """Exécuter des requêtes d'illustration prédéfinies, séparées de la requête libre."""
    jointure = " FROM emprunts AS e JOIN objets AS o ON e.objet = o.code"
    science = " WHERE o.section = 'science' AND e.jour > 6"
    etapes = [
        ("Relation objets · code PK", "SELECT code, section FROM objets ORDER BY code"),
        ("Relation emprunts · code PK, objet FK", "SELECT code, objet, jour FROM emprunts ORDER BY code"),
        ("Jointure", "SELECT e.code, e.jour, o.section" + jointure + " ORDER BY e.code"),
        ("Sélection", "SELECT e.code, e.jour, o.section" + jointure + science + " ORDER BY e.code"),
        ("Projection avec multiplicité", "SELECT e.jour" + jointure + science + " ORDER BY e.jour"),
        ("Projection DISTINCT", "SELECT DISTINCT e.jour" + jointure + science + " ORDER BY e.jour"),
        ("Tri sur deux clés", "SELECT e.code, e.jour" + jointure + science + " ORDER BY e.jour, e.code"),
        ("Approfondissement · agrégation", "SELECT o.section, COUNT(*)" + jointure +
         " GROUP BY o.section ORDER BY o.section"),
    ]
    tracer = []
    for phase, requete in etapes:
        observed = executer(requete)
        tracer.append({"source":"sqlite-guide","phase":phase,"requete":requete,
                       "colonnes":observed["colonnes"],"lignes":observed["lignes"]})
    return {"version":1,"etats":tracer,"tronquee":False}
