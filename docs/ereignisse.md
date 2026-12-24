# Ereignisse

Wer wann im Bild erscheint und wovon das abhängt. [Zurück zur Übersicht](../README.md)

## Wie oft kommt was?

`public/events.js` ordnet jedes Ereignis einer von drei Stufen zu. Zum Umsortieren dort nur das Wort `often`, `regular` oder `seldom` tauschen. Das Wetter verschiebt die Chancen innerhalb der Stufe.

| Stufe | Normal | Kindermodus | Ereignisse |
|---|---|---|---|
| häufig (`often`) | alle paar Minuten | alle 1 bis 3 Minuten | Drache, Zug, Frachtschiff, Leute am Ufer, Tor, Schritte und Zauber hinter den Fenstern |
| regelmäßig (`regular`) | mehrmals am Tag | alle paar Minuten bis mehrmals pro Stunde | Dieb, König, Ausguck, Ritterkampf, Erfinder mit Flugmaschine, Luftballons, Papierflieger, Flaschenpost, Seiltänzer, Fallschirmspringer, Badeente, Luftschiff, fliegender Teppich, Surfer, Dachbrand mit Löschboot |
| alle paar Tage (`seldom`) | etwa an jedem dritten Tag | täglich | Heißluftballon, U-Boot, Seeungeheuer, Hexe, Ufo, Wal, Piraten, Rakete, Krake, Dinosaurier |

- Alle ab dem Erfinder und dem U-Boot, außer Ritterkampf und Tor, teilen sich ihre Auftritte (`VISITS` in `visitors.js`): Es ist immer nur einer da und nur, solange der Drache auf seinem Hügel liegt. Fehlt der Platz, kommt ein anderer.
- Wetter: Der Erfinder startet nur bei Tag, trocken und unter 6 m/s Wind. Flaschenpost kommt öfter nach Regen und bei Wind, U-Boot bei Nebel und Regen, das Seeungeheuer bei Gewitter, Nebel und Dunkelheit, das Ufo bei klarem Sternenhimmel, die Hexe bei Wind, Gewitter und sicher an Halloween und in der Walpurgisnacht.
- Surfer: nur im Sommer bei Tag, ohne Gewitter und Nebel. Ab 3,5 m/s Wind mit Segel, sonst auf der Welle des Frachtschiffs.
- Ritter: kämpfen auf der Terrasse, bei Regen selten, bei Gewitter und solange ein Dieb unterwegs ist nie.
- Dachbrand: Ein Funke aus dem Kamin steckt das Dach an, Diener schütten Eimer, das Löschboot löscht vom Fluss aus. Nur trocken, unter 9 m/s Wind und bei offenem Fluss, nicht zusammen mit König, Dieb oder Torspiel. Er ist nur Theater und kein Alarm: Ein ausgefallener Dienst zeigt sich weiter an dunklen Fenstern und roter Nummer.
- Tor: Das Gesicht schaut jedem nach und schläft nachts. Alle zehn Minuten, im Kindermodus alle zwei, öffnet es sich und lässt etwas heraus. Je mehr Pi-hole blockt, desto tiefer hängen die Zähne.
- König: tritt bei Tageslicht aus einer Tür neben dem Tor und winkt, bei Regen selten und dann mit Schirm, nie bei Gewitter oder solange ein Dieb unterwegs ist. Der Wachmann nimmt vor ihm Haltung an.
- Ausguck: ein Wachmann steigt auf den mittleren Turm und schaut mit dem Fernglas zu beiden Seiten, bei Nebel und Regen seltener, bei Gewitter nie.
- Zirkus und Markt (`CYCLE` in `fair.js`): rechts am Ufer, alle 8 Tage zwei Tage Zirkus (März bis November) und dazwischen ein Markttag, im Kindermodus alle 4 Tage. Im Advent bis 23. Dezember Weihnachtsmarkt statt Zirkus. Bei Gewitter und ab 11 m/s Wind geschlossen. Auf schmalen Bildschirmen ist neben dem Schloss kein Platz dafür.

## Kleine Szenen

Zwischen den großen Ereignissen passiert an fünf Orten etwas Kleines: Türme, Terrasse, Fluss, Ufer und Himmel. An jedem Ort läuft höchstens eine Szene, und sie weicht Dieb, Rittern, Drache und Besuchern aus. Chancen und Wetter stehen am Ende der Tabelle in `events.js`, die Abstände (`every`) je Ort in `moments.js` und `tales.js`. Die Szenen mit Feuer stehen in `flames.js`, einige weitere in `fables.js`. Je weniger Szenen gerade möglich sind, desto öfter bleibt ein Ort leer.

