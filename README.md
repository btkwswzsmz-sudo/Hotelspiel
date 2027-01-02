# Hotelspiel
Hotelsimulator für iPhone und iPad mit echten Karten von Hamburg, Berlin, München und Köln. Läuft im Browser, ohne Build-Schritt.

- Start lokal: `python3 -m http.server` im Ordner, dann `http://localhost:8000`
- Offline: `sw.js` speichert beim ersten Öffnen alle Dateien. Nach jeder Änderung `sh tools/sw.sh` ausführen.
- Test der Wirtschaft: `node tests/sim.test.mjs`
- `js/sim.js` Wirtschaft, `js/data.js` Stammdaten und Langzeitgeschichten, `js/flirt.js` Dialoge, `js/mini.js` Minispiele, `js/hotel3d.js` und `js/city3d.js` Grafik, `js/main.js` Oberfläche
- `tools/` enthält die Skripte, mit denen Räume, Figuren und Karten erzeugt wurden (Arbeitsstand).
- Quellen und Lizenzen: `LIZENZEN.md`

- `js/face.js`: wählt zu jeder Person eine feste Figur und die passende Ansicht aus `assets/figuren` (`js/figuren.js` ist erzeugt)
- `js/stildaten.js`, `js/stil.js`, `js/einrichten.js`: zehn Stile je Stufe, Umfärben und Dekorieren der Räume, Auswahl mit Vorschau
- `js/spielzimmer.js`, `js/gunst.js`, `js/szenen.js`, `js/leben.js`: Spielzimmer, Boutique, Feste, Kontakte (Polizei, Presse, Nachbarn), Szenen und Geschichten, Oberfläche dazu
- `js/handel.js`: Miete und Kaufpreis verhandeln, Eigentümertypen, Vertragsarten
- `js/club.js`: Club im zweiten Untergeschoss (Programm, Tür, Hygiene, Vermietung, Kontrollrunden) und Nachtleben im Haus (Fundstücke, Automat)
- `js/people.js` `dress()`: Bademantel und Badekleidung in Pool und Spa; `js/stil.js` `kulisse()`: Vorhang, Servierwagen, Handtücher
- `js/klang.js`: Musik, Raumgeräusche, Klänge und Vorlesen im Gespräch, alles im Gerät erzeugt
- `js/frisch.js`: Gedächtnis gegen Wiederholungen, alle Dialoge wählen ihre Texte darüber
- `js/assistenz.js`: Assistenz über allen Häusern (Bewerbung mit Probeaufgaben, Tagesgeschäft, Jour fixe, Überblick) und Zahlen je Abteilung; Preis- und Qualitätshebel stehen in `js/sim.js` (`depOf`, `setDep`). Test: `tests/assistenz.test.mjs`
- `js/mehr_flirt.js`, `js/mehr_haus.js`: zusätzliche Texte (unseriöse Angebote, Personal, Begegnungen, Bewerbungen, Stundenhotel; Test: `tests/vielfalt.test.mjs`)
- `js/jobs.js`: Stellenanzeigen, Bewerbungen, Vorstellungsgespräche (Test: `tests/jobs.test.mjs`)
- `js/casino.js`, `js/tisch.js`, `js/tisch3d.js`: Schwarzgeldcasino (Regeln, schwarze Kasse, Razzien, Mitspieler und Tischtexte; Leitung und Tische zum Mitspielen; 3D-Tische mit Kessel, Karten und Jetons; Test: `tests/casino.test.mjs`)
- `js/haus.js`, `js/salon.js`, `js/hausview.js`: Klientel je Haus, Verkauf an Mitbewerber, Bordell als eigenes Gewerbe (Regeln, Gespräche, Ansichten; Test: `tests/haus.test.mjs`)
- `js/name.js`: setzt deinen Namen beim Anzeigen in die Sprechblasen (Du: Vorname, Sie: je nach Wunsch). Felder: `S.player`, `S.anr`, `S.nach`. Die Texte selbst bleiben ohne Platzhalter
- `js/folge.js`: der rote Faden. Ein Zustand (Kleidung, Lage, Kuss, Decke) läuft durch Flirt und Abend, filtert jeden Textbaustein und bestimmt das Bild (`sicht()`). `KLEIDUNG` sagt, was jede Figur trägt. Neue Texte mit Kleidung oder Bett brauchen nichts weiter, neue Begebenheiten nur einen Eintrag in `MOTIV` (Test: `tests/faden.test.mjs`)
- Verträge: `o.deal` ist unterschrieben, `o.merkA[miete|kauf]` ist der Stand der Verhandlung, `o.kennt` ein Streit. `js/handel.js` `fortsetzen()` nimmt den Faden wieder auf
- `tools/naehe.py`: zeichnet Bettdecke und Strumpf
- `js/motive.js`, `js/nachhall.js`, `js/date.js`: sinnliche Begebenheiten in Flirts, Beziehungsstand mit Morgen danach, Telefonbuch und Gefallen, private Dates mit Spielszenen und langen Geschichten (Test: `tests/nachhall.test.mjs`)
- `js/regie.js`, `js/naechte.js`, `js/handel_texte.js`: wechselnder Aufbau aller Gespräche, besondere Nächte, Texte der Verhandlung
- `js/verlauf.js`, `js/verlauf_flirt.js`, `js/einschub.js`: Bausteine für Verhandlung, Flirt, Abend, Morgen, Telefon und eigene Szenen je Gesprächsart. `zieh()` sperrt Gezogenes, bis gut zwei Drittel des Vorrats dran waren. `tests/wege.test.mjs` misst die Zahl der Wege
- `js/liebe.js`: Treffpunkte mit Risiko und Störungen, parallele Beziehungen (Herzenssachen), Annäherungen aus allen Gruppen, Honigfalle
- `js/wesen.js`: 24 Persönlichkeiten mit eigener Sprache, Vorlieben, Szenen und Flirts. Jede Person behält ihre (`p.w`), auch im Spielstand; dazu der Ton jeder Stadt (`STADT`)
- `js/nah.js`: die letzte Strecke vor der Abblende (nur Text, Andeutung)
- `js/detail.js`: kleine Bilder von Gegenständen passend zum Text, aus `assets/detail.webp` (selbst in Blender gebaut, 6 Spalten). Nur Gegenstände, nie Menschen. Neue Motive: `REIHE`, `NAMEN`, `SUCHE`
- `js/blase.js`: zerlegt jeden Text in gesprochene Worte mit Sprecher und Erzählung; `stage()` in `js/main.js` zeigt daraus Sprechblasen mit Namen, blättert lange Texte um und wählt den Schauplatz (`ortIn` in `js/detail.js`, Bilder in `assets/buehne.webp`, 5 mal 4)
- `tools/orte.py`: wählt 60 Gebäude je Stadt. Die ersten zwölf behalten ihre Nummer, weil Spielstände sie speichern
- `js/stimme_werk.js`: zehn eigene Stimmen, im Gerät gerechnet (`assets/stimme`, erzeugt mit `tools/stimmen.py`); `js/klang.js` spielt sie ab und fällt sonst auf die Systemstimme zurück

## Maklerin und Einzug

- `js/maklerin.js`: Begrüßungen, Verhandlungsszenen und sechs Geschichten in je drei Kapiteln mit eigenem Abend. Der Stand liegt an der Person (`p.mk`).
- Nach der Unterschrift öffnet `einzug()` in `js/main.js` sofort den Einzug. Offene Verträge werden beim Start angeboten und stehen auf der Karte.
- Test: `node tests/maklerin.test.mjs`

## Gesprächsaufbau und Strom

- `js/flirt.js`: `plan()` legt den Abend vorher fest (ein Thema, steigende Nähe), `weiter()` spielt ihn ab. `js/reif.js` enthält offene Gespräche, weitere Ausgangslagen und direktere Flirtbögen. Sex wird beim Namen genannt, der Akt nie beschrieben, davor Abblende.
- „Strom sparen“ (`hotel-strom` im Speicher, Voreinstellung an): `takt()` in `js/main.js` bestimmt die Bildrate.
