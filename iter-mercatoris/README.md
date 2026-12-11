# Iter mercatoris

Wiederholungsspiel zu *prima.nova* L32–37 als **Übungsschicht**: Es ersetzt die Hausaufgabe „Vokabeln lernen“ durch eine
Wiedervorlage je Wort über Lektionsgrenzen, übt die Formbestimmung im Satz und bietet je Station eine kurze lateinische Episode.
Grundlage ist das Unterrichtsmodell „Iter mercatoris“ (Abschnitte 3 und 6) mit den Gestaltungsprinzipien P1–P10.

**Status:** geprüft durch die Testskripte; **die lateinischen Sätze sind vor dem Einsatz gegenzulesen** (`SAETZE-GEGENLESEN.md`).

## Aufbau einer Sitzung (ca. 12 Minuten, ohne Zeitanzeige)

| Teil | Inhalt | Umfang |
|---|---|---|
| Wiedervorlage | Latein → Deutsch tippen; bei Verben zusätzlich Perfekt oder PPP | bis zu 40 Wörter, falsche aus Fach 1 einmal wiederholt |
| Formen im Satz | eine markierte Form: (1) Lernform und Bedeutung, (2) Bestimmung antippen, (3) Bezugswort antippen, (4) Funktion wählen | 4 Sätze |
| Episode | ein Abschnitt der lateinischen Episode, danach eine Entscheidung | 1 Abschnitt, nur wenn freigeschaltet |

Rückmeldung bei Fehlern: Lernform, alle Bedeutungen, Lektion und Portion; bei Formen die Zerlegung in Stamm, Bindevokal,
Kennzeichen und Endung, das Bezugswort im Satz und die Lektion der Einführung.

Nicht enthalten (P9): Ranglisten, Punkte, Abzeichen, Zeitdruck, Action-Elemente. Gezeigt wird nur der eigene Stand (Fächer, gesichert).

## Wiedervorlage nach Leitner, gezählt in Sitzungen

| Fach | fällig | richtig | falsch |
|---|---|---|---|
| 1 | jede Sitzung | → 2 | bleibt 1, in derselben Sitzung noch einmal |
| 2 | jede 2. Sitzung | → 3 | → 1 |
| 3 | jede 4. Sitzung | → 4 | → 1 |
| 4 | jede 8. Sitzung | → 5 | → 2 |
| 5 | Stichprobe (höchstens 5), jede 16. Sitzung | bleibt | → 2 |

„Gesichert“ = Fach 5 und mindestens 8 Abrufe. Fällige Wörter kommen zuerst, aber 20 Plätze je Sitzung bleiben für neue
Wörter reserviert, damit eine frisch zugeschaltete Portion schon in der nächsten Sitzung vollständig drankommt
(bei Sätzen: 2 von 4 Plätzen). Logik: `js/leitner.js`.

**Wochenbericht** auf der Startkarte: Zahl der Sitzungen der letzten 7 Tage und die drei Wörter mit den meisten Fehlern
(für den Donnerstagszettel ohne Namen).

## Zuschalten

Unter „Zuschalten“ je Lektion: Wortschatz Portion 1 und 2, Formen im Satz, Episode. Beim ersten Start sind L32–34 (alle
Portionen) und die Episode der L34 zugeschaltet. Portionen laut Reihenplanung:

| Lektion | Portion 1 | Portion 2 |
|---|---|---|
| L32 | 1–16 | 17–30 |
| L33 | 1–11 | 12–23 |
| L34 | 1–16 | 17–32 |
| L35 | 1–18 | 19–32 |
| L36 | 1–20 | 21–33 |
| L37 | 1–17 | 18–27 |

**Link für die Lehrkraft:** Ein Aufruf mit `#zuschalten=…` schaltet Einheiten ein, z. B.
`…/iter-mercatoris/#zuschalten=w35-1,f35` (Wortschatz L35 Portion 1 und Formen im Satz L35). Kürzel: `w35-1`, `w35-2`,
`w35` (beide Portionen), `f35` (Formen im Satz), `e35` (Episode).

