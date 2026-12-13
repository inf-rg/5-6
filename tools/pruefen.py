#!/usr/bin/env python3
"""Prüft alle HTML-, JS- und CSS-Dateien des Projekts:
- keine absoluten Pfade (/…, file:, Laufwerksbuchstaben) – die Seiten müssen unter Pages und file:// laufen
- jeder relative Verweis (src, href, url(), fetch) zeigt auf eine vorhandene Datei
- keine ES-Module (<script type="module">, import/export)
Aufruf: python3 tools/pruefen.py  (Rückgabewert 1 bei Fehlern)"""
import os, re, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {'.git', 'node_modules', '.github'}
REF = re.compile(r'''(?:\b(?:src|href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^"')]+)["']?\s*\)|fetch\(\s*["']([^"']+)["'])''')
EXTERN = re.compile(r'^(?:https?:|mailto:|tel:|data:|blob:|javascript:|#|about:)', re.I)
ABS = re.compile(r'^(?:/|file:|[a-zA-Z]:[\\/]|\\\\)')

def files():
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in SKIP_DIRS]
        for f in fs:
            if f.endswith(('.html', '.js', '.css')):
                yield os.path.join(d, f)

def main():
    err = []
    for p in sorted(files()):
        rel = os.path.relpath(p, ROOT)
        txt = open(p, encoding='utf-8', errors='replace').read()
        # große eingebettete Daten (Base64, JSON-Blöcke) überspringen
        txt = re.sub(r'data:[^"\')\s]{200,}', 'data:x', txt)
        txt = re.sub(r'<script type="application/json"[^>]*>.*?</script>', '', txt, flags=re.S)
        if re.search(r'<script[^>]+type\s*=\s*["\']module', txt):
            err.append(f'{rel}: <script type="module"> – nur klassische Skripte erlaubt')
        if p.endswith('.js') and re.search(r'^\s*(?:import\s.+from\s|export\s)', txt, re.M):
            err.append(f'{rel}: import/export – nur klassische Skripte erlaubt')
        for m in REF.finditer(txt):
            u = next(g for g in m.groups() if g is not None).strip()
            if not u or EXTERN.match(u) or '${' in u or '+' in u or u.startswith(("'", '"')):
                continue
            line = txt.count('\n', 0, m.start()) + 1
            if ABS.match(u):
                err.append(f'{rel}:{line}: absoluter Pfad »{u}«')
                continue
            path = urllib.parse.unquote(u.split('#')[0].split('?')[0])
            if not path:
                continue
            # Verweise in JS-Dateien gelten relativ zur einbindenden Seite (Startseite oder karten/)
            bases = [ROOT, os.path.join(ROOT, 'karten')] if p.endswith('.js') else [os.path.dirname(p)]
            if not any(os.path.exists(os.path.normpath(os.path.join(b, path))) for b in bases):
                err.append(f'{rel}:{line}: Verweis ins Leere »{u}«')
    for e in err:
        print(e)
    print(f'{len(err)} Fehler' if err else 'Alles in Ordnung: keine absoluten Pfade, keine toten Verweise, keine Module.')
    return 1 if err else 0

if __name__ == '__main__':
    sys.exit(main())
