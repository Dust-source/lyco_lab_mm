"""Serve the site locally and open the default browser."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

root = Path(__file__).resolve().parents[1]
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
try:
    server = ThreadingHTTPServer(("127.0.0.1", 8000), handler)
except OSError as error:
    raise SystemExit(f"Cannot start local server on port 8000: {error}") from error
print("Website: http://127.0.0.1:8000/")
print("Keep this window open while viewing the site. Press Ctrl+C to stop.")
webbrowser.open("http://127.0.0.1:8000/")
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
