"""Packt die Binärdateien als Text (für Hoster, die .bin nicht ausliefern). Aufruf: python3 tools/pakete.py ZIELORDNER"""
import base64, glob, json, sys
z = sys.argv[1]; F = sorted(glob.glob('assets/**/*.bin', recursive=True))
for i in range(4): json.dump({f: base64.b64encode(open(f, 'rb').read()).decode() for f in F[i::4]}, open(f'{z}/assets/paket{i}.json', 'w'))
