"""Packt die Binärdateien als Text (für Hoster, die .bin nicht ausliefern). Aufruf: python3 tools/pakete.py ZIELORDNER
Räume und Figuren liegen in vier Paketen, jede Stadt bekommt eine eigene Datei, die erst beim Besuch geladen wird."""
import base64, glob, json, os, sys
z = sys.argv[1]; b = lambda f: base64.b64encode(open(f, 'rb').read()).decode(); os.makedirs(f'{z}/assets/cities', exist_ok=True)
F = sorted(glob.glob('assets/**/*.bin', recursive=True)); R = [f for f in F if '/cities/' not in f]
R += sorted(glob.glob('assets/rooms/*.webp')) # Lichtbilder der Räume, damit die Testversion unter 256 Dateien bleibt
for i in range(4): json.dump({f: b(f) for f in R[i::4]}, open(f'{z}/assets/paket{i}.json', 'w'))
for f in F:
    if f not in R: json.dump({f: b(f)}, open(f'{z}/{f[:-4]}.json', 'w'))
# Der erste Stimmteil lässt sich gut packen: So passt die Testversion unter 256 MB (js/stimme_werk.js entpackt ihn)
import gzip; os.makedirs(f'{z}/assets/stimme', exist_ok=True); json.dump(base64.b64encode(gzip.compress(base64.b64decode(json.load(open('assets/stimme/teil0.json'))), 9, mtime=0)).decode(), open(f'{z}/assets/stimme/teil0.json', 'w'))
