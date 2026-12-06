"""Résumer ce qui a effectivement été mesuré, sans extrapoler une campagne."""
import json
import math
from pathlib import Path
import statistics
import sys


def load(path):
    if not path.exists():
        return []
    return [json.loads(row) for row in path.read_text().splitlines() if row.strip()]


def p95(values):
    return sorted(values)[math.ceil(len(values) * .95) - 1] if values else None


def summary(path):
    rows = load(path)
    samples = [row for row in rows if row.get("sample")]
    comparable = [row for row in samples if row["workers"] == 0]
    heap = [row["usedSize"] for row in comparable]
    rss = [row["rssKiB"] for row in load(path.with_suffix(".rss.jsonl")) if row["rssKiB"]]
    visits = [row for row in rows if "visit" in row]
    cycles = [row for row in rows if "cycle" in row]
    result = {
        "campagne": path.stem, "terminee": rows[-1].get("complete") if rows else None,
        "duree_observee_s": rows[-1]["elapsedMs"]/1000 if rows else 0,
        "cycles_worker": len(cycles), "parcours_ui": len(visits),
        "echantillons_repos": len(comparable), "workers_max_aux_echantillons": max(
            (row["workers"] for row in samples), default=None),
        "tas_repos_max_octets": max(heap, default=None), "rss_max_kio": max(rss, default=None),
        "rss_echantillons": len(rss), "pss": None,
        "variation_tas_5_points_octets": statistics.median(heap[-5:])-statistics.median(heap[:5]) if len(heap)>=10 else None,
        "theme_ms_p95": p95([row["themeMs"] for row in visits]),
        "execution_complete_ms_p95": p95([row["executionMs"] for row in [*visits,*cycles]]),
    }
    if rows and rows[-1].get("complete") is False:
        result["echec"] = rows[-1].get("error")
    return result


print(json.dumps([summary(Path(name)) for name in sys.argv[1:]], ensure_ascii=False, indent=2))
