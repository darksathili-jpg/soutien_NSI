"""Servir le paquet Atelier NSI sur la boucle locale avec les types MIME requis."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


class AtelierHTTP(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".wasm": "application/wasm",
        ".json": "application/json",
    }


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3938)
    parser.add_argument("--ouvrir", action="store_true")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    handler = partial(AtelierHTTP, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        url = f"http://127.0.0.1:{args.port}/session-2026/missions/"
        print(url, flush=True)
        if args.ouvrir:
            webbrowser.open(url)
        server.serve_forever()
