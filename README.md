# Hotelspiel
Hotelsimulator für iPhone und iPad mit echten Karten von Hamburg, Berlin, München und Köln. Läuft im Browser, ohne Build-Schritt.

- Start lokal: `python3 -m http.server` im Ordner, dann `http://localhost:8000`
- Offline: `sw.js` speichert beim ersten Öffnen alle Dateien. Nach jeder Änderung `sh tools/sw.sh` ausführen.
- Test der Wirtschaft: `node tests/sim.test.mjs`
- `js/sim.js` Wirtschaft, `js/stories.js` Langzeitgeschichten, `js/flirt.js` Dialoge, `js/mini.js` Minispiele, `js/hotel3d.js` und `js/city3d.js` Grafik, `js/main.js` Oberfläche
- `tools/` enthält die Skripte, mit denen Räume, Figuren und Karten erzeugt wurden (Arbeitsstand).
- Quellen und Lizenzen: `LIZENZEN.md`

- `js/face.js`: wählt zu jeder Person eine feste Figur und die passende Ansicht aus `assets/figuren` (`js/figuren.js` ist erzeugt)
- `js/stildaten.js`, `js/stil.js`, `js/einrichten.js`: zehn Stile je Stufe, Umfärben und Dekorieren der Räume, Auswahl mit Vorschau; `js/look.js` ohne Grafik
- `js/klang.js`: Musik, Raumgeräusche, Klänge und Vorlesen im Gespräch, alles im Gerät erzeugt
- `js/frisch.js`: Gedächtnis gegen Wiederholungen, alle Dialoge wählen ihre Texte darüber
- `js/mehr.js`, `js/mehr_flirt.js`, `js/mehr_haus.js`: zusätzliche Texte (unseriöse Angebote, Personal, Begegnungen, Bewerbungen, Stundenhotel; Test: `tests/vielfalt.test.mjs`)
- `js/jobs.js`: Stellenanzeigen, Bewerbungen, Vorstellungsgespräche (Test: `tests/jobs.test.mjs`)
