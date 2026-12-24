# castle-dashboard

Startseite für einen Raspberry Pi als lebendiges Pixelbild. Jeder Gebäudeteil des Schlosses steht für einen Dienst im Haus, Himmel, Wetter und Jahreszeit folgen echten Messwerten. Fällt ein Dienst aus, geht in seinem Turm das Licht aus.

![Startseite an einem Sommernachmittag](docs/sommer.png)

| Heiligabend | Gewitter, das NAS ist nicht erreichbar |
|---|---|
| ![Verschneites Schloss mit Lichterketten](docs/weihnachten.png) | ![Schloss im Regen mit Blitz](docs/gewitter.png) |

<img src="docs/kindermodus.png" alt="Kindermodus auf dem Handy" width="260">

Der Kindermodus auf dem Handy. Alle Bilder zeigen Beispieldaten.

## Einrichten

Es braucht nur Python ab 3.11, keine weiteren Pakete und keinen Build-Schritt.

1. Config anlegen und die eigenen Werte eintragen. `config.json` steht in `.gitignore` und bleibt auf dem Gerät.

   ```bash
   cp config.example.json config.json
   ```

2. Container starten, zum Beispiel mit Docker Compose. Er muss im selben Docker-Netz wie Node-RED laufen.

   ```yaml
   services:
     startpage:
       image: python:3.13-alpine
       container_name: startpage
       command: python /app/server.py
       user: nobody
       restart: unless-stopped
       environment:
         - TZ=Europe/Berlin
         - PYTHONDONTWRITEBYTECODE=1
       ports:
         - "80:8000"
         - "443:8443"    # nur mit Zertifikat
       volumes:
         - ./castle-dashboard:/app:ro
         # optional: Zertifikat und Stand des letzten Backups
         # - ./startpage-tls:/tls:ro
         # - ./backup.status.json:/status/backup.json:ro
   ```

Nach Änderungen an `config.json` oder `server.py`: `docker restart startpage`

### config.json

| Eintrag | Bedeutung |
|---|---|
| `place` | Standort für den Stand der Sonne. Eine Nachkommastelle reicht. |
| `rooms` | Räume, deren Temperatur angezeigt wird: Name in Node-RED und Beschriftung. |
| `sources` | Adressen von Node-RED und Pi-hole aus Sicht des Containers. Pi-hole antwortet nur unter seiner eigenen Adresse, nicht unter dem Containernamen. |
| `services` | Alle verlinkten Dienste. `port`/`path` nutzt den Namen, unter dem die Seite aufgerufen wurde, `url` eine feste Adresse. `check` ist die Prüfadresse aus Sicht des Containers (`http://` oder `tcp://`) und wird nicht an den Browser ausgeliefert. |

Welcher Gebäudeteil zu einem Dienst gehört, entscheidet seine `id` über `PLACES` in `public/castle.js`. Dienste ohne Eintrag stehen nur in der Legende.

### Datenquellen

Jede Quelle darf fehlen, die Seite lässt den Wert dann einfach weg.

| Quelle | Erwartete Werte |
|---|---|
| Node-RED, globale Variable `sensors` | je Raum `temperature`, dazu `weather` mit `temperature`, `windspeed`, `humidity`, `rain`, `solar_radiation` |
| Node-RED, globale Variable `battery_data` | `grid_power`, `soc` |
| Node-RED, globale Variable `zigbee_devices` | je Gerät `battery` |
| Pi-hole ab Version 6 | `/api/stats/summary` |
| `/status/backup.json` | `state` (`ok` oder etwas anderes) und `time` als Unix-Zeit |

## Aufbau

