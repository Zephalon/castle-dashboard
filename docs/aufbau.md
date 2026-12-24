# Aufbau

Welche Datei wofür zuständig ist. [Zurück zur Übersicht](../README.md)

- `server.py`: liefert `public/` aus und sammelt die Werte für `/api/state` (nur lesend). `/api/files` nennt die Prüfsumme jeder Datei in `public/`.
- `public/castle.js`: das gezeichnete Schloss.
- `public/scene.js`: alles, was sich bewegt (Himmel, Wetter, Wasser, Lichter). `public/app.js` entscheidet in `updateScene()`, wann welcher Effekt läuft.
- `public/seasons.js`, `public/town.js`, `public/water.js`: Jahreszeiten, Hügel mit Stadt, Spiegelung und Gischt.
- `public/lights.js`: welche Fenster leuchten, Lampen, tiefe Sonne und Glitzern auf dem Wasser.
- `public/depth.js`: verschiebt Hügel, Schloss und Vordergrund gegen die Berge, je nach Mauszeiger oder Neigung des Geräts.
- `public/weather.js`: lässt das Wetter im Bild langsam auf die gemessenen Werte zulaufen.
- `public/control.js`: das Menü „Bild einstellen“.
- `public/mountains.js`: die Bergkette im Hintergrund.
- `public/guests.js`: die Gäste auf dem Fluss und am Himmel. `guests()` entscheidet, wer gerade da ist, darunter wird gezeichnet. Das Fischerboot steht in `public/angler.js`.
- `public/dragon.js`, `public/village.js`, `public/rooms.js`, `public/watch.js`, `public/court.js`: Drache, Dorf, Szenen hinter den Fenstern, Wachmann und Dieb, König und Ausguck. Gleicher Aufbau wie `guests.js`.
- `public/events.js`: wie oft jedes Ereignis kommt und was das Wetter daraus macht, alles in einer Tabelle.
- `public/visitors.js`, `public/wonders.js`, `public/fair.js`, `public/festive.js`: Besucher, die großen Überraschungen, Zirkus und Markt, Weihnachtsbeleuchtung.
- `public/moments.js`, `public/tales.js`: die kleinen Szenen, erst an Türmen und Terrasse, dann auf Fluss, Ufer und am Himmel. `public/stages.js` enthält ihre gemeinsamen Regeln, wer wo Platz hat.
- `public/fire.js`, `public/flames.js`, `public/blaze.js`: Flammen und Funken für alle, die kleinen Szenen mit Feuer, der große Dachbrand mit Löschboot.
- `public/stars.js`: die Sternbilder und wie sie nach Datum, Uhrzeit und Standort (`place`) am Himmel stehen.
- `public/fables.js`: weitere kleine Szenen für alle fünf Orte.
- `public/version.js`: die Versionsnummer, in römischen Ziffern auf der Fahne. Bei jeder neuen Fassung um eins erhöhen.
- `public/gate.js`, `public/knights.js`: das Tor mit Gesicht und die beiden Ritter.
- `public/kind/`: der Kindermodus, nur HTML, Manifest und Symbole. Der Code ist derselbe.
- `public/source.js`, `public/device.js`: woher die Werte kommen und wie gezeichnet wird. Die Android-App tauscht nur diese beiden Dateien aus. Alle anderen Skripte, Stile und Schriften holt sie sich zu Hause über `/api/files` selbst, sobald sie sich ändern. `source.js` der App verlässt sich dabei auf `PLACES`, `conditions()`, `usual()` und `chance()`.
- `public/schloss.apk`: die fertige Android-App, verlinkt unten auf der Startseite. Sie ist nicht Teil dieses Repos, weil die Adresse des Pi fest eingebaut ist. Ohne die Datei führt der Knopf „App“ ins Leere.
- Neue Version: `server.py` bildet eine Prüfsumme über `public/` und `config.json`. Ändert sie sich, bietet eine geöffnete Seite das Neuladen an.
- `tools/`: erzeugt Schrift (`make_font.py`) sowie App-Icons und Schneekante (`make_images.py`).

## Leistung

Das Bild wird achtmal pro Sekunde gezeichnet. Alles Unbewegte liegt fertig in sieben Ebenen und entsteht nur neu, wenn sich Licht, Wetter oder Jahreszeit ändern. Das geschieht in sieben Teilen über sieben Bilder (`drawBackdrop()` in `scene.js`), damit keins davon hängt. Im verdeckten Tab ruht alles.

Für die Tiefe liegt das Bild auf vier statt auf einer Zeichenfläche (`split()` in `scene.js`): Himmel und Berge, Hügel, Schloss, Vordergrund. Der Browser verschiebt nur diese Flächen, gezeichnet wird dafür nichts neu. Ohne Maus und außerhalb der Android-App bleibt es bei einer Fläche.
