"""Captures bornées des lignes réellement exécutées par le programme de bande."""
import ast
import json
import sys

MAX_STEPS = 160
MAX_BYTES = 65536
VARIABLES = ("pixel", "valeur", "compteur", "borne", "restant", "longueur", "couples", "stockes", "sortie")


def capture_execution(programme, espace, source):
    # CPython 3.12 inline comprehensions share a frame with their enclosing code.
    # Inspecting fast locals on these lines can alter that frame in this build.
    comprehensions = {line for item in ast.walk(ast.parse(source))
                      if isinstance(item, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp))
                      for line in range(item.lineno, item.end_lineno + 1)}
    frames = []
    used = 0
    truncated = False

    def snapshot(value, depth=0):
        if type(value) is int:
            return value if value.bit_length() <= 32 else "entier hors aperçu"
        if type(value) is bool or value is None:
            return value
        if type(value) in (list, tuple) and depth < 2:
            return [snapshot(item, depth + 1) for item in value[:32]]
        return "hors aperçu"

    def record(frame, event, _arg):
        nonlocal used, truncated
        if frame.f_code.co_filename != "<programme>":
            return None
        if event not in ("line", "return") or frame.f_code.co_name == "<lambda>":
            return record
        if truncated:
            return None
        locals_ = {} if frame.f_lineno in comprehensions else frame.f_locals
        values = {name: snapshot(locals_[name]) for name in VARIABLES if name in locals_}
        row = {"source":"python", "phase":event, "ligne":frame.f_lineno,
               "fonction":frame.f_code.co_name, "variables":values}
        size = len(json.dumps(row).encode("utf-8"))
        if len(frames) >= MAX_STEPS or used + size > MAX_BYTES:
            truncated = True
            return None
        frames.append(row)
        used += size
        return record

    previous = sys.gettrace()
    sys.settrace(record)
    try:
        exec(programme, espace)
    finally:
        sys.settrace(previous)
    return {"version":1,"etats":frames,"tronquee":truncated,"octetsEtats":used}
