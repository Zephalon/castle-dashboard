# Wetter, Jahreszeit und Berge

Wie aus Messwerten und Datum das Bild entsteht. [Zurück zur Übersicht](../README.md)

## Wetter und Jahreszeit

Grundlage sind die Werte einer Wetterstation über Node-RED (`sensors.weather`), der Stand der Sonne wird für den Standort aus `config.json` berechnet.

- Wechsel: Das Wetter folgt den Messwerten in ein bis zwei Minuten (`TAKES` in `weather.js`), nach einer Einstellung von Hand zwölfmal so schnell. Schnee, Schmuck und Jahreszeit blenden über.
- Jahreszeiten: Laub, Blüte, Blumen und Felder stehen je Monat in `MONTHS` (`seasons.js`) und gehen täglich ein Stück ineinander über.
- Baum auf der Terrasse (`TREE` in `castle.js`): Vom 1. Dezember bis 6. Januar ist er der Weihnachtsbaum, sonst ein Kirschbaum. Rosa blüht er von Ende März bis Anfang Mai, vom 8. Juni bis 24. August trägt er Kirschen, im Herbst wird er bunt und verliert sein Laub, im Winter ist er kahl.
- Dezember bis Februar: verschneite Dächer, Eiszapfen, Eisschollen, Schneemann.
- Bei 0 °C oder weniger, egal in welchem Monat: mehr Schnee, zugefrorener Fluss mit Schlittschuhläufer.
- Regen bis 0,5 °C erscheint als Schnee. Starkregen ab 12 °C ergibt ein Gewitter mit dunkler Wolkenbank und Blitzen.
- Regenbogen: bei Regen und Sonne, und bis zu 30 Minuten nach einem Schauer verblassend. `server.py` merkt sich dafür den letzten Regen (`rained`), nach einem Neustart erst wieder ab dem nächsten.
- Bedeckter Himmel nimmt Landschaft und Schloss Farbe, Regen macht alles dunkler.
- Wolken: drei Größen, je nach Bewölkung mehr und dichter, bei grauem Himmel ein Schleier darüber. Hinter Uhr und Werten werden sie dünner, damit die Texte lesbar bleiben. Bei lockerer Bewölkung ziehen ihre Schatten über Berge und Hügel.
- Sonne und Mond: Tiefe Sonne färbt die zugewandte Seite golden und die andere blau, Mondlicht taucht alles in Silber, je voller, desto heller. Die Umrisse von Schloss, Häusern und Bäumen leuchten auf der Lichtseite. Nachts ziehen Lampen und Tor Lichtbahnen über den Fluss.
- Licht: Alles, was nicht selbst leuchtet, bekommt über `scene.dim()` das Licht von Burg und Landschaft. Neue Figuren also immer durch `dim` oder `distant` färben.
- Nebel ab 97 % Luftfeuchtigkeit bei weniger als 2,5 m/s Wind, Herbstlaub ab 2 m/s, Böen ab 8 m/s.

## Die dunkle Nacht

![Das Schloss um zwei Uhr nachts](nacht.png)

Zwischen etwa 22:35 und 23:25 Uhr gehen überall die Lichter aus, zwischen 5 und 5:40 Uhr wieder an (`asleep()` in `lights.js`). Dunkel werden auch Straßenlaternen, Lichterketten und Kürbisse, Himmel und Land gleich mit (`darkened()`).

- An bleibt der schwache Schein an jeder Turmspitze, denn er zeigt, dass der Dienst läuft, dazu das Tor für Pi-hole und die Kerze, mit der jemand durchs Haus geht.
- Silvester, Halloween und die Walpurgisnacht dauern bis etwa 2:30 Uhr.

## Berge

`public/mountains.js`, ohne Vorbild in der Umgebung, frei erfunden.

- Jahreszeit: Schneegrenze und Farbe der Hänge stehen je Monat in `MONTHS` und gehen täglich ein Stück ineinander über. Die Hügel davor übernehmen einen Teil der Farbe.
- Temperatur: Ist es mehr als 5 °C wärmer oder kälter als üblich, wandert die Schneegrenze. Die üblichen Werte sind grob geschätzt.
- Sonne: Sie beleuchtet die zugewandte Seite und verschwindet hinter den Gipfeln. Bei klarem, tiefem Stand glühen die Berge, der Schatten steigt dabei von unten auf. Nachts leuchtet der Schnee je nach Mondphase.
- Wetter: Feuchte Luft macht sie blasser, Regen und Nebel lassen sie samt Hütte verschwinden. Bei grauem Himmel hängen Wolken an den Gipfeln, ab 6 m/s weht Schnee von den Graten.
- In der Hütte brennt nachts Licht, vom 21. bis 24. Juni leuchten Sonnwendfeuer.