- `server.py`: liefert `public/` aus und sammelt die Werte für `/api/state` (nur lesend).
- `public/castle.js`: das gezeichnete Schloss.
- `public/scene.js`: alles, was sich bewegt (Himmel, Wetter, Wasser, Lichter). `public/app.js` entscheidet in `updateScene()`, wann welcher Effekt läuft.
- `public/seasons.js`, `public/town.js`, `public/water.js`: Jahreszeiten, Hügel mit Stadt, Spiegelung und Gischt.
- `public/lights.js`: welche Fenster leuchten, Lampen, tiefe Sonne und Glitzern auf dem Wasser.
- `public/weather.js`: lässt das Wetter im Bild langsam auf die gemessenen Werte zulaufen.
- `public/control.js`: das Menü „Bild einstellen“.
- `public/mountains.js`: die Bergkette im Hintergrund.
- `public/guests.js`: die Gäste auf dem Fluss und am Himmel. `guests()` entscheidet, wer gerade da ist, darunter wird gezeichnet. Das Fischerboot steht in `public/angler.js`.
- `public/dragon.js`, `public/village.js`, `public/rooms.js`, `public/watch.js`, `public/court.js`: Drache, Dorf, Szenen hinter den Fenstern, Wachmann und Dieb, König und Ausguck. Gleicher Aufbau wie `guests.js`.
- `public/events.js`: wie oft jedes Ereignis kommt und was das Wetter daraus macht, alles in einer Tabelle.
- `public/visitors.js`, `public/wonders.js`, `public/fair.js`, `public/festive.js`: Besucher, die großen Überraschungen, Zirkus und Markt, Weihnachtsbeleuchtung.
- `public/gate.js`, `public/knights.js`: das Tor mit Gesicht und die beiden Ritter.
- `public/kind/`: der Kindermodus, nur HTML, Manifest und Symbole. Der Code ist derselbe.
- `public/source.js`, `public/device.js`: woher die Werte kommen und wie gezeichnet wird. Die Android-App tauscht nur diese beiden Dateien aus.
- `public/schloss.apk`: die fertige Android-App, verlinkt unten auf der Startseite. Sie ist nicht Teil dieses Repos, weil die Adresse des Pi fest eingebaut ist. Ohne die Datei führt der Knopf „App“ ins Leere.
- Neue Version: `server.py` bildet eine Prüfsumme über `public/` und `config.json`. Ändert sie sich, bietet eine geöffnete Seite das Neuladen an.
- `tools/`: erzeugt Schrift (`make_font.py`) sowie App-Icons und Schneekante (`make_images.py`).

## Bild einstellen

Der Knopf unten rechts öffnet auf beiden Seiten ein Menü für Uhrzeit, Jahreszeit und Wetter.

- Es ändert nur das Bild auf diesem Gerät. Messwerte, Uhr und Dienste bleiben echt, nach dem Neuladen ist alles wieder wie draußen.
- Solange etwas eingestellt ist, wird der Knopf hell und ein rotes Lämpchen blinkt darauf. Was eingestellt ist, steht im Hinweis beim Darüberfahren. „Zurück zu jetzt“ hebt alles auf.
- Jahreszeiten und Wetterlagen stehen oben in `control.js`.

## Wetter und Jahreszeit

Grundlage sind die Werte einer Wetterstation über Node-RED (`sensors.weather`), der Stand der Sonne wird für den Standort aus `config.json` berechnet.

- Wechsel: Das Wetter folgt den Messwerten in ein bis zwei Minuten (`TAKES` in `weather.js`), nach einer Einstellung von Hand zwölfmal so schnell. Schnee, Schmuck und Jahreszeit blenden über.
- Jahreszeiten: Laub, Blüte, Blumen und Felder stehen je Monat in `MONTHS` (`seasons.js`) und gehen täglich ein Stück ineinander über.
- Dezember bis Februar: verschneite Dächer, Eiszapfen, Eisschollen, Schneemann. Bis 6. Januar mit Weihnachtsbaum.
- Bei 0 °C oder weniger, egal in welchem Monat: mehr Schnee, zugefrorener Fluss mit Schlittschuhläufer.
- Regen bis 0,5 °C erscheint als Schnee. Starkregen ab 12 °C ergibt ein Gewitter mit dunkler Wolkenbank und Blitzen.
- Regenbogen: bei Regen und Sonne, und bis zu 30 Minuten nach einem Schauer verblassend. `server.py` merkt sich dafür den letzten Regen (`rained`), nach einem Neustart erst wieder ab dem nächsten.
- Bedeckter Himmel nimmt Landschaft und Schloss Farbe, Regen macht alles dunkler.
- Licht: Alles, was nicht selbst leuchtet, bekommt über `scene.dim()` das Licht von Burg und Landschaft. Neue Figuren also immer durch `dim` oder `distant` färben.
- Nebel ab 97 % Luftfeuchtigkeit bei weniger als 2,5 m/s Wind, Herbstlaub ab 2 m/s, Böen ab 8 m/s.

## Berge

`public/mountains.js`, ohne Vorbild in der Umgebung, frei erfunden.

- Jahreszeit: Schneegrenze und Farbe der Hänge stehen je Monat in `MONTHS` und gehen täglich ein Stück ineinander über. Die Hügel davor übernehmen einen Teil der Farbe.
- Temperatur: Ist es mehr als 5 °C wärmer oder kälter als üblich, wandert die Schneegrenze. Die üblichen Werte sind grob geschätzt.
- Sonne: Sie beleuchtet die zugewandte Seite und verschwindet hinter den Gipfeln. Bei klarem, tiefem Stand glühen die Berge, der Schatten steigt dabei von unten auf. Nachts leuchtet der Schnee je nach Mondphase.
- Wetter: Feuchte Luft macht sie blasser, Regen und Nebel lassen sie samt Hütte verschwinden. Bei grauem Himmel hängen Wolken an den Gipfeln, bei lockerer Bewölkung ziehen Schatten über die Hänge, ab 6 m/s weht Schnee von den Graten.
- In der Hütte brennt nachts Licht, vom 21. bis 24. Juni leuchten Sonnwendfeuer.

