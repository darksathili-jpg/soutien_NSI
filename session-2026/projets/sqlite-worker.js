// Exécuté par le Worker Pyodide avant le montage d’un projet.
const sqliteHarness = `
import json as _sql_json
import sqlite3 as _sql
from contextlib import closing as _closing
from pathlib import Path as _Path
from tempfile import TemporaryDirectory as _TemporaryDirectory

def _sqlite_source(filename, immutable=False):
    uri = _Path(filename).as_uri() + '?mode=ro' + ('&immutable=1' if immutable else '')
    db = _sql.connect(uri, uri=True, timeout=0)
    try:
        db.execute('PRAGMA trusted_schema=OFF')
    except BaseException:
        db.close()
        raise
    return db

def _sqlite_export(filename, destination, budget):
    def stop_on_lock(status, remaining, total):
        if status in (_sql.SQLITE_BUSY, _sql.SQLITE_LOCKED):
            raise _sql.OperationalError('base verrouillée')
        if total * page_size > budget:
            raise ValueError('limite d’export dépassée')
    with _closing(_sqlite_source(filename)) as source, _closing(_sql.connect(destination)) as output:
        page_size = source.execute('PRAGMA page_size').fetchone()[0]
        if source.execute('PRAGMA page_count').fetchone()[0] * page_size > budget:
            raise ValueError('limite d’export dépassée')
        source.backup(output, pages=64, progress=stop_on_lock, sleep=0)
        if output.execute('PRAGMA journal_mode=DELETE').fetchone()[0] != 'delete':
            raise ValueError('le journal ne peut pas être normalisé')
        if output.execute('PRAGMA quick_check(1)').fetchone()[0] != 'ok':
            raise ValueError('la copie ne passe pas le contrôle d’intégrité')
    if any(_Path(destination + tail).exists() for tail in ('-wal','-shm','-journal')):
        raise ValueError('la copie dépend encore d’un journal')

def _sqlite_cell(value):
    if value is None:
        return 'NULL'
    if isinstance(value, bytes):
        return 'BLOB ' + value[:48].hex() + ('…' if len(value) > 48 else '')
    text = str(value)
    return text if len(text) <= 512 else text[:512] + '…'

def _sqlite_inspect(filename, table, offset):
    with _closing(_sqlite_source(filename, True)) as db:
        db.execute('PRAGMA query_only=ON')
        if db.execute('PRAGMA quick_check(1)').fetchone()[0] != 'ok':
            raise ValueError('contrôle d’intégrité échoué')
        names = [name for (name,) in db.execute(
            "select name from pragma_table_list where schema='main' and type='table' and name not glob 'sqlite_*' order by name limit 201"
        )]
        if len(names) > 200:
            raise ValueError('aperçu limité à 200 tables')
        if not names:
            return _sql_json.dumps({'tables': []})
        selected = table or names[0]
        if selected not in names:
            raise ValueError('Table SQLite introuvable.')
        columns = db.execute('select name, type, "notnull", pk from pragma_table_info(?)', (selected,)).fetchall()
        if len(columns) > 128:
            raise ValueError('aperçu limité à 128 colonnes')
        keys = db.execute('select "from", "table", "to" from pragma_foreign_key_list(?)', (selected,)).fetchall()
        quoted = '"' + selected.replace('"', '""') + '"'
        rows = db.execute('select * from ' + quoted + ' limit 26 offset ?', (offset,)).fetchall()
        return _sql_json.dumps({'tables':names, 'table':selected, 'columns':columns, 'keys':keys,
            'rows':[[_sqlite_cell(value) for value in row] for row in rows[:25]], 'more':len(rows) > 25})
`;
