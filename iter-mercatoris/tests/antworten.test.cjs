// Antwortprüfung und Wiedervorlage: Verhalten an Beispielen aus den Paketen.
"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const A = require("../js/answer.js");
const L = require("../js/leitner.js");
const { pakete } = require("./lib-pakete.cjs");

const eintrag = (lemma) => pakete().flatMap((p) => p.wortschatz).find((w) => w.lemma === lemma);
const ok = (lemma, eingabe) => A.pruefeDeutsch(eingabe, eintrag(lemma).de, eintrag(lemma).akzeptiert).korrekt;

test("mehrere Bedeutungen gelten jeweils als richtig", () => {
  assert.ok(ok("res", "Sache"));
  assert.ok(ok("res", "Ding"));
  assert.ok(ok("res", "die Angelegenheit"));
  assert.ok(!ok("res", "Rest"));
  assert.ok(ok("praestare", "übertreffen"));
  assert.ok(ok("praestare", "leisten"));
  assert.ok(ok("consulere", "sorgen für"));
  assert.ok(ok("consulere", "beraten"));
});

test("optionale Klammern, Anmerkungen, Artikel und Umlaute", () => {
  assert.ok(ok("aliquis", "jemand"));
  assert.ok(ok("aliquis", "irgendjemand"));
  assert.ok(ok("aliquis", "irgendetwas"));
  assert.ok(ok("cogere", "versammeln"));
  assert.ok(ok("cogere", "sammeln"));
  assert.ok(ok("praesidium", "Wachposten"));
  assert.ok(ok("praesidium", "Schutztruppe"));
  assert.ok(ok("otium", "freie Zeit"));
  assert.ok(ok("sumptus", "Aufwand"));
  assert.ok(ok("magnitudo", "Groesse"));
  assert.ok(ok("magnitudo", "Größe"));
  assert.ok(ok("extra", "außerhalb"));
  assert.ok(ok("accidere", "ereignen"));
  assert.ok(ok("accidere", "sich ereignen"));
  assert.ok(ok("Asia", "Asien"));
  assert.ok(ok("magno pretio emere", "teuer kaufen"));
  assert.ok(ok("quo eo", "je ... desto"));
  assert.ok(ok("nimium", "allzu"));
  assert.ok(ok("nimium", "zu sehr"));
  assert.ok(ok("modo", "eben noch"));
  assert.ok(ok("modo", "nur"));
});

test("ein Tippfehler bei längeren Wörtern wird toleriert und gemeldet", () => {
  const w = eintrag("voluptas");
  const r = A.pruefeDeutsch("Vergnügn", w.de, w.akzeptiert);
  assert.ok(r.korrekt && r.tippfehler);
  assert.ok(!A.pruefeDeutsch("Lus", w.de, w.akzeptiert).korrekt); // kurze Wörter: keine Toleranz
});

test("mehrere Eingaben, getrennt durch Komma: eine richtige genügt", () => {
  assert.ok(ok("ferre", "tragen, bringen"));
  assert.ok(ok("ferre", "schleppen, ertragen"));
});

test("Latein: Längenzeichen egal, Tippfehler nicht", () => {
  assert.ok(A.pruefeLatein("tuli", "tulī").korrekt);
  assert.ok(A.pruefeLatein("Tulī", "tulī").korrekt);
  assert.ok(!A.pruefeLatein("tulit", "tulī").korrekt);
  assert.ok(A.pruefeLatein("iisti", ["isti", "iisti"]).korrekt);
});

test("Leitner: Fächer nach richtiger und falscher Antwort wie in der Tabelle", () => {
  const it = L.neuesItem();
  L.bewerte(it, true, 1, "2027-01-13T10:00:00Z");
  assert.equal(it.fach, 2);
  assert.ok(!L.istFaellig(it, 2));
  assert.ok(L.istFaellig(it, 3));
  L.bewerte(it, true, 3, "x"); assert.equal(it.fach, 3);
  assert.ok(!L.istFaellig(it, 6)); assert.ok(L.istFaellig(it, 7));
  L.bewerte(it, true, 7, "x"); assert.equal(it.fach, 4);
  assert.ok(!L.istFaellig(it, 14)); assert.ok(L.istFaellig(it, 15));
  L.bewerte(it, false, 15, "x"); assert.equal(it.fach, 2); // Fach 4 falsch → 2
  const b = L.neuesItem();
  const r = L.bewerte(b, false, 1, "x");
  assert.equal(b.fach, 1); assert.ok(r.nochmal);
  b.fach = 3; L.bewerte(b, false, 5, "x"); assert.equal(b.fach, 1);
  b.fach = 5; L.bewerte(b, true, 9, "x"); assert.equal(b.fach, 5);
  L.bewerte(b, false, 30, "x"); assert.equal(b.fach, 2);
});

test("Leitner: gesichert erst in Fach 5 mit mindestens acht Abrufen", () => {
  const it = { fach: 5, zuletzt: 1, abrufe: 7, richtig: 7, fehler: 0, log: [] };
  assert.ok(!L.gesichert(it));
  it.abrufe = 8;
  assert.ok(L.gesichert(it));
});

test("Leitner: Planung bevorzugt Fällige, begrenzt Neue und Stichprobe aus Fach 5", () => {
  const items = {};
  const ids = [];
  for (let i = 0; i < 100; i++) ids.push(`n${i}`);
  for (let i = 0; i < 10; i++) { ids.push(`f5-${i}`); items[`f5-${i}`] = { fach: 5, zuletzt: 0, abrufe: 9, richtig: 9, fehler: 0, log: [] }; }
  for (let i = 0; i < 8; i++) { ids.push(`f1-${i}`); items[`f1-${i}`] = { fach: 1, zuletzt: 19, abrufe: 1, richtig: 0, fehler: 1, log: [] }; }
  const plan = L.plane(ids, items, 20, { zufall: () => 0.5 });
  assert.equal(plan.filter((id) => id.startsWith("f1")).length, 8);
  assert.equal(plan.filter((id) => id.startsWith("f5")).length, 5);
  assert.equal(plan.filter((id) => id.startsWith("n")).length, 25);
  assert.equal(plan.length, 38);
});

test("Leitner: neue Items verhungern nicht hinter fälligen (Reserve)", () => {
  const items = {};
  const ids = [];
  for (let i = 0; i < 60; i++) { ids.push(`d${i}`); items[`d${i}`] = { fach: 1, zuletzt: 4, abrufe: 1, richtig: 0, fehler: 1, log: [] }; }
  for (let i = 0; i < 30; i++) ids.push(`n${i}`);
  const plan = L.plane(ids, items, 5, { zufall: () => 0.5 });
  assert.equal(plan.length, 40);
  assert.equal(plan.filter((id) => id.startsWith("n")).length, 20);
  const saetze = L.plane(["a", "b", "c", "d", "e", "f"], { a: { fach: 1, zuletzt: 1, abrufe: 1, richtig: 0, fehler: 1, log: [] }, b: { fach: 1, zuletzt: 1, abrufe: 1, richtig: 0, fehler: 1, log: [] }, c: { fach: 1, zuletzt: 1, abrufe: 1, richtig: 0, fehler: 1, log: [] } }, 2, { max: 4, maxNeu: 4, minNeu: 2, zufall: () => 0.5 });
  assert.equal(saetze.filter((x) => "def".includes(x)).length, 2);
});
