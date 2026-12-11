// Erzeugt SAETZE-GEGENLESEN.md: alle lateinischen Sätze der Pakete zum Gegenlesen.
// Aufruf: node iter-mercatoris/tools/satzliste.cjs
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const M = require("../js/morph.js");
const { pakete, lexikon, texte, tokens, key } = require("../tests/lib-pakete.cjs");

const lex = lexikon();
const zeilen = [];
const out = (s = "") => zeilen.push(s);

out("# Iter mercatoris – lateinische Sätze zum Gegenlesen");
out();
out("Alle lateinischen Sätze des Spiels sind mit einem Sprachmodell entworfen und **vom Nutzer gegenzulesen**, bevor das Spiel eingesetzt wird.");
out("Die Prüfskripte (`node --test iter-mercatoris/tests/`) sichern zweierlei: Jede markierte Form ist die Form, die die Formmaschine aus Lemma und Bestimmung bildet,");
out("und jedes Wort stammt aus dem Lernwortschatz bis zur laufenden Lektion. **Falsche Konstruktionen, unidiomatische Wendungen und sachliche Fehler erkennen sie nicht.**");
out();
out("Status je Satz steht in den Paketen im Feld `gegenlesen` (\"offen\"). Nach dem Gegenlesen dort auf \"ok\" setzen oder den Satz ändern und die Tests erneut laufen lassen.");
out();
out("Erzeugt mit `node iter-mercatoris/tools/satzliste.cjs`.");
out();

let nSaetze = 0, nEpisode = 0;
for (const p of pakete()) {
  if (!p.formen_im_satz.length && !p.episode) continue;
  out(`## Lektion ${p.lektion} – ${p.grammatik}`);
  out();
  if (p.formen_im_satz.length) {
    out("### Formen im Satz");
    out();
    out("| id | Satz (markierte Form fett) | Lemma | Bestimmung | Bezugswort | Funktion | Status |");
    out("|---|---|---|---|---|---|---|");
    for (const s of p.formen_im_satz) {
      const tok = tokens(s.satz);
      const satz = tok.map((t, i) => { if (i !== s.markiert) return t; const m = t.match(/^(.*?)([.,;:!?„“]*)$/); return `**${m[1]}**${m[2]}`; }).join(" ");
      const bez = s.bezugswort.length ? s.bezugswort.map((i) => tok[i].replace(/[.,;:!?„“]/g, "")).join(", ") : "– (in der Endung)";
      out(`| ${s.id} | *${satz}* | ${s.lemma} | ${M.beschreibe(s.bestimmung)} | ${bez} | ${s.funktion} | ${s.gegenlesen} |`);
      nSaetze += 1;
    }
    out();
    out("Erklärungen (Rückmeldung im Spiel):");
    out();
    for (const s of p.formen_im_satz) out(`- **${s.id}:** ${s.erklaerung}${s.formgleich ? ` *Formgleich:* ${s.formgleich}.` : ""}`);
    out();
  }
  const ep = p.episode;
  if (ep) {
    out(`### Episode „${ep.titel}“ – ${ep.ort_de} (${ep.zeit})`);
    out();
    out(`Kultursatz der Station: *${ep.kultur}*`);
    out();
    ep.abschnitte.forEach((a, i) => {
      out(`${i + 1}. *${a.text}*`);
      nEpisode += 1;
      if (a.entscheidung) {
        const e = a.entscheidung;
        out(`   - Frage: ${e.frage}`);
        e.optionen.forEach((o, j) => out(`   - ${e.richtig === null ? "Wahl" : j === e.richtig ? "richtig" : "falsch"}: ${o}`));
        out(`   - Begründung: ${e.begruendung}`);
      }
    });
    if (ep.rueckblick) {
      out();
      out("Rückblick im Irrealis (gezeigt wird je Station der Satz zur **nicht** gewählten Möglichkeit; eingefügt zwischen Abschnitt 1 und 2):");
      out();
      for (const k of ["s1", "s2", "s3"]) for (const r of ep.rueckblick[k]) {
        out(`- Station ${k.slice(1)}, über Möglichkeit ${r.zu_option + 1}: *${r.satz}* → ${r.folge} (Distraktoren: ${r.distraktoren.join("; ")})`);
        nEpisode += 1;
      }
    }
    out();
  }
}

// Grundwortschatz vor L27, der in Sätzen und Episoden vorkommt
const basis = new Map();
for (const p of pakete()) for (const t of texte(p)) for (const l of t.lemmata) {
  const e = lex.get(key(l));
  if (e && e.ab === 0) {
    if (!basis.has(e.lemma)) basis.set(e.lemma, new Set());
    basis.get(e.lemma).add(t.ort.split("-")[0]);
  }
}
out("## Als bekannt angenommener Wortschatz vor L27");
out();
out("Diese Wörter stehen in keiner der vorliegenden Wortlisten (L27–L37). Sie sind in `pakete/lexikon.json` als `ab: \"basis\"` eingetragen. **Bitte bestätigen, dass sie aus L1–L26 bekannt sind**, sonst den Satz umbauen.");
out();
out([...basis.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([l, orte]) => `${l} (${[...orte].join(", ")})`).join(" · "));
out();

out("## Namen");
out();
for (const e of require("../pakete/lexikon.json").namen) out(`- ${e.lemma} – ${e.de} (ab ${e.ab === "basis" ? "Grundwortschatz" : `L${e.ab}`})`);
out();

out("## Zeitleiste (Ansicht „Reise“)");
out();
out("- Lukull: 117–56 v. Chr.");
out("- Paulus in Ephesos: um 52–55 n. Chr. (nach Apg 19)");
out("- Kaiser Hadrian: 117–138 n. Chr. (Rahmen der Familie des Crassus in L34–36)");
out("- Augusta Treverorum: 3. Jh. n. Chr. (Rahmen der L37)");
out();

out("## Abweichungen von den Quellen");
out();
for (const p of pakete()) for (const w of p.wortschatz) if (w.hinweis) out(`- ${w.id} *${w.angabe}*: ${w.hinweis}`);
out("- Unterrichtsmodell 3.3, Beispiel *Num aliquid novi audivisti?*: widerspricht der Regel „nach si, nisi, num, ne ohne ali-“ (richtig *num quid novi*). Im Spiel ersetzt durch l35-s02 *Audivistine aliquid novi?* und l35-s03 *Si quid novi audivisti, narra!*.");
out();
out(`Umfang: ${nSaetze} Sätze „Formen im Satz“, ${nEpisode} Episodenabschnitte und Rückblicksätze, ${pakete().length} Pakete.`);

fs.writeFileSync(path.join(__dirname, "..", "SAETZE-GEGENLESEN.md"), zeilen.join("\n") + "\n", "utf8");
console.log(`SAETZE-GEGENLESEN.md: ${nSaetze} Sätze, ${nEpisode} Episodenabschnitte, ${basis.size} Grundwörter`);
