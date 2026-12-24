"""Where the site and its tests are, and the server that shows them as they are published.

ARS_ROOT can point to an extracted copy of the repository.
"""

import os
from http.server import SimpleHTTPRequestHandler
from pathlib import Path

ROOT = Path(os.environ.get('ARS_ROOT', Path(__file__).resolve().parents[2])).resolve()
SITE = ROOT / 'site'


class Served(SimpleHTTPRequestHandler):
    """The published folder at the root; /tests/ holds the modules and the fixtures that a page asks for."""

    def translate_path(self, path):
        shown = self.directory
        if path.startswith('/tests/'):
            self.directory = os.path.dirname(shown)
        try:
            return super().translate_path(path)
        finally:
            self.directory = shown
