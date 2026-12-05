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
            "sqlite": sqlite3.sqlite_version,
            "requete": requete.strip(),
            "plan": [row[3] for row in db.execute("EXPLAIN QUERY PLAN " + requete).fetchmany(20)],
        }
