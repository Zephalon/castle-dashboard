# castle-dashboard

Startseite für einen Raspberry Pi als lebendiges Pixelbild. Jeder Gebäudeteil des Schlosses steht für einen Dienst im Haus, Himmel, Wetter und Jahreszeit folgen echten Messwerten. Fällt ein Dienst aus, geht in seinem Turm das Licht aus. Vorn schneidet das Bild den Fluss auf wie ein Aquarium, und das Wasser reicht hinter dem Menü bis zum Seitenende.

Langweilig wird es nicht: 143 Ereignisse wechseln sich ab, über und unter Wasser. Zahme kommen oft, die großen Spektakel nur an wenigen Tagen.

![Startseite an einem Sommernachmittag, unter Wasser sucht ein Taucher mit seiner Lampe](docs/sommer.png)

| Heiligabend | Gewitter, die Haus-Batterie ist nicht erreichbar |
|---|---|
| ![Verschneites Schloss mit Lichterketten](docs/weihnachten.png) | ![Schloss im Gewitter](docs/gewitter.png) |

Der Kindermodus kommt ohne Menü aus und hat mehr Platz für die Tiefe. Dort passiert mehr, manches Alberne nur dort und nichts Düsteres.

![Kindermodus auf dem Tablet am Sommerabend, eine Meerjungfrau spielt Harfe](docs/aquarium.png)

| Startseite auf dem Handy | Kindermodus auf dem Handy |
|---|---|
| <img src="docs/handy.png" alt="Startseite auf dem Handy, ein Schwarm schlägt einen Hai in die Flucht" width="260"> | <img src="docs/kindermodus.png" alt="Kindermodus auf dem Handy mit zwei Walen" width="260"> |

Alle Bilder zeigen Beispieldaten.

![Zwölf Szenen unter Wasser, vom Taucher bis zum Geisterschiff](docs/unterwasser.png)

![Große Flut, das Schloss aus Klötzen, grüner Schleicher, Haus und violettes Tor](docs/kloetze.png)

![Neun Auftritte: Gespenster, Disco, fliegendes und niesendes Schloss, Lebkuchen, Riese, Bohnenranke und Drachenstaffel](docs/spektakel.png)

![Vulkan bei Tag und Nacht, Asteroid im Anflug und beim Einschlag, das geschrumpfte Schloss](docs/unheil.png)

## Dokumentation

| Thema | Inhalt |
|---|---|
| [Ereignisse](docs/ereignisse.md) | alle Ereignisse nach Häufigkeit, was nur im Kindermodus oder nur auf der normalen Seite kommt, der gemeinsame Takt, Unterwasserwelt, Wetter |
| [Wetter, Jahreszeit und Berge](docs/landschaft.md) | was die Messwerte und das Datum im Bild bewirken |
| [Bedienung](docs/bedienung.md) | was die Farben der Nummern bedeuten, Antippen, Tiefe, Menü „Bild einstellen“, Kindermodus, Installation als App mit HTTPS |
| [Aufbau](docs/aufbau.md) | welche Datei wofür zuständig ist, Leistung |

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
         # optional: Zertifikat, Stand des letzten Backups und das eingebundene NAS
         # - ./startpage-tls:/tls:ro
         # - ./backup.status.json:/status/backup.json:ro
         # - /media:/media:ro,rslave
   ```

Nach Änderungen an `config.json` oder `server.py`: `docker restart startpage`

### config.json

| Eintrag | Bedeutung |
|---|---|
| `place` | Standort für den Stand der Sonne. Eine Nachkommastelle reicht. |
| `parallax` | Ob das Bild im Browser leicht auf den Mauszeiger reagiert. Ohne Eintrag: ja. |
| `rooms` | Räume, deren Temperatur angezeigt wird: Name in Node-RED und Beschriftung. |
| `sources` | Adressen von Node-RED und Pi-hole aus Sicht des Containers. Pi-hole antwortet nur unter seiner eigenen Adresse, nicht unter dem Containernamen. `nas` ist der Ordner im Container, in dem das NAS eingebunden ist, und darf fehlen. |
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
| NAS, Ordner `nas` aus `sources` | Gezeigt wird, wie voll es ist. Dem Container den Ordner darüber geben, also `/media` statt `/media/nas`: Sonst startet er nicht, wenn das NAS gerade aus ist. Gefragt wird nur einmal am Tag und nach einem Neustart des Containers, damit die Platte schlafen kann. Kommt keine Antwort, folgt nach einer Stunde der nächste Versuch. Liegt der Ordner auf der eigenen Platte, ist das NAS nicht eingebunden und der Wert fehlt. |
