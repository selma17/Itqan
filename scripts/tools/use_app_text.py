"""Fait importer Text et TextInput depuis src/components/shared/AppText.js au lieu de
react-native (plafond d'agrandissement de la police système).

Usage (depuis la racine du dépôt) : python scripts/tools/use_app_text.py
À relancer après l'ajout d'un écran qui importe Text de react-native.
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_TEXT = os.path.join(ROOT, "src", "components", "shared", "AppText.js")
NAMES = ("Text", "TextInput")
IMPORT = re.compile(r"import\s*\{([^}]*)\}\s*from\s*'react-native';")


def rewrite(path):
    src = open(path, encoding="utf-8").read()
    m = IMPORT.search(src)
    if not m:
        return False
    names = [n.strip() for n in m.group(1).split(",") if n.strip()]
    moved = [n for n in names if n in NAMES]
    if not moved:
        return False
    kept = [n for n in names if n not in NAMES]
    rel = os.path.relpath(APP_TEXT, os.path.dirname(path)).replace(os.sep, "/")[:-3]
    if not rel.startswith("."):
        rel = "./" + rel
    new = ""
    if kept:
        multiline = "\n" in m.group(1)
        inner = ("\n  " + ",\n  ".join(kept) + ",\n") if multiline else (" " + ", ".join(kept) + " ")
        new = "import {%s} from 'react-native';\n" % inner
    new += "import { %s } from '%s';" % (", ".join(moved), rel)
    open(path, "w", encoding="utf-8").write(src[:m.start()] + new + src[m.end():])
    return True


def main():
    changed = 0
    for base in ("src", "App.js"):
        full = os.path.join(ROOT, base)
        files = [full] if os.path.isfile(full) else [
            os.path.join(d, f) for d, _, fs in os.walk(full) for f in fs if f.endswith(".js")]
        for path in files:
            if os.path.abspath(path) == APP_TEXT:
                continue
            changed += rewrite(path)
    print(f"{changed} fichiers modifiés")


if __name__ == "__main__":
    main()
