# Bedienung

Dienste, Bild einstellen, Kindermodus und Installation als App. [Zurück zur Übersicht](../README.md)

## Online, offline, nicht erreichbar

Jeder Dienst in der Leiste trägt ein Lämpchen.

| Lämpchen | Bedeutung |
|---|---|
| grün | online |
| rot, Text „offline“ | der Dienst läuft nicht, die Nummer am Schloss ist rot |
| leer, alles ausgegraut | der Dienst ist von diesem Gerät aus nicht erreichbar, zum Beispiel unterwegs außerhalb des Heimnetzes |

![Unterwegs: fünf Dienste nicht erreichbar, einer offline](unterwegs.png)

- Ob ein Dienst läuft, meldet der Server. Ob dieses Gerät ihn erreicht, fragt der Browser selbst nach (`public/reach.js`): alle zwei Minuten, solange etwas fehlt alle 30 Sekunden, und sofort, wenn sich das Netz ändert.
- Über `https://` darf der Browser keine `http://`-Adressen abfragen. Für solche Dienste zählt dort nur die Meldung des Servers.
- Für jede vergebliche Anfrage schreibt der Browser einen Netzwerkfehler in seine Konsole. Das lässt sich nicht abschalten.

## Bild einstellen

Der Knopf unten rechts öffnet auf beiden Seiten ein Menü für Uhrzeit, Jahreszeit und Wetter.

- Es ändert nur das Bild auf diesem Gerät. Messwerte, Uhr und Dienste bleiben echt, nach dem Neuladen ist alles wieder wie draußen.
- Solange etwas eingestellt ist, wird der Knopf hell und ein rotes Lämpchen blinkt darauf. Was eingestellt ist, steht im Hinweis beim Darüberfahren. „Zurück zu jetzt“ hebt alles auf.
- Jahreszeiten und Wetterlagen stehen oben in `control.js`.

## Bildausschnitt

Das Schloss wird so groß wie möglich gezeichnet, immer in ganzen Bildpunkten. Auf Tablets mit feinem Display (Touch, kurze Seite ab 600 CSS-Pixeln, lange Seite ab 2400 Bildpunkten) ist es eine Stufe kleiner, damit mehr Landschaft zu sehen ist. Der Live-Hintergrund zeigt das Schloss nie näher als die App, obwohl dort die Texte fehlen. Die Regeln stehen in `tablet()` und `fit()` in `app.js`.

## Versionsnummer

Auf der roten Fahne steht in Gold die Nummer der Fassung, aus der das Bild gezeichnet ist, als römische Zahl. So ist auch im Live-Hintergrund zu sehen, ob ein Tablet die neuesten Dateien schon geladen hat.

## Tiefe

Himmel und Berge stehen still. Je näher etwas ist, desto weiter bewegt es sich: Hügel wenig, das Schloss mehr, Boote und Regen am meisten.

- Im Browser folgt das Bild dem Mauszeiger. `"parallax": false` in der `config.json` schaltet das ab.
- In der Android-App und ihrem Live-Hintergrund folgt es der Neigung des Geräts, sofern es ein Gyroskop oder einen Beschleunigungssensor hat. Der Schalter gilt dort nicht.
- Wer am Gerät weniger Bewegung eingestellt hat, sieht ein stehendes Bild.

## Kindermodus

`/kind/` zeigt nur Bild, Uhrzeit, Datum, Wetter und den Knopf „Bild einstellen“, ohne Links, Dienste und Hauswerte. Er hat ein eigenes Manifest und lässt sich als App „Schloss“ im Vollbild installieren. Bei einer neuen Version lädt er sich selbst neu.

- Es ist mehr los: kürzere Abstände, seltene Ereignisse jeden Tag, das Riesenrad von April bis Oktober und im Advent, abends Ball und Geist, der Dieb schon ab 16 Uhr. Nur dort gibt es das Drachenkind.
- Welche Teile erscheinen, entscheidet das HTML: Fehlt `#legend`, lässt `app.js` Menü, Nummern, Werte und das Funkzeichen am Turm weg.
- Das ist keine Sperre. Wer den Browser öffnet, erreicht die anderen Adressen weiterhin.

## Installation als App

Chrome installiert nur Seiten mit HTTPS. `https://castle.local/` hat ein eigenes Zertifikat, dem jedes Gerät einmal vertrauen muss: `http://castle.local/castle-ca.crt` laden und als CA-Zertifikat installieren. Liegen `server.crt`, `server.key` und `castle-ca.crt` in `/tls`, startet `server.py` zusätzlich HTTPS. Das Skript, das sie erzeugt und erneuert, ist nicht Teil dieses Repos.
