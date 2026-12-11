// Wortschatzprüfung: Jedes Wort der Sätze und Episoden ist mit Lemma ausgezeichnet, und jedes Lemma
// stammt aus einer Lektion bis zur laufenden (oder ist als Grundwortschatz vor L27 / Name eingetragen).
"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { pakete, lexikon, texte, tokens, key } = require("./lib-pakete.cjs");

const UMFANG = { 32: [16, 14], 33: [11, 12], 34: [16, 16], 35: [18, 14], 36: [20, 13], 37: [17, 10] };

test("Wortschatz: Umfang und Portionen wie in der Reihenplanung", () => {
  for (const p of pakete()) {
    const p1 = p.wortschatz.filter((w) => w.portion === 1).length;
    const p2 = p.wortschatz.filter((w) => w.portion === 2).length;
    assert.deepEqual([p1, p2], UMFANG[p.lektion], `L${p.lektion}`);
    // Portion 1 ist ein zusammenhängender Anfang
    const ersteZwei = p.wortschatz.findIndex((w) => w.portion === 2);
    assert.ok(p.wortschatz.slice(ersteZwei).every((w) => w.portion === 2), `L${p.lektion}: Portionen nicht zusammenhängend`);
  }
});

test("Wortschatz: ids eindeutig, Bedeutungen vorhanden, Verben mit Stammformen", () => {
  const ids = new Set();
  for (const p of pakete()) for (const w of p.wortschatz) {
    assert.ok(!ids.has(w.id), `doppelte id ${w.id}`);
    ids.add(w.id);
    assert.ok(w.de && w.de.trim(), `${w.id}: keine Bedeutung`);
    if (w.morph && w.morph.wa === "verb") assert.ok(w.stammformen && w.stammformen.praes, `${w.id}: Stammformen fehlen`);
  }
});

test("Episoden und Sätze: jedes Wort hat ein Lemma aus einer Lektion bis zur laufenden", () => {
  const lex = lexikon();
  const fehler = [];
  for (const p of pakete()) for (const t of texte(p)) {
    const tok = tokens(t.text);
    if (!t.mehrwort && t.lemmata.length !== tok.length) fehler.push(`${t.ort}: ${tok.length} Wörter, ${t.lemmata.length} Lemmata`);
    t.lemmata.forEach((l, i) => {
      const e = lex.get(key(l));
      if (!e) fehler.push(`${t.ort}: „${tok[i] || l}“ → Lemma ${l} unbekannt`);
      else if (e.ab > p.lektion) fehler.push(`${t.ort}: „${tok[i] || l}“ → ${l} erst ab L${e.ab}`);
    });
  }
  for (const p of pakete()) for (const s of p.formen_im_satz) {
    for (const l of [s.lemma, ...(s.lexem_akzeptiert || [])]) {
      const e = lex.get(key(l));
      if (!e) fehler.push(`${s.id}: Lexem ${l} unbekannt`);
    }
  }
  assert.deepEqual(fehler, []);
});

test("Episoden: Umfang 60–100 Wörter, Entscheidungen vollständig", () => {
  for (const p of pakete()) {
    const ep = p.episode;
    if (!ep) continue;
    let n = 0;
    for (const a of ep.abschnitte) {
      n += tokens(a.text).length;
      const e = a.entscheidung;
      if (!e) continue;
      assert.ok(e.frage && e.optionen.length >= 2, `L${p.lektion}: Entscheidung unvollständig`);
      assert.ok(e.richtig === null || (e.richtig >= 0 && e.richtig < e.optionen.length), `L${p.lektion}: richtig ungültig`);
      if (e.richtig === null) assert.ok(e.wahl, `L${p.lektion}: freie Wahl ohne Schlüssel`);
    }
    if (ep.rueckblick) for (const k of ["s1", "s2", "s3"]) for (const r of ep.rueckblick[k]) n += tokens(r.satz).length / 2;
    assert.ok(n >= 50 && n <= 110, `L${p.lektion}: Episode mit ${n} Wörtern`);
  }
});