![Zwanzig kleine Szenen](szenen.png)

![Dachbrand mit Löschboot und die zehn kleinen Szenen mit Feuer](feuer.png)

![Wäsche, Gestiefelter Kater, Otter, Don Quijote, Glühwürmchen und Sternbild](fabeln.png)

| Ort | Szene | Wann |
|---|---|---|
| Türme | Schornsteinfeger, winkt mit dem Zylinder | bei Tag und trocken, an Silvester und Neujahr deutlich öfter |
| | Seifenblasen aus der Gaube | bei Tag, trocken, ab 6 °C |
| | Frau Holle schüttelt die Betten | bei Tageslicht, in der Kälte schneit es dann, sonst fliegen Federn |
| | Fanfaren von Turm zu Turm | bei Tageslicht und trocken |
| | Rapunzel und der Prinz | bis in die Dämmerung, trocken |
| | Eule auf der Gaube | nachts, trocken |
| | Storch mit Bündel für den Kamin | März bis August, bei Tageslicht und trocken |
| | Koch mit angebranntem Kuchen | 6 bis 23 Uhr |
| | Phönix verbrennt und schlüpft neu | trocken, vor allem nachts |
| | Große Wäsche, eine Socke entkommt immer | bei Tag und trocken, unter 10 m/s Wind |
| Terrasse | Hofnarr jongliert mit fünf Bällen | bei Tageslicht und trocken |
| | Minnesänger, bekommt eine Rose oder einen Eimer Wasser | ab dem späten Nachmittag bis 23 Uhr, trocken |
| | Sieben Zwerge, im Dunkeln mit Laternen | 6 bis 23 Uhr, eher morgens und abends |
| | Bremer Stadtmusikanten | alle paar Tage |
| | Schneeballschlacht | Dezember bis Februar und bei Frost |
| | Kanonensalut, der letzte Schuss mit Blumen | bei Tageslicht und trocken, an Silvester und Neujahr deutlich öfter |
| | Feuerspucker mit Fackeln | ab der Dämmerung bis 23 Uhr, trocken |
| | Gestiefelter Kater und der verwandelte Oger | 6 bis 23 Uhr, ohne Regen |
| Fluss | Froschkönig fängt eine Fliege | ab 6 °C, bei Regen öfter |
| | Zwei Schwäne, deren Hälse ein Herz bilden | bei Tageslicht und trocken, nicht auf Eis |
| | Mäuse-Regatta in Nussschalen | 6 bis 23 Uhr, im Dunkeln mit Laternen |
| | Robbe mit Ball, auf der Scholle oder am Eisloch | Dezember bis Februar und bei Frost |
| | Schwimmende Lichter | ab Sonnenuntergang bis 23 Uhr, trocken und ohne Frost |
| | Otter findet eine Perle | bei Tageslicht, ohne Frost |
| Ufer | Hase und Igel laufen um die Wette | bei Tageslicht, nicht bei Schnee |
| | Schäfchen zählen am Hügel | nachts, trocken |
| | Schmied im Gewölbe unter der Terrasse | 6 bis 23 Uhr, bei Regen öfter |
| | Rumpelstilzchen tanzt ums Feuer | nachts, trocken |
| | Mädchen mit den Schwefelhölzern, hier mit gutem Ende | an Winterabenden bis 23 Uhr, zu Weihnachten öfter |
| | Don Quijote gegen die Windmühle | bei Tageslicht und trocken |
| | Glühwürmchen bilden ein Herz | Juni und Juli, nachts, trocken, unter 5 m/s Wind |
| Himmel | Baron Münchhausen auf der Kanonenkugel | alle paar Tage, trocken |
| | Wolke als Schaf, Herz, Wal, Krone oder Drache | bei Tag und nicht zu trübem Himmel |
| | Himmelslaternen steigen auf | nachts bis 23 Uhr, trocken, unter 4 m/s Wind, an Silvester deutlich öfter |
| | Signalfeuer von Gipfel zu Gipfel, das Schloss antwortet | nachts, trocken und nicht zu trüb |
| | Sternbild, das gerade wirklich am Himmel steht: Großer Wagen, Kassiopeia, Orion, Zwillinge, Löwe, Bärenhüter, Schwan oder Pegasus | in klaren Nächten |

Bei Gewitter arbeitet nur der Schmied weiter. Auf schmalen Bildschirmen fehlen Hase und Igel, die Schäfchen, Rumpelstilzchen, das Mädchen, Don Quijote, die Glühwürmchen und die Signalfeuer, weil neben dem Schloss kein Platz ist.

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