## Gäste

Alles hängt nur an Datum, Uhrzeit und Wetter. Deshalb zeigen alle Geräte dasselbe, und Neuladen ändert nichts.

- Fischerboot: angelt von 5 bis 23 Uhr, etwa alle 45 Sekunden beißt etwas, im Kindermodus alle 20. Meist ist es ein Fisch, bei 15 % ein alter Schuh, den der Angler zurückwirft, bei 7 % ein Hai, der das Boot mitzieht, bis die Schnur reißt. Nachts, bei Gewitter und ab 9 m/s Wind liegt es leer am Ufer.
- Frachtschiff: alle 8 Minuten. Es trägt einen Container pro laufendem Dienst, eine Lücke heißt also: Dienst nicht erreichbar.
- Heißluftballon: alle paar Tage, nur bei Tageslicht, ohne Regen und Nebel und unter 5,5 m/s Wind.
- Enten: tagsüber, von April bis Juli mit Küken.
- Weihnachtsschlitten: am 24. Dezember nach Einbruch der Dunkelheit, alle 75 Sekunden.
- Feuerwerk: am 31. Dezember ab 18 Uhr vereinzelt, von 0:00 bis 0:45 Uhr richtig.
- Sternschnuppen: in klaren Nächten, zu den Perseiden und Geminiden deutlich mehr.

Bei zugefrorenem Fluss ist niemand auf dem Wasser.

## Wie oft kommt was?

`public/events.js` ordnet jedes Ereignis einer von drei Stufen zu. Zum Umsortieren dort nur das Wort `often`, `regular` oder `seldom` tauschen. Das Wetter verschiebt die Chancen innerhalb der Stufe.

| Stufe | Normal | Kindermodus | Ereignisse |
|---|---|---|---|
| häufig (`often`) | alle paar Minuten | alle 1 bis 3 Minuten | Drache, Zug, Frachtschiff, Leute am Ufer, Tor, Schritte und Zauber hinter den Fenstern |
| regelmäßig (`regular`) | mehrmals am Tag | alle paar Minuten bis mehrmals pro Stunde | Dieb, König, Ausguck, Ritterkampf, Erfinder mit Flugmaschine, Luftballons, Papierflieger, Flaschenpost, Seiltänzer, Fallschirmspringer, Badeente, Luftschiff, fliegender Teppich, Surfer |
| alle paar Tage (`seldom`) | etwa an jedem dritten Tag | täglich | Heißluftballon, U-Boot, Seeungeheuer, Hexe, Ufo, Wal, Piraten, Rakete, Krake, Dinosaurier |

- Alle ab dem Erfinder und dem U-Boot, außer Ritterkampf und Tor, teilen sich ihre Auftritte (`VISITS` in `visitors.js`): Es ist immer nur einer da und nur, solange der Drache auf seinem Hügel liegt. Fehlt der Platz, kommt ein anderer.
- Wetter: Der Erfinder startet nur bei Tag, trocken und unter 6 m/s Wind. Flaschenpost kommt öfter nach Regen und bei Wind, U-Boot bei Nebel und Regen, das Seeungeheuer bei Gewitter, Nebel und Dunkelheit, das Ufo bei klarem Sternenhimmel, die Hexe bei Wind, Gewitter und sicher an Halloween und in der Walpurgisnacht.
- Surfer: nur im Sommer bei Tag, ohne Gewitter und Nebel. Ab 3,5 m/s Wind mit Segel, sonst auf der Welle des Frachtschiffs.
- Ritter: kämpfen auf der Terrasse, bei Regen selten, bei Gewitter und solange ein Dieb unterwegs ist nie.
- Tor: Das Gesicht schaut jedem nach und schläft nachts. Alle zehn Minuten, im Kindermodus alle zwei, öffnet es sich und lässt etwas heraus. Je mehr Pi-hole blockt, desto tiefer hängen die Zähne.
- König: tritt bei Tageslicht aus einer Tür neben dem Tor und winkt, bei Regen selten und dann mit Schirm, nie bei Gewitter oder solange ein Dieb unterwegs ist. Der Wachmann nimmt vor ihm Haltung an.
- Ausguck: ein Wachmann steigt auf den mittleren Turm und schaut mit dem Fernglas zu beiden Seiten, bei Nebel und Regen seltener, bei Gewitter nie.
- Zirkus und Markt (`CYCLE` in `fair.js`): rechts am Ufer, alle 8 Tage zwei Tage Zirkus (März bis November) und dazwischen ein Markttag, im Kindermodus alle 4 Tage. Im Advent bis 23. Dezember Weihnachtsmarkt statt Zirkus. Bei Gewitter und ab 11 m/s Wind geschlossen. Auf schmalen Bildschirmen ist neben dem Schloss kein Platz dafür.

