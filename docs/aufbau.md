# Aufbau

Welche Datei wofür zuständig ist. [Zurück zur Übersicht](../README.md)

- `server.py`: liefert `public/` aus und sammelt die Werte für `/api/state` (nur lesend), dazu den Wetterverlauf der letzten Stunden (`climate.past`). `/api/files` nennt die Prüfsumme jeder Datei in `public/`. Nach einer Änderung an `server.py` selbst muss der Container neu starten, alles in `public/` gilt sofort.
- `public/castle.js`: das gezeichnete Schloss.
- `public/scene.js`: alles, was sich bewegt (Himmel, Wetter, Wasser, Lichter). `public/app.js` entscheidet in `updateScene()`, wann welcher Effekt läuft.
- `public/seasons.js`, `public/town.js`, `public/water.js`: Jahreszeiten, Hügel mit Stadt, Spiegelung und Gischt.
- `public/lights.js`: welche Fenster leuchten, Lampen, das Licht von Sonne und Mond auf der Landschaft und die Lichtbahnen auf dem Wasser.
- `public/clouds.js`: die Wolken in drei Größen und der Schleier darüber.
- `public/depth.js`: verschiebt Hügel, Stadt, Schlossteile und Vordergrund gegen die Berge, je nach Mauszeiger oder Neigung des Geräts.
- `public/weather.js`: lässt das Wetter im Bild langsam auf die gemessenen Werte zulaufen.
- `public/control.js`: das Menü „Bild einstellen“.
- `public/mountains.js`: die Bergkette im Hintergrund.
- `public/guests.js`: die Gäste auf dem Fluss und am Himmel. `guests()` entscheidet, wer gerade da ist, darunter wird gezeichnet. Das Fischerboot steht in `public/angler.js`.
- `public/dragon.js`, `public/village.js`, `public/rooms.js`, `public/watch.js`, `public/court.js`: Drache, Dorf, Szenen hinter den Fenstern, Wachmann und Dieb, König und Ausguck. Gleicher Aufbau wie `guests.js`.
- `public/events.js`: wie oft jedes Ereignis kommt und was das Wetter daraus macht, alles in einer Tabelle. `Programme` lost aus, was als Nächstes dran ist, `public/lots.js` kennt dafür das Wetter jedes Zeitpunkts.
- `public/visitors.js`, `public/wonders.js`, `public/fair.js`, `public/festive.js`: Besucher, die großen Überraschungen, Zirkus und Markt, Weihnachtsbeleuchtung.
- `public/moments.js`, `public/tales.js`: die kleinen Szenen, erst an Türmen und Terrasse, dann auf Fluss, Ufer und am Himmel. `public/stages.js` enthält ihre gemeinsamen Regeln, wer wo Platz hat.
- `public/clock.js`: die Kuckucksuhr im Giebel und der Countdown an Silvester.
- `public/touch.js`: was passiert, wenn jemand das Bild antippt. Alle Ziele stehen in einer Tabelle, von vorn nach hinten, das erste getroffene antwortet.
- `public/fire.js`, `public/flames.js`, `public/blaze.js`: Flammen und Funken für alle, die kleinen Szenen mit Feuer, der große Dachbrand mit Löschboot.
- `public/stars.js`: die Sternbilder und wie sie nach Datum, Uhrzeit und Standort (`place`) am Himmel stehen.
- `public/fables.js`, `public/capers.js`: weitere kleine Szenen für alle fünf Orte, in der zweiten Datei vor allem für schlechtes Wetter und die Nacht.
- `public/dawn.js`: die kleinen Szenen am Morgen.
- `public/haunted.js`, `public/enchanted.js`, `public/legends.js`: Gespenster, das verzauberte Schloss (niest, tanzt, fliegt, wird Lebkuchen), Riese, Bohnenranke und Drachenstaffel. `public/magic.js` verbiegt und schrumpft das Schloss und hebt seine Dächer ab.
- `public/calamities.js`: Vulkanausbruch, Asteroid und Schrumpfzauber.
- `public/school.js`, `public/cinema.js`, `public/quest.js`: die großen [Abenteuer](ereignisse.md#abenteuer), ihre kleinen Szenen stehen in `public/wizards.js`, `public/films.js` und `public/fellows.js`. Figuren und Tricks, die mehrere davon brauchen, liegen in `public/cast.js`.
- `public/depths.js`: das Wasser unter der Oberfläche und wer darin lebt. Seine Szenen stehen in `public/seabed.js` und `public/deepsea.js`, die große Flut in `public/flood.js`.
- `public/cubes.js`, `public/blocks.js`: die Welt aus Klötzen, groß und klein.
- `public/blossom.js`, `public/nursery.js`, `public/frosty.js`, `public/pranks.js`: die Szenen um Kirschbaum und Königsfamilie, Märchen zum Einschlafen, der Winter und allerlei Missgeschicke.
- `public/candy.js`, `public/pups.js`: Gäste aus dem Zuckerland und die Hundefamilie.
- `public/letters.js`: Pixelbuchstaben und Ausrufe im Bild.
- `public/reach.js`: welche Dienste dieses Gerät erreicht.
- `public/version.js`: die Versionsnummer, in römischen Ziffern auf der Fahne. Bei jeder neuen Fassung um eins erhöhen.
- `public/harbour.js`: Raddampfer und Piratenschiff mit ihrem Halt am Tor.
- `public/gate.js`, `public/knights.js`: das Tor, das selten ein Gesicht bekommt, und die beiden Ritter.
- `public/kind/`: der Kindermodus, nur HTML, Manifest und Symbole. Der Code ist derselbe.
- `public/zertifikat/`: hilft einem Gerät, der CA zu vertrauen. Das Profil für iPhone und iPad baut `profile()` in `server.py` aus dem Zertifikat.
- `public/source.js`, `public/device.js`: woher die Werte kommen und wie gezeichnet wird. Die Android-App tauscht nur diese beiden Dateien aus. Alle anderen Skripte, Stile und Schriften holt sie sich zu Hause über `/api/files` selbst, sobald sie sich ändern. `source.js` der App verlässt sich dabei auf `dream()`, bis App 4 auf `PLACES`, `conditions()`, `usual()` und `chance()`.
- `public/worker.js`: der Service Worker, hält die ganze Seite auf dem Gerät. Jede Fassung liegt vollständig in einem eigenen Speicher, geholt werden nur geänderte Dateien, geprüft mit den Prüfsummen aus `/api/files`. Eine Seite besteht immer aus einer einzigen Fassung. Klappt eine Aktualisierung nicht, kommt alles direkt vom Server.
- `public/dream.js`: ausgedachtes Wetter für Geräte ohne Server, gemeinsam mit der Android-App.
- `public/castle.apk`, `public/schloss.apk`: die fertigen Android-Apps, verlinkt über den Knopf „App“ auf der Startseite und im Kindermodus. Sie sind nicht Teil dieses Repos, weil die Adresse des Pi fest eingebaut ist. Ohne die Dateien führen die Knöpfe ins Leere. „castle“ zeigt die Startseite des Servers und ist damit immer aktuell, „Schloss“ bringt den Kindermodus mit.
- Neue Version: `server.py` bildet eine Prüfsumme über `public/` und `config.json`. Ändert sie sich, bietet eine geöffnete Seite das Neuladen an.
- `tools/`: erzeugt Schrift (`make_font.py`), App-Icons und Schneekante (`make_images.py`) sowie die Lade-Animation `public/loading.svg` (`make_loading.py`). `containers.sh` zählt auf dem Host die Container für die Anzeige bei Portainer.

## Android-Apps

Quellcode und fertige Apps liegen nicht in diesem Repo, denn sie enthalten die Adresse des Pi, das Zertifikat und den Signaturschlüssel. Der Ordner heißt `castle-apps`, seine `README.md` beschreibt alles genau. Kurz:

```bash
./build.sh <dieses Repo>/public <Android-SDK> <JDK>
```

- Nötig sind ein JDK ab 17 und vom Android-SDK `platforms;android-36` und `build-tools;36.0.0`, kein Gradle.
- Vorher `versionCode` und `versionName` in der `AndroidManifest.xml` der App erhöhen. Signiert wird immer mit demselben Schlüssel, sonst lassen sich installierte Apps nicht aktualisieren.
- Die fertigen Dateien `castle.apk` und `schloss.apk` kommen nach `public/`.
- „castle“ ist ein Fenster auf `/` mit eingebautem Vertrauen in die eigene CA. Neu bauen nur bei neuer CA oder Adresse.
- „castle“ hängt `castle-app` an den User-Agent. `app.js` entfernt dann alles mit `data-web` (Kindermodus und Download), das nur im Browser sinnvoll ist.
- „Schloss“ packt `public/*.js`, `*.css`, Schrift und `kind/index.html` ein und holt sich geänderte Dateien über `/api/files`. Neu bauen auch nach Änderungen an `kind/index.html`.

## Leistung

Das Bild wird achtmal pro Sekunde gezeichnet. Alles Unbewegte liegt fertig bereit und entsteht nur neu, wenn sich Licht, Wetter oder Jahreszeit ändern. Das geschieht in kleinen Teilen über mehrere Bilder (`drawBackdrop()` in `scene.js`), damit keins davon hängt. Im verdeckten Tab ruht alles.

- Drehen: Das Bild der vorigen Größe bleibt auf Vorrat (`stock()` und `change()` in `scene.js`). Wer das Tablet zurückdreht, sieht es deshalb sofort wieder.
- Tiefe: Das Bild liegt auf zehn statt auf einer Zeichenfläche (`PLANES` und `split()` in `scene.js`): Himmel und Berge, Hügel, Stadt, Gärten, hintere Türme, Saalbau, Ecktürme, Terrasse, Nummern, Vordergrund. Die Nummern liegen vor allen, die am Schloss spielen, und folgen ihrem Gebäudeteil (`beside()`). Nur der Vordergrund mit dem tiefen Wasser reicht bis zum Seitenende, die anderen hören unter der Wasserlinie auf (`resize()`). Wie weit sich jede bewegt, steht in `REACH` in `depth.js`. Der Browser verschiebt nur diese Flächen, gezeichnet wird dafür nichts neu. Stadt, Gärten und hintere Türme sind nur so groß wie nötig, deshalb setzt er kaum mehr Fläche zusammen als bei sieben vollen Ebenen. Ohne Maus und außerhalb der Android-App bleibt es bei einer Fläche.
- Licht: Sonne, Mond und die dunkleren Bildränder werden beim Neuzeichnen einmal eingemalt (`illuminate()` in `lights.js`) und kosten danach nichts. Der Schein der Fenster liegt auf einem eigenen Blatt, das nur neu entsteht, wenn ein Licht an- oder ausgeht (`shed()`).
- Spiegelung: Kopiert wird nur der Streifen über dem Wasser. Hilfsflächen behalten ihre Größe, denn in der Android-App kostet eine neue Größe mehr als die ganze Spiegelung.
- Laden: `server.py` hält die Dateien im Speicher und schickt sie gepackt über eine Verbindung. Unveränderte Dateien werden nicht noch einmal übertragen.
- Werte und Dienste fragt der Server getrennt ab. Ein Gerät, das nicht antwortet, hält Uhr und Wetter also nicht auf.

## Das Schloss verzaubern

Hintere Türme, Saalbau und Ecktürme liegen zusammen auch in einer eigenen Ebene (`scene.castle`), getrennt von Hügeln und Stadt. Ein Besucher in `visitors.js` kann sie über fünf Einträge verändern:

| Eintrag | Zweck |
|---|---|
| `dress` | übermalt die Mauern, bevor die Fenster leuchten |
| `lights` | malt über Mauern und Fenster |
| `enchant` | bekommt das fertige Schloss als Bild und setzt es selbst in die Landschaft, zum Beispiel verbogen, kleiner oder ohne Dächer |
| `face` | die Miene des Gesichts über dem Tor |
| `tide` | wie hoch das Wasser vorn steht, für die große Flut |

Während eines Zaubers bewegen sich alle Türme mit dem Saalbau, weil `enchant` das Schloss als ein Bild bekommt.

## Wer steht auf welcher Ebene?

| Eintrag | Zweck |
|---|---|
| `layer` | wo jemand im Bild steht: `space` hinter den Bergen, `clouds` davor, `sky` hinter Häusern und Schloss, `castle` vor den Mauern, `river` ganz vorn |
| `also` | eine weitere Ebene oder mehrere als Liste |
| `keeps` | hält eine Ebene frei, ohne dort zu malen. `gate` steht für das Tor und die Bögen daneben |
| `bars` | wie weit das Fallgitter unten ist, für Schiffe am Tor |
| `plane` | nur bei kleinen Szenen: auf welcher Zeichenfläche des Schlosses sie spielen, `towers`, `hall`, `corners` oder `wall` |
| `joins` | die Szene hat eine `plane`, braucht aber trotzdem mehrere Teile des Schlosses |

Wer auf `castle` ohne `plane` spielt, darf alle Teile des Schlosses berühren. Türme und Saalbau rücken dafür vier Sekunden vorher zusammen und danach wieder auseinander (`loose()` in `events.js`).

Wer auf die Terrasse kommt oder sie verlässt, nimmt an beiden Enden die Treppe hinter der Mauer: `stroll()`, `guest()` und `stairs()` in `stages.js`.
