# Bedienung

Dienste, Bild einstellen, Kindermodus und Installation als App. [Zurück zur Übersicht](../README.md)

## Online, offline, nicht erreichbar

Das Feld mit der Nummer eines Dienstes ist zugleich sein Lämpchen, in der Leiste und am Schloss.

| Nummer in der Leiste | Am Schloss | Bedeutung |
|---|---|---|
| grün | mit grünem Strich | online |
| rot, Text „offline“ | rot | der Dienst läuft nicht |
| hohl, alles ausgegraut | ausgegraut | der Dienst ist von diesem Gerät aus nicht erreichbar, zum Beispiel unterwegs außerhalb des Heimnetzes |

![Unterwegs: fünf Dienste nicht erreichbar, einer offline](unterwegs.png)

- Unter fünf Diensten steht statt der Beschreibung ein aktueller Wert: wie viele Container laufen oder krank sind (Portainer), wie viel Strom das Haus gerade aus dem Netz bezieht, bei Einspeisung mit Minus (Energy-Dashboard), wie voll die Batterie ist wie viel Pi-hole blockt und was Kinderkram gerade macht oder wie viele Folgen dort anstehen. Zigbee2MQTT meldet sich nur bei schwachen Batterien.
- Im Titel des Tabs steht, wie viele Dienste gerade nicht laufen, zum Beispiel „castle (1 offline)“.
- Ob ein Dienst läuft, meldet der Server. Ob dieses Gerät ihn erreicht, fragt der Browser selbst nach (`public/reach.js`): alle zwei Minuten, solange etwas fehlt alle 30 Sekunden, und sofort, wenn sich das Netz ändert.
- Über `https://` geöffnet verlinkt die Seite auf die HTTPS-Adressen der Dienste, sofern in der `config.json` ein `tls`-Port steht. Über `http://` bleibt es bei HTTP.
- Manches darf der Browser nicht abfragen, dann zählt nur die Meldung des Servers: über `https://` alle Dienste ohne `tls`, über `http://castle.local` alle mit privater IP-Adresse (Pi-hole, FRITZ!Box). Chrome erreicht `castle.local` nämlich oft über die öffentliche IPv6-Adresse und sperrt von dort aus private Ziele.
- Wer die Seite über `https://` öffnet, ohne der CA zu vertrauen, sieht die Dienste mit `tls` als nicht erreichbar. Abhilfe: [CA installieren](#https-einrichten) oder `http://` nehmen.
- Für jede vergebliche Anfrage schreibt der Browser einen Netzwerkfehler in seine Konsole. Das lässt sich nicht abschalten.

## Bild einstellen

Der Knopf mit den Reglern unten rechts öffnet auf beiden Seiten ein Menü für Uhrzeit, Jahreszeit und Wetter. Auf der Startseite liegen daneben das Vorhängeschloss (nur über `http://`, siehe [HTTPS einrichten](#https-einrichten)), der Teddy (Kindermodus) und der Knopf „App“ mit allen [Android-Apps](#android-apps). Der Pfeil im Kindermodus lädt dessen eigene App.

- Es ändert nur das Bild auf diesem Gerät. Messwerte, die große Uhrzeit und Dienste bleiben echt, nur die Uhr im Giebel geht mit, nach dem Neuladen ist alles wieder wie draußen.
- Solange etwas eingestellt ist, wird der Knopf hell und ein rotes Lämpchen blinkt darauf. Was eingestellt ist, steht im Hinweis beim Darüberfahren. „Zurück zu jetzt“ hebt alles auf.
- „Silvester“ spielt den Jahreswechsel ab: Es beginnt 20 Sekunden vor Mitternacht und läuft von da an weiter.
- Jahreszeiten und Wetterlagen stehen oben in `control.js`.

## Antippen

Fast alles im Bild antwortet auf Finger oder Maus, auf der Startseite und im Kindermodus, aber nur auf diesem Gerät. Der gemeinsame Takt der Ereignisse bleibt davon unberührt.

![Neun Antworten auf Antippen: Fenster, Tor, Fluss, Drache, Sonne, Mond, Fenster um Mitternacht, Hügel bei Frost und Eis](antippen.png)

- Schloss: Fenster schalten für zwei Minuten ihr Licht um, und jemand winkt. Aus Dächern und Mauern fliegen Tauben auf, das Fallgitter am Tor rasselt, der Wachmann ruft. Ein Tipp auf die Uhr holt den Kuckuck heraus. Aus dem Baum auf der Terrasse rieselt es je nach Jahreszeit Blütenblätter, Kirschen, Laub oder Schnee.
- Fluss: Ringe und Spritzer, manchmal springt ein Goldfisch. Auf dem Eis knackt es.
- Unter Wasser: Blasen steigen auf, und die Fische nehmen Reißaus.
- Land: Die Kirche läutet, die Mühle dreht sich schneller, auf den Hügeln wachsen Blumen oder bei Frost ein Schneemann, der Drache niest, die Berge antworten.
- Himmel: Luftballon oder Sternschnuppe, Sonne und Mond bekommen ein Gesicht.
- Auf der Startseite haben die Links am Schloss Vorrang. Der Live-Hintergrund bekommt keine Berührungen, und wer weniger Bewegung eingestellt hat, sieht ein stehendes Bild ohne Antworten.

## Laden

Bis das erste Bild fertig ist, baut sich ein kleines Schloss auf (`public/loading.svg`). Danach öffnet sich das Bild wie eine Blende. Die Statusleiste von Handy und Tablet nimmt die Farbe des Himmels an.

## Bildausschnitt

Das Schloss wird so groß wie möglich gezeichnet, immer in ganzen Bildpunkten. Auf Tablets mit feinem Display (Touch, kurze Seite ab 600 CSS-Pixeln, lange Seite ab 2400 Bildpunkten) ist es eine Stufe kleiner, damit mehr Landschaft zu sehen ist. Der Live-Hintergrund zeigt das Schloss nie näher als die App, obwohl dort die Texte fehlen. Die Regeln stehen in `tablet()` und `fit()` in `app.js`.

## Versionsnummer

Auf der roten Fahne steht in Gold die Nummer der Fassung, aus der das Bild gezeichnet ist, als römische Zahl. So ist auch im Live-Hintergrund zu sehen, ob ein Tablet die neuesten Dateien schon geladen hat.

## Tiefe

Himmel und Berge stehen still. Je näher etwas ist, desto weiter bewegt es sich, in dieser Reihenfolge: Hügel, Häuser der Stadt, die drei schlanken Türme hinten, Bäume und Gärten vor den Häusern, Saalbau, Ecktürme, Terrasse mit Mauer, Tor und Ufer, zuletzt Boote und Regen.

- Im Browser folgt das Bild dem Mauszeiger. `"parallax": false` in der `config.json` schaltet das ab.
- In der Android-App und ihrem Live-Hintergrund folgt es der Neigung des Geräts, sofern es ein Gyroskop oder einen Beschleunigungssensor hat. Der Schalter gilt dort nicht.
- Wer am Gerät weniger Bewegung eingestellt hat, sieht ein stehendes Bild.

## Kindermodus

`/kind/` zeigt nur Bild, Uhrzeit, Datum, Wetter und den Knopf „Bild einstellen“, ohne Links, Dienste und Hauswerte. Er hat ein eigenes Manifest und lässt sich als App „Schloss“ im Vollbild installieren. Bei einer neuen Version lädt er sich selbst neu.

- Es ist mehr los: kürzere Abstände, seltene Ereignisse jeden Tag, das Riesenrad von April bis Oktober und im Advent, abends Ball und Geist, der Dieb schon ab 16 Uhr. Nur dort gibt es das Drachenkind und alle [Ereignisse](ereignisse.md), die mit **K** gekennzeichnet sind.
- Welche Teile erscheinen, entscheidet das HTML: Fehlt `#legend`, lässt `app.js` Menü, Nummern, Werte und das Funkzeichen am Turm weg.
- Das ist keine Sperre. Wer den Browser öffnet, erreicht die anderen Adressen weiterhin.

## Installation als App

Chrome installiert nur Seiten mit HTTPS, also vorher [HTTPS einrichten](#https-einrichten).

## Android-Apps

| App | Laden | Zeigt |
|---|---|---|
| castle | Knopf „App“ auf der Startseite | die Startseite und die Dienste auf dem Pi, ohne dass das Gerät dem Zertifikat vertrauen muss. Alles andere (FRITZ!Box, Haus-Batterie, Energy-Dashboard) öffnet der Browser. Unterwegs verbindet sie sich per WireGuard, sobald einmal eine Verbindungsdatei der FRITZ!Box gewählt ist. |
| Schloss | Knopf „App“ oder Pfeil im Kindermodus | den Kindermodus im Vollbild, auch als Live-Hintergrund und ohne Netz |

Bietet ein Dienst selbst eine Android-App an, steht ihr Pfad als `"apk"` bei diesem Dienst in der `config.json`. Sie erscheint dann ebenfalls unter „App“.

castle und Schloss brauchen Android 9 oder neuer. Beim ersten Mal fragt Android, ob der Browser Apps installieren darf. Eine neue Fassung einfach laden und über die alte installieren. In der App castle fehlen die Knöpfe „App“ und Kindermodus, neue Fassungen lädt man deshalb im Browser.

## HTTPS einrichten

`https://castle.local/` hat ein eigenes Zertifikat, dem jedes Gerät einmal vertrauen muss. `http://castle.local/zertifikat/` (Vorhängeschloss unten auf der Startseite) führt durch die Schritte und zeigt die für das eigene Gerät zuerst.

- iPhone und iPad laden ein Profil (`/castle.mobileconfig`), Android das Zertifikat (`/castle-ca.crt`), Mac und Windows brauchen einen Befehl.
- Die Seite prüft alle drei Sekunden, ob das Gerät dem Zertifikat vertraut, und wechselt dann zu `https://`. Bis dahin schreibt der Browser für jede Prüfung einen Fehler in seine Konsole.
- Die Schritte in den Einstellungen bleiben: iOS und Android lassen eine Webseite das Vertrauen nicht selbst setzen.

Liegen `server.crt`, `server.key` und `castle-ca.crt` in `/tls`, startet `server.py` zusätzlich HTTPS. Das Skript, das sie erzeugt und erneuert, ist nicht Teil dieses Repos.

## Unterwegs

Einmal zu Hause über HTTPS geöffnet, liegt die ganze Seite auf dem Gerät und öffnet sich auch ohne Heimnetz (`worker.js`). Das gilt für die Startseite und den Kindermodus.

- Dienste, die von dort nicht erreichbar sind, bleiben ausgegraut, Hauswerte fehlen. Das Wetter im Bild ist dann ausgedacht (`dream.js`), Temperatur und Wind stehen deshalb nicht dabei.
- Zu Hause gilt bei jedem Öffnen die Fassung des Servers. Antwortet er nicht innerhalb von 2 Sekunden, öffnet sich die gespeicherte.
- Über `http://` oder ohne vertrautes Zertifikat erlaubt der Browser keinen Speicher. Dann ist auch ein Symbol auf dem Startbildschirm nur ein Lesezeichen und bleibt unterwegs leer.
- Prüfen: zu Hause öffnen, ein paar Sekunden warten, Flugmodus einschalten, neu laden.