## Drache, Dorf und Schloss

Auch das hängt nur an Datum, Uhrzeit und Wetter. Termine und Häufigkeiten sind frei gewählt und stehen jeweils oben in der Datei. `every: [normal, Kindermodus]` sind die Sekunden zwischen zwei Auftritten.

- Drache: schläft auf dem Hügel rechts vom Schloss. Von 6 bis 22 Uhr fliegt er alle 7 Minuten eine Runde und speit dabei Feuer, bei Regen und starkem Wind seltener. Bei Gewitter und Nebel bleibt er liegen. Fliegt er nachts über das Dorf, gehen dort die Lichter aus.
- Zug: alle 9 Minuten, von 1 bis 5 Uhr nicht.
- Am Ufer: alle gut 3 Minuten jemand mit Rad, Hund, Fuhrwerk oder bei Schnee mit Schlitten.
- Kirche: schlägt von 7 bis 22 Uhr die volle Stunde, tagsüber fliegen dabei die Tauben auf.
- Dorffenster: gehen zwischen 21:30 und 1 Uhr nach und nach aus. Unter 6 °C rauchen die Kamine.
- Jahreslauf: Störche (21. März bis 19. August), Maibaum (Mai), Riesenrad (11. bis 21. Juni), Drachensteigen (15. September bis 14. November bei Wind), Laternenumzug (11. November, 17 bis 20 Uhr), Weihnachtsbeleuchtung (Dezember bis 6. Januar): Lichterketten an Dächern, Türmen, Balustrade, Tor, Büschen, Dorf und Boot, Papiersterne in einigen Fenstern, Stern auf der Kirche und zwei Rehe aus Licht am linken Ufer. Ab der Dämmerung leuchtet alles kräftig.
- Schlossfenster: Alle zweieinhalb Minuten geht jemand durch ein Stockwerk, nachts mit Kerze. Der Magier im Node-RED-Turm zaubert alle fünfeinhalb Minuten. Samstags von 20 bis 23 Uhr ist Ball, ab Mitternacht spukt es eine Viertelstunde, an manchen Tagen sitzt eine Katze in der Gaube. Welche Fenster leuchten, wechselt alle 15 bis 45 Minuten: tagsüber kaum eins, bei trübem Wetter mehr, abends gut die Hälfte, nachts wenige.
- Ausfall: Die Laterne an der Spitze jedes Gebäudeteils brennt, solange sein Dienst läuft. Fällt er aus, bleibt der Teil dunkel und seine Nummer wird rot. Ohne Pi-hole schließt das Tor die Augen.
- Dieb: bei Dunkelheit höchstens alle 45 Minuten, bei Nebel am ehesten, bei Regen seltener, bei Gewitter nie. Der Wachmann vertreibt ihn.

## Kindermodus

`/kind/` zeigt nur Bild, Uhrzeit, Datum, Wetter und den Knopf „Bild einstellen“, ohne Links, Dienste und Hauswerte. Er hat ein eigenes Manifest und lässt sich als App „Schloss“ im Vollbild installieren. Bei einer neuen Version lädt er sich selbst neu.

- Es ist mehr los: kürzere Abstände, seltene Ereignisse jeden Tag, das Riesenrad von April bis Oktober und im Advent, abends Ball und Geist, der Dieb schon ab 16 Uhr. Nur dort gibt es das Drachenkind.
- Welche Teile erscheinen, entscheidet das HTML: Fehlt `#legend`, lässt `app.js` Menü, Nummern, Werte und das Funkzeichen am Turm weg.
- Das ist keine Sperre. Wer den Browser öffnet, erreicht die anderen Adressen weiterhin.

## Leistung

Das Bild wird achtmal pro Sekunde gezeichnet. Alles Unbewegte liegt fertig in sieben Ebenen und entsteht nur neu, wenn sich Licht, Wetter oder Jahreszeit ändern. Das geschieht in sieben Teilen über sieben Bilder (`drawBackdrop()` in `scene.js`), damit keins davon hängt. Im verdeckten Tab ruht alles.

## Installation als App

Chrome installiert nur Seiten mit HTTPS. `https://castle.local/` hat ein eigenes Zertifikat, dem jedes Gerät einmal vertrauen muss: `http://castle.local/castle-ca.crt` laden und als CA-Zertifikat installieren. Liegen `server.crt`, `server.key` und `castle-ca.crt` in `/tls`, startet `server.py` zusätzlich HTTPS. Das Skript, das sie erzeugt und erneuert, ist nicht Teil dieses Repos.
