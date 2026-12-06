"""Échantillonner le RSS des descendants Chromium des campagnes en cours."""
import json
from pathlib import Path
import subprocess
import sys
import time

logs = [Path(name) for name in sys.argv[1:]]
record = []
deadline = time.monotonic() + 7800
while logs and time.monotonic() < deadline:
    rows = [list(map(int, row.split())) for row in subprocess.check_output(
        ["ps", "-eo", "pid=,ppid=,rss="], text=True
    ).splitlines() if row.strip()]
    for path in logs[:]:
        data = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
        root = data[0]["root"]
        included = {root}
        while True:
            children = {pid for pid, parent, rss in rows if parent in included}
            if children <= included:
                break
            included |= children
        selected = [[pid, rss] for pid, parent, rss in rows if pid in included]
        output = path.with_suffix(".rss.jsonl")
        with output.open("a") as out:
            out.write(json.dumps({"utc": time.time(), "root": root, "lastElapsedMs": data[-1]["elapsedMs"],
                                  "rssKiB": sum(rss for _, rss in selected), "processes": selected}) + "\n")
        if "complete" in data[-1]:
            logs.remove(path)
    if logs:
        time.sleep(60)