## Inhaltspakete

`pakete/l32.json` … `l37.json` nach dem Schema im Unterrichtsmodell 6.2, erweitert um:

- `wortschatz[]`: `angabe` (wie im Lernset), `de` (Bedeutungen; jede durch Komma oder Semikolon getrennte gilt als richtig,
  Klammern ohne Leerzeichen sind optional), `akzeptiert` (weitere richtige Antworten), `portion`, `frage` (Anzeige),
  `stammformen`, `morph` (Lexikondaten für die Formmaschine), `lemmata` (Lexeme einer Wendung), `hinweis` (Abweichung vom Lernset).
- `formen_im_satz[]`: `lemmata` je Wort, `markiert` und `bezugswort` als Wortindex ab 0 (`bezugswort` ist eine Liste; leer =
  Person in der Endung), `distraktoren`, `erklaerung`, `formgleich`, `lexem_akzeptiert`, `variante` (`"ohne ali"`), `gegenlesen`.
- `episode`: `abschnitte[]` mit `text`, `lemmata` je Wort und `entscheidung` (`richtig: null` + `wahl` = freie Entscheidung,
  die in Station 4 wiederkehrt); in L37 zusätzlich `rueckblick` mit den Irrealis-Sätzen je Station und Möglichkeit.
- `pakete/lexikon.json`: Wortschatz L27–L31 (aus den Lernwortschatzlisten), als bekannt angenommener Grundwortschatz vor L27
  (`ab: "basis"`, vom Nutzer zu bestätigen) und Namen.

## Prüfen vor jeder Veröffentlichung

```powershell
node --test iter-mercatoris/tests/
```

- `formpruefung.test.cjs`: jede Form der Formmaschine gegen `tests/referenz-formen.json` (von Hand geschriebene Paradigmen,
  rund 2 100 Formen, darunter *mors* → *mortium*, *ire* → *isti/iisti*); Lernformen aller Paketwörter gegen die
  Formmaschine; Plausibilität der i-Stämme; jede markierte Form im Satz = gebildete Form; Aufbau jedes Satzes.
- `wortschatz.test.cjs`: jedes Wort jedes Satzes und jeder Episode hat ein Lemma aus einer Lektion bis zur laufenden;
  Portionen und Umfang wie in der Reihenplanung; Episoden 60–100 Wörter.
- `antworten.test.cjs`: Antwortprüfung (mehrere Bedeutungen, Klammern, Umlaute, ein Tippfehler) und Leitner-Regeln.

Die Tests erkennen falsch gebildete Formen und unbekannte Lemmata, **nicht aber falsche Konstruktionen**.
`node iter-mercatoris/tools/satzliste.cjs` erzeugt danach `SAETZE-GEGENLESEN.md` neu.

## Technik und Datenschutz

Eine statische Seite ohne Build-Schritt, ohne externe Ressourcen (keine CDNs, Webfonts, Tracking, Konten). Stand in
`localStorage` des Browsers; Export und Import als JSON-Datei über `js/save-file.js` (übernommen aus Imperium Verborum).
Die Datei enthält keine Namen, nur Fächer, Abrufe, Sitzungsdaten (Dauer, Sekunden je Abruf) und Korrekturen
(„als richtig werten“ mit der Eingabe, für die Pflege der Bedeutungslisten).

Herkunft des Codes: Deklination nach `orpheus_kasus_unterwelt/nouns.js`, Konjugation nach der `ConjEngine` aus
`imperium-verborum/index.html`, jeweils um die Zerlegung erweitert (`js/morph.js`). Bilder: ein SVG-Symbol (unter 1 KB).

Lokal starten (die Pakete werden per `fetch` geladen, deshalb nicht per Doppelklick):

```powershell
python -m http.server 3135 --bind 127.0.0.1
```

Dann `http://127.0.0.1:3135/iter-mercatoris/`. Karteikarten für den Karteikasten: `karteikarten.html`.
