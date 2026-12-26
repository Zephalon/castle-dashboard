# Ereignisse

Wer wann im Bild erscheint und wovon das abhängt. [Zurück zur Übersicht](../README.md)

## Wie oft kommt was?

`public/events.js` ordnet jedes Ereignis einer von vier Stufen zu. Zahme Szenen dürfen sich oft wiederholen, die großen Spektakel bleiben etwas Besonderes. Zum Umsortieren dort nur das Wort `often`, `regular`, `seldom` oder `rare` tauschen. Das Wetter verschiebt die Chancen innerhalb der Stufe.

| Stufe | An wie vielen Tagen? | Kindermodus | Und dann? |
|---|---|---|---|
| häufig (`often`) | jeden Tag | jeden Tag | immer wieder |
| regelmäßig (`regular`) | jeden Tag | jeden Tag | mehrmals |
| selten (`seldom`) | an jedem dritten | an zwei von drei | ein paar Mal |
| sehr selten (`rare`) | an einem von sieben | an jedem dritten | nur wenige Male |

Große Auftritte und kleine Szenen werden ausgelost, siehe [Der gemeinsame Takt](#der-gemeinsame-takt). `weight` in `TIERS` ist dabei ihr Gewicht.

| | häufig (`often`) | regelmäßig (`regular`) | selten (`seldom`) | sehr selten (`rare`) |
|---|---|---|---|---|
| Eigener Rhythmus | Drache, Frachtschiff, Leute am Ufer, Schritte hinter den Fenstern, Zauber im Turm, Zug | Ausguck, Dieb, Heißluftballon, König, Ritterkampf | – | Tor mit Gesicht **N** |
| Große Auftritte | Fallschirmspringer, Fliegender Teppich, Flugmaschine, Luftballons, Luftschiff, Papierflieger, Seiltänzer, Surfer | Badeente **K**, Drachenstaffel, Flaschenpost, Raddampfer, U-Boot, Wal | Besenball, Dachbrand, Dinosaurier, Disco **K**, Fliegender Zug, Hauspokal **K**, Hexe, Krake **K**, Lebkuchenschloss **K**, Piraten, Rakete, Schutzzauber, Seeungeheuer, Ufo, Zeitreise | Asteroid, Belagerung **N**, Bohnenranke, Brücke mit Feuerdämon **N**, Flammendes Auge **N**, Große Flut, Kalte Gestalten **N**, Riese **K**, Riesenelefant **K**, Riesengespenst **K**, Riesenschlange **N**, Schloss aus Klötzen **K**, Schloss hebt ab **K**, Schloss niest **N**, Schrumpfzauber **K**, Vulkan, Zuckerriese **K** |
| Kleine Szenen | Ballon in der Luft, Bootsfahrt, Bäcker, Don Quijote, Eisblumen, Eisbär im Urlaub, Eule, Eulenpost, Fanfaren, Fledermäuse, Frau Holle, Froschkönig, Frühsport, Gestiefelter Kater, Glühwürmchen, Greifautomat, Große Kirschblüte, Große Wäsche, Hahn, Hase und Igel, Heinzelmännchen, Himmelslaternen, Hofnarr, Holzfäller gegen Bär, Karpfen, Krokodil beim Zahnarzt, Kätzchen auf dem Kamin, Königin auf der Bank, Milchfrau, Minnesänger, Mäuse-Regatta, Nachtwächter, Ostereier, Otter, Picknick, Prinzessin auf der Erbse, Rapunzel, Regenschirmtanz, Robbe, Sandmann, Schmied, Schneckenrennen, Schneeballschlacht, Schornsteinfeger, Schwimmende Lichter, Schwäne, Schäfchen, Seifenblasen, Sieben Zwerge, Signalfeuer, Sternbild, Sternputzer, Sternsinger, Stopptanz, Storch, Tanzender Schneemann, Vogelscheuche, Wasserspeier, Wettschießen, Wildhüter, Wolkenbilder, Zauberschach | Alter mit Eiskrone, Angebrannter Kuchen **K**, Angler mit Schatz **K**, Brief mit Gebrüll **K**, Dreiköpfiger Hund, Einhorn, Feuerspucker, Fliegendes Auto, Garten aus Süßigkeiten, Geburtstag mit Feuerdrache, Geisterwagen, Geschöpf aus dem Turm, Gitarre beim Ball, Goldene Gans, Hund wird lang, Kanonensalut **K**, Klavier am Seil, Königskinder mit Ball, Lauf durch den Pfeiler, Mädchen mit den Schwefelhölzern **N**, Nachtmusik am Dach, Neun Wanderer, Phönix, Rumpelstilzchen, Schlossgespenst, Schneemann ärgert die Wache, Schreiende Alraune **K**, Schwebebrett, Schwebende Feder **K**, Sprechender Hut, Stadtmusikanten, Tarnumhang, Traum unter Planeten, Tür mit Rätsel, Yeti, Zauberduell, Zwei eilige Omas | Gespenst in der Falle **K**, Münchhausen, Schwarzer Reiter **N** | – |
| Im tiefen Wasser und aus Klötzen | Gassi mit Schnecke, Gutenachtgeschichte, Haus aus Klötzen, Klarinette, Meerjungfrau, Quallenjagd, Schluckauf, Schwarm gegen Hai, Seepferdchenrennen **K**, Taucher, Walgesang | Acht Arme, Fahrstunde **K**, Grüner Schleicher, Tauchkugel, Violettes Tor | Geisterschiff **N** | – |

- **K** heißt: nur im Kindermodus (`CHILDREN` in `events.js`). Das gilt für reinen Klamauk und für vieles, was Lärm macht oder das ganze Schloss auf den Kopf stellt. Vier davon dürfen an ihren Festtagen auf beide Seiten (`except`): das Lebkuchenschloss vom 1. Dezember bis 6. Januar, der Kanonensalut an Silvester und Neujahr, Riesengespenst und Schrumpfzauber an Halloween und in der Walpurgisnacht.
- **N** heißt: nur auf der normalen Seite (`GROWNUPS`). Das gilt für alles, was düster ist oder Zähne hat, auch für das lebendige Tor.
- Nachts ist weniger los: Von 23 bis 5 Uhr bleibt etwa ein Fünftel der kleinen Szenen, Züge, Schiffe und Spaziergänger übrig, davor und danach geht es allmählich über (`REST` in `events.js`). An Halloween, in der Walpurgisnacht, zu Neujahr und beim Feuerwerk gilt das nicht.
- Wetter: Der Erfinder startet nur bei Tag, trocken und unter 6 m/s Wind. Flaschenpost kommt öfter nach Regen und bei Wind, U-Boot bei Nebel und Regen, das Seeungeheuer bei Gewitter, Nebel und Dunkelheit, das Ufo bei klarem Sternenhimmel, die Hexe bei Wind, Gewitter und sicher an Halloween und in der Walpurgisnacht.
- Surfer: nur im Sommer bei Tag, ohne Gewitter und Nebel. Ab 3,5 m/s Wind mit Segel, sonst auf der Welle des Frachtschiffs.
- Ritter: kämpfen auf der Terrasse, bei Regen selten, bei Gewitter und solange ein Dieb unterwegs ist nie.
- Dachbrand: Ein Funke aus dem Kamin steckt das Dach an, Diener schütten Eimer, das Löschboot löscht vom Fluss aus. Nur trocken, unter 9 m/s Wind und bei offenem Fluss, nicht zusammen mit König, Dieb oder Torspiel. Er ist nur Theater und kein Alarm: Ein ausgefallener Dienst zeigt sich weiter an dunklen Fenstern und roter Nummer.
- Tor: Je mehr Pi-hole blockt, desto tiefer hängt das Fallgitter. Nur an etwa einem Tag der Woche bekommt das Tor für einen Moment Augen und Maul und lässt etwas heraus, im Kindermodus nie.
- König: tritt bei Tageslicht aus einer Tür neben dem Tor und winkt, bei Regen selten und dann mit Schirm, nie bei Gewitter oder solange ein Dieb unterwegs ist. Der Wachmann nimmt vor ihm Haltung an.
- Ausguck: ein Wachmann steigt auf den mittleren Turm und schaut mit dem Fernglas zu beiden Seiten, bei Nebel und Regen seltener, bei Gewitter nie.
- Zirkus und Markt (`CYCLE` in `fair.js`): rechts am Ufer, alle 8 Tage zwei Tage Zirkus (März bis November) und dazwischen ein Markttag, im Kindermodus alle 4 Tage. Im Advent bis 23. Dezember Weihnachtsmarkt statt Zirkus. Bei Gewitter und ab 11 m/s Wind geschlossen. Auf schmalen Bildschirmen ist neben dem Schloss kein Platz dafür.

## Der gemeinsame Takt

In festen Abständen wird ausgelost, was als Nächstes passiert (`Programme` in `events.js`).

| | Normal | Kindermodus | Wo eingestellt |
|---|---|---|---|
| kleine Szene | alle 80 Sekunden | alle 30 Sekunden | `BEAT` in `moments.js` |
| großer Auftritt | alle 7 Minuten, nach jeder Runde des Drachen | knapp alle 2 Minuten | `VISITS` in `visitors.js` |

- In den Lostopf kommt nur, was zu Wetter, Uhrzeit und Jahreszeit passt. Die Zahlen in `events.js` sind dort Gewichte gegeneinander.
- Je länger etwas nicht zu sehen war, desto eher ist es dran. Was gerade lief, setzt einige Züge ganz aus und wird danach nach und nach wieder wahrscheinlicher (`REST` in `moments.js` und `visitors.js`).
- Fehlt dem Gewinner der Platz, rückt der nächste nach. Kleine Szenen weichen den großen Auftritten, dem Drachen, dem Dieb und den Rittern aus.
- Der Beginn schwankt um einige Sekunden, damit es nicht nach Uhrwerk aussieht.
- Echten Zufall gibt es nicht: Das Los folgt allein aus Uhrzeit und Wetter. Es zählt die Uhr des Servers (`setClock()` in `app.js`), eine falsch gehende Uhr am Gerät stört also nicht.
- Jeder Zug wird mit dem Wetter seines eigenen Zeitpunkts gelost (`lots.js`), Messwerte zählen dafür erst nach 90 Sekunden. Der Server merkt sich den Verlauf der letzten 14 Stunden. Ein gerade geöffnetes Gerät spielt damit die letzten Züge im Stillen nach und ist sofort im Bilde. Nach vier Runden (`MEMORY` in `events.js`) beginnt für alle eine neue Zählung.
- Gelost wird für einen gedachten, breiten Bildschirm (`MODEL` in `scene.js`), deshalb zeigen alle Geräte dasselbe. Hat eine Szene auf einem Gerät keinen Platz, etwa ohne tiefes Wasser oder hochkant, springt nur dort und nur für diesen Zug die nächste ein.
- Der Kindermodus hat seinen eigenen Takt und seine eigene Auswahl. Abweichen kann außerdem, wer das Bild von Hand einstellt oder den Server nicht erreicht. Nach einem Neustart des Servers fehlt der Wetterverlauf, bis dahin geöffnete und neue Geräte finden dann erst mit der nächsten Zählung wieder zusammen.

Drache, Zug, Schiffe, König, Ritter, Tor und Dieb leben im Schloss und behalten ihren eigenen Rhythmus.

## Spektakel

Große Auftritte, bei denen das Schloss selbst mitspielt. Das kleine Schlossgespenst kommt als kleine Szene.

![Schlossgespenst, Riesengespenst, Disco, fliegendes, niesendes und gebackenes Schloss, Riese, Bohnenranke und Drachenstaffel](spektakel.png)

| Auftritt | Was passiert | Wann |
|---|---|---|
| Riesengespenst **K** | wächst hinter dem Schloss in die Höhe, erschreckt es so, dass die Dächer hüpfen, und winkt zum Abschied | nachts ohne Gewitter, sicher an Halloween und in der Walpurgisnacht |
| Schloss niest **N** | das Gesicht über dem Tor kneift die Augen zu, dann fliegen alle Dächer hoch | 6 bis 23 Uhr, ohne Gewitter |
| Disco **K** | Spiegelkugel, bunte Fenster, das Schloss tanzt im Takt | abends im Dunkeln bis 23 Uhr, trocken |
| Lebkuchenschloss **K** | wird mit Zuckerguss überzogen und angeknabbert | 6 bis 23 Uhr, in der Weihnachtszeit öfter |
| Schloss hebt ab **K** | Countdown, Flammen, eine Drehung in der Luft und sanfte Landung | 6 bis 23 Uhr, ohne Gewitter und Nebel |
| Riese **K** | stapft heran, hebt das Dach vom linken Turm und findet einen Zauberer darin | bis in die Dämmerung, ohne Gewitter, nur auf breiten Bildschirmen |
| Bohnenranke | wächst um den rechten Turm in die Wolken, Hans klettert hinauf und kommt mit der goldenen Gans zurück | bei Tageslicht, ohne Gewitter |
| Drachenstaffel | fünf junge Drachen malen mit farbigem Rauch, darunter ein Herz mit Pfeil | 6 bis 23 Uhr, trocken, unter 9 m/s Wind |
| Vulkanausbruch | ein Berg neben dem Schloss bricht aus, mit Lava, Aschewolke und Funkenregen. Zwei Kinder grillen Marshmallows | 6 bis 23 Uhr, wenn die Berge zu sehen sind, nur auf breiten Bildschirmen |
| Asteroid | wächst vom Stern zum Feuerball und schlägt hinter den Bergen ein, die Druckwelle nimmt dem Schloss kurz die Dächer. Danach schaut jemand mit Koffer vorbei | 6 bis 23 Uhr, trocken, nur auf breiten Bildschirmen |
| Schrumpfzauber **K** | eine Hexe macht das Schloss klein wie Spielzeug, eine Katze stupst es an, dann hat sie ein Einsehen | 6 bis 23 Uhr, ohne Gewitter, sicher an Halloween und in der Walpurgisnacht |

![Vulkan bei Tag und Nacht, Asteroid im Anflug und beim Einschlag, das geschrumpfte Schloss](unheil.png)

Am Ende ist immer alles wieder heil.

Solange das Schloss verzaubert ist, blenden sich die Nummern der Dienste aus.

## Halt am Tor

![Raddampfer bei der Ankunft und beim Aussteigen, bei Tag und Nacht. Piraten vor dem Fallgitter, mit Torte und bei der Abfahrt](schiffe.png)

| Schiff | Was passiert | Wann |
|---|---|---|
| Raddampfer | pfeift, legt am Tor an und lässt vier Reisende aussteigen. Zwei aus dem Schloss fahren in den Urlaub, einer kommt zu spät und muss springen | 6 bis 23 Uhr, ohne Gewitter und Nebel, bei Sonne öfter |
| Piraten | das Fallgitter rasselt herunter, der Kapitän klopft an und bekommt eine Torte. Dafür gibt es eine Schatztruhe und zum Abschied einen Schuss Konfetti | zu jeder Zeit, bei Dunkelheit, Nebel und Gewitter öfter |

Beide brauchen einen eisfreien Fluss und Platz vor dem Tor. Liegt dort das Ruderboot, schwimmen Enten vorbei oder kreuzt das Frachtschiff, kommt jemand anderes (`calls()` in `visitors.js`). Auf dem Handy ist das öfter der Fall als auf breiten Bildschirmen.

## Kleine Szenen

An sechs Orten passiert etwas Kleines: Türme, Terrasse, Fluss, Ufer, Himmel und unter Wasser. An jedem Ort läuft höchstens eine Szene. Chancen und Wetter stehen am Ende der Tabelle in `events.js`, die Szenen in `moments.js` und `tales.js`, die mit Feuer in `flames.js`, einige weitere in `fables.js` und `capers.js`. Die Szenen um den Kirschbaum haben [einen eigenen Abschnitt](#kirschbaum-hof-und-winter).

![Zwanzig kleine Szenen](szenen.png)

![Dachbrand mit Löschboot und die zehn kleinen Szenen mit Feuer](feuer.png)

![Wäsche, Gestiefelter Kater, Otter, Don Quijote, Glühwürmchen und Sternbild](fabeln.png)

![Kuckucksuhr, Nachtwächter, Fledermäuse, Geschöpf, Regenschirmtanz, Schneckenrennen, Karpfen und Yeti](streiche.png)

![Hahn, Bäcker, Frühsport und Milchfrau](morgens.png)

| Ort | Szene | Wann |
|---|---|---|
| Türme | Schornsteinfeger, winkt mit dem Zylinder | bei Tag und trocken, an Silvester und Neujahr deutlich öfter |
| | Seifenblasen aus der Gaube | bei Tag, trocken, ab 6 °C |
| | Frau Holle schüttelt die Betten | bei Tageslicht, in der Kälte schneit es dann, sonst fliegen Federn |
| | Fanfaren von Turm zu Turm | bei Tageslicht und trocken |
| | Rapunzel und der Prinz | bis in die Dämmerung, trocken |
| | Schlossgespenst schwebt durch die Mauern und spielt mit seinem eigenen Kopf | nach Sonnenuntergang, ohne Gewitter |
| | Eule auf der Gaube | nachts, trocken |
| | Storch mit Bündel für den Kamin | März bis August, bei Tageslicht und trocken |
| | Koch mit angebranntem Kuchen **K** | 6 bis 23 Uhr |
| | Phönix verbrennt und schlüpft neu | trocken, vor allem nachts |
| | Große Wäsche, eine Socke entkommt immer | bei Tag und trocken, unter 10 m/s Wind |
| | Hahn kräht von der Turmspitze, der Kirchturm antwortet | bei Sonnenaufgang sehr oft, danach bis 10 Uhr ab und zu, ohne Gewitter |
| Terrasse | Hofnarr jongliert mit fünf Bällen | bei Tageslicht und trocken |
| | Minnesänger, bekommt eine Rose oder einen Eimer Wasser | ab dem späten Nachmittag bis 23 Uhr, trocken |
| | Sieben Zwerge, im Dunkeln mit Laternen | 6 bis 23 Uhr, eher morgens und abends |
| | Bremer Stadtmusikanten | 6 bis 23 Uhr |
| | Schneeballschlacht | Dezember bis Februar und bei Frost |
| | Kanonensalut, der letzte Schuss mit Blumen **K** | bei Tageslicht und trocken, an Silvester und Neujahr deutlich öfter |
| | Feuerspucker mit Fackeln | ab der Dämmerung bis 23 Uhr, trocken |
| | Gestiefelter Kater und der verwandelte Oger | 6 bis 23 Uhr, ohne Regen |
| | Nachtwächter meldet lautstark, dass alles ruht | im Dunkeln, ohne Gewitter, nach 23 Uhr öfter |
| | Im linken Turm lebt etwas, und es fürchtet sich vor Blitzen | bei Gewitter, dazu an Halloween und in der Walpurgisnacht |
| | Bäcker bringt frische Brötchen, die Vögel zahlen ihren Anteil | 6 bis 10 Uhr, trocken |
| | Frühsport der Wachen, einer schläft dabei ein | 6 bis 10 Uhr, bei Tageslicht und trocken |
| | Kinder tanzen mit Schirmen in den Pfützen, eins hebt ab | bei Tageslicht und Regen |
| | Schneckenrennen auf der Terrasse | bei Regen und Nebel, sonst selten |
| Fluss | Froschkönig fängt eine Fliege | ab 6 °C, bei Regen öfter |
| | Zwei Schwäne, deren Hälse ein Herz bilden | bei Tageslicht und trocken, nicht auf Eis |
| | Mäuse-Regatta in Nussschalen | 6 bis 23 Uhr, im Dunkeln mit Laternen |
| | Robbe mit Ball, auf der Scholle oder am Eisloch | Dezember bis Februar und bei Frost |
| | Schwimmende Lichter | ab Sonnenuntergang bis 23 Uhr, trocken und ohne Frost |
| | Otter findet eine Perle | bei Tageslicht, ohne Frost |
| | Karpfen, der nicht nass werden möchte | bei Tageslicht und Regen |
| Ufer | Hase und Igel laufen um die Wette | bei Tageslicht, nicht bei Schnee |
| | Schäfchen zählen am Hügel | nachts, trocken |
| | Schmied im Gewölbe unter der Terrasse | 6 bis 23 Uhr, bei Regen öfter |
| | Rumpelstilzchen tanzt ums Feuer | nachts, trocken |
| | Mädchen mit den Schwefelhölzern, hier mit gutem Ende **N** | an Winterabenden bis 23 Uhr, zu Weihnachten öfter |
| | Don Quijote gegen die Windmühle | bei Tageslicht und trocken |
| | Glühwürmchen bilden ein Herz | Juni und Juli, nachts, trocken, unter 5 m/s Wind |
| | Yeti auf Skiern springt über die Windmühle | bei Schnee und strengem Frost, bei Tageslicht |
| | Milchfrau mit tropfendem Wagen und einem Zug Katzen | 6 bis 10 Uhr, ohne Gewitter |
| Himmel | Baron Münchhausen auf der Kanonenkugel | an jedem dritten Tag, trocken |
| | Wolke als Schaf, Herz, Wal, Krone oder Drache | bei Tag und nicht zu trübem Himmel |
| | Himmelslaternen steigen auf | nachts bis 23 Uhr, trocken, unter 4 m/s Wind, an Silvester deutlich öfter |
| | Signalfeuer von Gipfel zu Gipfel, das Schloss antwortet | nachts, trocken und nicht zu trüb |
| | Sternbild, das gerade wirklich am Himmel steht: Großer Wagen, Kassiopeia, Orion, Zwillinge, Löwe, Bärenhüter, Schwan oder Pegasus | in klaren Nächten |
| | Fledermäuse, die zusammen eine einzige sind | nachts und trocken, an Halloween und in der Walpurgisnacht öfter |

Bei Gewitter sind von diesen nur der Schmied und das Geschöpf aus dem Turm unterwegs. Auf schmalen Bildschirmen fehlen Hase und Igel, die Schäfchen, Rumpelstilzchen, das Mädchen, Don Quijote, die Glühwürmchen, die Signalfeuer und die Milchfrau, weil neben dem Schloss kein Platz ist.

## Kirschbaum, Hof und Winter

Links auf der Terrasse steht immer ein Baum mit einer Bank, wie er durchs Jahr geht, steht unter [Wetter und Jahreszeit](landschaft.md#wetter-und-jahreszeit). Die Szenen darum herum liegen in `blossom.js`, die Märchen in `nursery.js`, der Winter in `frosty.js`, die Missgeschicke in `pranks.js`.

![Große Kirschblüte, Königin auf der Bank, Königskinder mit Ball, Ostereier, Vogelscheuche, tanzender Schneemann, Streich an der Wache, Schneeballschlacht und Sternsinger](jahreszeiten.png)

| Ort | Szene | Wann |
|---|---|---|
| Terrasse | Ein Alter lässt den blühenden Kirschbaum bis über die Dächer wachsen, dann regnet es Blütenblätter | nur zur Kirschblüte vom 28. März bis 1. Mai, 6 bis 23 Uhr, nicht bei Regen und Gewitter |
| | Die Königin liest auf der Bank, im Winter auch bei Schnee | bei Tageslicht, unter 9 m/s Wind |
| | Die Königskinder spielen Ball. Friert es, gibt es stattdessen eine Schneeballschlacht | bei Tageslicht und trocken |
| | Picknick unter dem Baum | bei Tag, trocken und mild, zur Blüte öfter |
| | Ostereier, die nicht liegen bleiben | 15. März bis 25. April, bei Tageslicht |
| | Goldene Gans, an der alle kleben bleiben | 6 bis 23 Uhr, ohne Regen |
| | Prinzessin auf der Erbse | abends, trocken |
| | Heinzelmännchen putzen | im Dunkeln und ohne Regen, vor allem wenn alle schlafen |
| | Der Schneemann tanzt | bei Frost und Tageslicht |
| | Der Schneemann bewirft die Wache mit Schnee und war es natürlich nicht | bei Frost, 6 bis 23 Uhr, ohne Regen |
| | Drei Sternsinger, der Hund spielt das Kamel | 27. Dezember bis 6. Januar |
| Türme und Dach | Eisblumen wachsen über alle Fenster | bei Frost, morgens und abends |
| | Ein Kätzchen auf dem Kamin wird gerettet, der Retter nicht | bei Tageslicht und trocken |
| | Ein Klavier soll in den Turm | bei Tag, trocken, unter 7 m/s Wind |
| | Wasserspeier spucken um die Wette | bei Regen und kurz danach |
| Himmel | Der Sandmann streut Schlaf | im Dunkeln, trocken |
| | Jemand putzt die Sterne | in klaren Nächten |
| | Ein Einhorn läuft über seinen Regenbogen | bei Tageslicht, nach einem Schauer sehr oft |
| Fluss | Holzfäller und Bär auf einem Baumstamm | bei Tageslicht, ohne Frost |
| | Ein Krokodil lässt sich die Zähne putzen | bei Tageslicht, ohne Frost |
| | Ein Eisbär macht Urlaub auf der Scholle | bei Frost und Tageslicht |
| Ufer | Vogelscheuche und Krähen | September bis November, bei Tageslicht und trocken |

![Goldene Gans, Prinzessin auf der Erbse, Sandmann, Sternputzer, Eisblumen, Kätzchen, Klavier, Einhorn, Holzfäller, Krokodil, Eisbär und Gutenachtgeschichte](missgeschicke.png)

## Abenteuer

Sechs Pakete, die sich vor großen Geschichten verbeugen: eine Schule für Zauberei, ein Kinoabend, ein Ring, eine Welt aus Klötzen, ein Zuckerland und eine Hundefamilie. Eine siebte Verbeugung schwimmt [unter Wasser](#unter-wasser). Alles ist selbst gezeichnet, Namen und Originalbilder kommen nicht vor. Gesprochen wird fast nie, höchstens ein Ausruf pro Szene. Ausgelost werden sie zusammen mit allen anderen.

![Sechzehn Abenteuer: Besenball, Zug, Schlange, kalte Gestalten, Schutzzauber, Hauspokal, Zeitreise, Zuckerriese, Auge, Brücke, Bäume, Elefant, Frühstück, Rätseltür, Wettschießen und Geburtstag](abenteuer.png)

### Schule für Zauberei

`school.js` (groß) und `wizards.js` (klein)

| Größe | Was passiert | Wann | |
|---|---|---|---|
| groß | Besenball, Rot gegen Grün, bis jemand die goldene Kugel fängt | 6 bis 23 Uhr, auch bei Regen, unter 9 m/s Wind | |
| | Eine Dampflok fliegt ums Schloss, ein blaues Auto hinterher | 6 bis 23 Uhr, ohne Gewitter und Nebel | |
| | Eine Riesenschlange windet sich aus dem Keller um die Türme | 6 bis 23 Uhr, ohne Gewitter | **N** |
| | Kalte Gestalten löschen jedes Licht, ein Hirsch bringt es zurück | abends im Dunkeln, sicher an Halloween | **N** |
| | Die ganze Schule hält eine Kuppel über dem Schloss | 6 bis 23 Uhr, in der Dämmerung öfter | |
| | Hauspokal mit Bannern, Kerzen und Konfetti | 6 bis 23 Uhr, abends öfter | **K** |
| klein | Eulenpost, Zauberduell, sprechender Hut (im September öfter), Tarnumhang, Lauf durch den Pfeiler, dreiköpfiger Hund, Zauberschach, Bootsfahrt der Jüngsten, Wildhüter mit Drachenbaby, fliegendes Auto | je nach Szene, meist trocken und 6 bis 23 Uhr | |
| | Schwebende Feder, schreiende Alraune, Brief mit Gebrüll | bei Tageslicht | **K** |

### Kinoabend

`cinema.js` (groß) und `films.js` (klein)

| Größe | Was passiert | Wann | |
|---|---|---|---|
| groß | Ein Auto braucht einen Blitz, um nach Hause zu kommen | 6 bis 23 Uhr, bei echtem Gewitter sicher | |
| | Ein Riese aus Zucker steht am falschen Ort | 6 bis 23 Uhr, ohne Gewitter und Nebel, an Halloween öfter | **K** |
| klein | Schwebebrett, Gitarre beim Ball, Geisterwagen mit Sirene | 6 bis 23 Uhr | |
| | Ein Gespenst am Buffet geht in die Falle | 6 bis 23 Uhr, trocken, an Halloween öfter | **K** |

### Der Ring

`quest.js` (groß) und `fellows.js` (klein)

| Größe | Was passiert | Wann | |
|---|---|---|---|
| groß | Ein flammendes Auge sucht die Terrasse ab, zwei Kleine schleichen zum Schornstein | nachts, ohne Gewitter und Nebel | **N** |
| | Ein Zauberer lässt den Feuerdämon nicht über die Brücke | 6 bis 23 Uhr, abends öfter | **N** |
| | Belagerung mit Leitern und Rammbock, bis der weiße Reiter und die Bäume kommen | 6 bis 23 Uhr, ohne Gewitter und Nebel | **N** |
| | Ein Elefant, so hoch wie die Türme, eine Elfe und ein Zwerg, der genau zählt | 6 bis 23 Uhr, ohne Gewitter und Nebel | **K** |
| klein | Schwarzer Reiter, der gern Möhren hätte | in der Dämmerung, nachts bis 23 Uhr und bei Nebel | **N** |
| | Geburtstag mit Feuerdrache und verschwundenem Gastgeber | abends, trocken, im September öfter | |
| | Tür mit Rätsel | im Dunkeln, trocken | |
| | Wettschießen, 42 zu 43 | bei Tageslicht, trocken | |
| | Neun Wanderer und ein zweites Frühstück | 6 bis 23 Uhr, nur auf breiten Bildschirmen | |
| | Jemand angelt und verliert seinen Schatz | ohne Frost und Gewitter | **K** |

Auf schmalen Bildschirmen fehlen außerdem der Wildhüter und der Geisterwagen.

### Welt aus Klötzen

`cubes.js` (groß) und `blocks.js` (klein)

![Große Flut, das Schloss aus Klötzen, der grüne Schleicher, das Haus und das violette Tor](kloetze.png)

| Größe | Was passiert | Wann | |
|---|---|---|---|
| groß | Schloss, Sonne und Wolken werden eckig. Drei grüne Schleicher kommen zu nah, ein Baumeister flickt das Loch | 6 bis 23 Uhr, ohne Gewitter und Nebel | **K** |
| klein | Ein grüner Schleicher pirscht sich an, bis die Katze kommt | 6 bis 23 Uhr, trocken | |
| | Ein Haus in einer halben Minute, danach ist es wieder weg | 6 bis 23 Uhr, trocken | |
| | Aus einem violetten Tor spazieren eckige Tiere | 6 bis 23 Uhr, ohne Gewitter | |

### Zuckerland und Hundefamilie

`candy.js` und `pups.js`, alle klein

![Hund mit Ballon, Stopptanz, zwei eilige Omas, Greifautomat, Traum unter Planeten, langer Hund, Garten aus Süßigkeiten, Alter mit Eiskrone und Nachtmusik](besuch.png)

| Was passiert | Wann |
|---|---|
| Ein gelber Hund wird so lang, dass sein Freund über die Dächer schaut | 6 bis 23 Uhr, trocken |
| Eine rosa Prinzessin lässt einen Garten aus Süßigkeiten wachsen | 6 bis 23 Uhr, trocken |
| Ein Alter mit Eiskrone und Pinguinen hätte gern Gesellschaft | 6 bis 23 Uhr, bei Frost öfter |
| Jemand Blasses spielt über den Dächern Bass | im Dunkeln, trocken |
| Zwei Hundeschwestern halten einen Ballon in der Luft | 6 bis 23 Uhr, trocken, unter 7 m/s Wind |
| Stopptanz mit der ganzen Familie | 6 bis 23 Uhr, trocken |
| Zwei sehr eilige Omas mit sehr kleinem Auto | 6 bis 23 Uhr, ohne Regen |
| Der Vater als Greifautomat | 6 bis 23 Uhr, trocken |
| Die kleine Schwester träumt sich zwischen die Planeten | im Dunkeln, trocken |

## Unter Wasser

Ganz vorn schneidet das Bild den Fluss auf wie ein Aquarium (`depths.js`). Unten ist es so tief, dass kein Boden zu sehen ist: Das Licht verliert sich, nachts leuchten die Quallen. Auf der normalen Seite reicht das Wasser hinter Menü und Fußzeile bis zum Seitenende. Wie viel davon über dem Menü frei bleibt, hängt vom Platz ab (`DEPTH`), auf dem Handy ist es ein schmaler Streifen. Im Kindermodus ist das Wasser nur halb so hoch, aber mindestens so hoch, dass alle Szenen hineinpassen (`enough`). Bis zu einem Fünftel darf das Schloss dafür kleiner werden (`CLOSE` in `scene.js`). Bei strengem Frost schwimmt eine Eisdecke obenauf.

![Zwölf Szenen unter Wasser: Quallenjagd, Gassi mit Schnecke, Klarinette, Fahrstunde, Taucher, Tauchkugel, Meerjungfrau, Schwarm, Seepferdchen, acht Arme, Walgesang und Geisterschiff](unterwasser.png)

Immer da sind Schwärme, einzelne Fische, Quallen und alle knapp zwei Minuten etwas Großes: Schildkröte, Rochen oder der Schatten eines Wals. Dazu kommen Szenen aus `seabed.js` und `deepsea.js`. Dem Wetter sind sie egal, sie brauchen nur genug Platz über dem Menü:

| Was passiert | Wann | |
|---|---|---|
| Ein gelber Schwamm jagt Quallen, bis sie ihn jagen | 6 bis 23 Uhr | |
| Eine Schnecke geht in einer Seifenblase Gassi | 6 bis 23 Uhr, abends öfter | |
| Klarinettenkonzert auf einer Schildkröte, die Nachbarn tanzen | 6 bis 23 Uhr, abends öfter | |
| Eine Fahrstunde, die der Lehrer nicht vergisst | 6 bis 23 Uhr | **K** |
| Ein Taucher findet mit seiner Lampe eine sinkende Flaschenpost | 6 bis 23 Uhr | |
| Eine Tauchkugel an der Kette, und die Goldfische schauen hinein | 6 bis 23 Uhr | |
| Eine Meerjungfrau spielt Harfe, alle Fische schwimmen im Kreis | abends öfter | |
| Ein Schwarm bildet einen Riesenfisch und schlägt den Hai in die Flucht | immer | |
| Seepferdchenrennen mit Fröschen im Sattel, einer sitzt verkehrt herum | 6 bis 23 Uhr | **K** |
| Acht Arme jonglieren mit leuchtenden Perlen | nachts öfter | |
| Eine Walkuh singt, ihr Kalb übt Purzelbäume | nachts öfter | |
| Ein Anglerfisch liest mit seiner Laterne eine Gutenachtgeschichte vor | abends | |
| Ein Fisch hat Schluckauf, und jeder hat einen Rat | 6 bis 23 Uhr | |
| Ein Geisterschiff mit brennenden Laternen, über dem Menü ziehen nur Masten und Segel vorbei | nachts und bei Nebel, an Halloween öfter | **N** |

Einmal kommt das Wasser auch nach oben: Bei der großen Flut (`flood.js`) steigt der Fluss bis über die Türme, Wal und Fische schwimmen um das Schloss, und der Wachmann hat an alles gedacht. Nur 6 bis 23 Uhr, ohne Gewitter und Frost.

## Gäste

Alles hängt nur an Datum, Uhrzeit und Wetter. Deshalb zeigen alle Geräte dasselbe, und Neuladen ändert nichts.

- Fischerboot: Der Angler arbeitet von 6 bis 21 Uhr. Dann legt er an und geht mit Laterne, Angel und Fang zu Fuß nach Hause, wo gleich das Licht angeht (`WORK` in `angler.js`). Tagsüber beißt etwa alle 45 Sekunden etwas, im Kindermodus alle 20. Meist ist es ein Fisch, bei 15 % ein alter Schuh, den der Angler zurückwirft, bei 7 % ein Hai, der das Boot mitzieht, bis die Schnur reißt. Nachts, bei Gewitter und ab 9 m/s Wind liegt es leer am Ufer.
- Frachtschiff: alle 8 Minuten. Es trägt einen Container pro laufendem Dienst, eine Lücke heißt also: Dienst nicht erreichbar.
- Heißluftballon: mehrmals am Tag, nur bei Tageslicht, ohne Regen und Nebel und unter 5,5 m/s Wind.
- Enten: tagsüber, von April bis Juli mit Küken.
- Weihnachtsschlitten: am 24. Dezember nach Einbruch der Dunkelheit, alle 75 Sekunden.
- Feuerwerk: am 31. Dezember ab 18 Uhr vereinzelt, von 0:00 bis 0:45 Uhr richtig. Die letzten zehn Sekunden des Jahres zählt das Bild groß herunter, danach regnet es Konfetti. Zum Ausprobieren unter „Bild einstellen“ „Silvester“ wählen.
- Sternschnuppen: in klaren Nächten, zu den Perseiden und Geminiden deutlich mehr.

Bei zugefrorenem Fluss ist niemand auf dem Wasser.

## Drache, Dorf und Schloss

Auch das hängt nur an Datum, Uhrzeit und Wetter. Termine und Häufigkeiten sind frei gewählt und stehen jeweils oben in der Datei. `every: [normal, Kindermodus]` sind die Sekunden zwischen zwei Auftritten.

- Drache: schläft auf dem Hügel rechts vom Schloss. Von 6 bis 22 Uhr fliegt er alle 7 Minuten eine Runde und speit dabei Feuer, bei Regen und starkem Wind seltener. Bei Gewitter und Nebel bleibt er liegen. Fliegt er nachts über das Dorf, gehen dort die Lichter aus.
- Zug: alle 9 Minuten, von 1 bis 5 Uhr nicht.
- Am Ufer: alle gut 3 Minuten jemand mit Rad, Hund, Fuhrwerk oder bei Schnee mit Schlitten.
- Kuckucksuhr im Giebel: Die Zeiger zeigen die Uhrzeit des Bildes, ab der Dämmerung leuchtet das Zifferblatt. Zur vollen Stunde öffnet sich das Türchen, und der Kuckuck ruft so oft, wie es schlägt, zur halben einmal, im Kindermodus zu jeder Viertelstunde. Von 22 bis 6 Uhr ist er müde und sagt nur „PSST!“.
- Kirche: schlägt von 7 bis 22 Uhr die volle Stunde, tagsüber fliegen dabei die Tauben auf.
- Dorffenster: gehen ab 21:30 Uhr nach und nach aus, spätestens um 23:30 Uhr ist alles [dunkel](landschaft.md#die-dunkle-nacht). Unter 6 °C rauchen die Kamine.
- Jahreslauf: Störche (21. März bis 19. August), Maibaum (Mai), Riesenrad (11. bis 21. Juni), Drachensteigen (15. September bis 14. November bei Wind), Laternenumzug (11. November, 17 bis 20 Uhr), Weihnachtsbeleuchtung (Dezember bis 6. Januar): Lichterketten an Dächern, Türmen, Terrasse, Tor, Büschen, Dorf und Boot, Papiersterne in einigen Fenstern, Stern auf der Kirche und zwei Rehe aus Licht am linken Ufer. Ab der Dämmerung leuchtet alles kräftig.
- Schlossfenster: Alle zweieinhalb Minuten geht jemand durch ein Stockwerk, nachts mit Kerze. Der Magier im Node-RED-Turm zaubert alle fünfeinhalb Minuten. Samstags von 20 bis 23 Uhr ist Ball, ab Mitternacht spukt es eine Viertelstunde, an manchen Tagen sitzt eine Katze in der Gaube. Welche Fenster leuchten, wechselt alle 15 bis 45 Minuten: tagsüber kaum eins, bei trübem Wetter mehr, abends gut die Hälfte, nachts keins.
- Ausfall: Die Laterne an der Spitze jedes Gebäudeteils brennt, solange sein Dienst läuft. Fällt er aus, bleibt der Teil dunkel und seine Nummer wird rot. Ohne Pi-hole ist es hinter dem Tor dunkel.
- Dieb: bei Dunkelheit höchstens alle 45 Minuten, bei Nebel am ehesten, bei Regen seltener, bei Gewitter nie. Der Wachmann vertreibt ihn.
