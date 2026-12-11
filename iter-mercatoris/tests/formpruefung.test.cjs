// Formprüfung: jede generierte Form gegen die Referenztabelle, jede markierte Form gegen die Formmaschine.
// Aufruf: node --test tests/   (vor jeder Veröffentlichung)
"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const M = require("../js/morph.js");
const { erwartung } = require("./lib-referenz.cjs");
const { pakete, lexikon, tokens, key } = require("./lib-pakete.cjs");
const REF = require("./referenz-formen.json");

const name = (m) => m.inf || m.nom || m.m || m.tabelle;

for (const wa of ["nomen", "adjektiv", "pronomen", "verb"]) {
  test(`Referenztabelle ${wa}: jede generierte Form steht in der Tabelle und stimmt`, () => {
    const fehler = [];
    for (const e of REF[wa]) {
      const soll = erwartung(wa, e);
      const ist = M.paradigma(e.morph);
      for (const [k, v] of soll) {
        const g = ist[k];
        if (!g) fehler.push(`${name(e.morph)} ${k}: nicht gebildet, erwartet ${v.form}`);
        else if (g.form !== v.form) fehler.push(`${name(e.morph)} ${k}: ${g.form} statt ${v.form}`);
        else if (JSON.stringify(g.alternativen) !== JSON.stringify(v.alternativen)) {
          fehler.push(`${name(e.morph)} ${k}: Alternativen ${g.alternativen} statt ${v.alternativen}`);
        }
      }
      for (const k of Object.keys(ist)) if (!soll.has(k)) fehler.push(`${name(e.morph)} ${k}: ${ist[k].form} gebildet, aber nicht in der Referenz`);
    }
    assert.deepEqual(fehler, []);
  });
}

test("Referenztabelle: zusammengesetzte Passivformen", () => {
  for (const z of REF.zusammengesetzt) assert.equal(M.bilde(z.morph, z.bestimmung).form, z.form);
});

test("Altfehler bleiben behoben: mortium, isti/iisti", () => {
  const mors = REF.nomen.find((e) => e.morph.nom === "mors").morph;
  assert.equal(M.bilde(mors, { kasus: "Gen", numerus: "Pl" }).form, "mortium");
  const ire = REF.verb.find((e) => e.morph.inf === "īre").morph;
  const r = M.bilde(ire, { person: "2", numerus: "Sg", tempus: "Perf", modus: "Ind", genus_verbi: "Akt" });
  assert.equal(r.form, "isti");
  assert.deepEqual(r.alternativen, ["iisti"]);
});

// ---- Lexikondaten der Pakete

const AUSNAHMEN_I_STAMM = new Set(["pater", "mater", "frater", "iuvenis", "canis", "sedes", "senex", "hercules"]);

function silben(w) { return (M.strip(w).toLowerCase().match(/[aeiouy]+/g) || []).length; }

function erwarteMischklasse(m) {
  const nom = M.strip(m.nom).toLowerCase(), gen = M.strip(m.gen).toLowerCase();
  if (!gen.endsWith("is")) return false;
  const stamm = gen.slice(0, -2);
  if (AUSNAHMEN_I_STAMM.has(nom)) return false;
  const gleichsilbig = (nom.endsWith("is") || nom.endsWith("es")) && nom.slice(0, -2) === stamm;
  const zweiKons = /[^aeiouy]{2}$/.test(stamm) && silben(nom) === 1;
  return gleichsilbig || zweiKons;
}

test("Pakete: Lernform der Lexikondaten stimmt mit der Formmaschine überein", () => {
  const fehler = [];
  for (const p of pakete()) for (const w of p.wortschatz) {
    const m = w.morph;
    if (!m) continue;
    const id = `${w.id} ${w.lemma}`;
    try {
      if (m.wa === "nomen") {
        const num = m.nurPlural ? "Pl" : "Sg";
        const nom = M.bilde(m, { kasus: "Nom", numerus: num }).form;
        const gen = M.bilde(m, { kasus: "Gen", numerus: num }).form;
        if (key(nom) !== key(m.nom)) fehler.push(`${id}: Nom. ${nom} ≠ ${m.nom}`);
        if (key(gen) !== key(m.gen)) fehler.push(`${id}: Gen. ${gen} ≠ ${m.gen}`);
        const genPl = M.bilde(m, { kasus: "Gen", numerus: "Pl" }).form;
        if (/-ium/.test(w.angabe) && !genPl.endsWith("ium")) fehler.push(`${id}: Angabe nennt Gen. Pl. -ium, gebildet ${genPl}`);
        if (m.klasse === "3" && erwarteMischklasse(m)) fehler.push(`${id}: ${m.nom}, ${m.gen} sieht nach Mischklasse aus (Gen. Pl. -ium), eingetragen als 3`);
      } else if (m.wa === "adjektiv") {
        for (const g of ["m", "f", "n"]) {
          const f = M.bilde(m, { kasus: "Nom", numerus: "Sg", genus: g }).form;
          if (key(f) !== key(m[g])) fehler.push(`${id}: Nom. Sg. ${g} ${f} ≠ ${m[g]}`);
        }
      } else if (m.wa === "verb") {
        const b = { person: "1", numerus: "Sg", modus: "Ind", genus_verbi: "Akt" };
        const praes = M.bilde(m, { ...b, tempus: "Praes" }).form;
        if (key(praes) !== key(w.stammformen.praes)) fehler.push(`${id}: 1. Sg. ${praes} ≠ ${w.stammformen.praes}`);
        if (w.stammformen.perf) {
          const perf = M.bilde(m, { ...b, tempus: "Perf" }).form;
          if (key(perf) !== key(w.stammformen.perf)) fehler.push(`${id}: Perfekt ${perf} ≠ ${w.stammformen.perf}`);
        }
      }
      // ganzes Paradigma muss sich bilden lassen
      const par = M.paradigma(m);
      if (m.wa !== "pronomen" && Object.keys(par).length < 5) fehler.push(`${id}: Paradigma unvollständig`);
    } catch (e) {
      fehler.push(`${id}: ${e.message}`);
    }
  }
  assert.deepEqual(fehler, []);
});

test("Lexikon: Mischklasse bei allen Nomen der 3. Deklination plausibel", () => {
  const fehler = [];
  for (const [k, e] of lexikon()) {
    const m = e.morph;
    if (m && m.wa === "nomen" && m.klasse === "3" && erwarteMischklasse(m)) fehler.push(`${k}: ${m.nom}, ${m.gen}`);
  }
  assert.deepEqual(fehler, []);
});

// ---- Formen im Satz

test("Formen im Satz: jede markierte Form ist die von der Formmaschine gebildete Form", () => {
  const lex = lexikon();
  const fehler = [];
  for (const p of pakete()) for (const s of p.formen_im_satz) {
    const tok = tokens(s.satz);
    const eintrag = lex.get(key(s.lemma));
    if (!eintrag || !eintrag.morph) { fehler.push(`${s.id}: keine Lexikondaten für ${s.lemma}`); continue; }
    let r;
    try { r = M.bilde(eintrag.morph, s.bestimmung, s.variante); } catch (e) { fehler.push(`${s.id}: ${e.message}`); continue; }
    const markiert = M.norm(tok[s.markiert]);
    const zulaessig = [r.form, ...r.alternativen].map(M.norm);
    if (!zulaessig.includes(markiert)) fehler.push(`${s.id}: im Satz „${tok[s.markiert]}“, gebildet „${r.form}“ (${M.beschreibe(s.bestimmung)})`);
  }
  assert.deepEqual(fehler, []);
});

test("Formen im Satz: Aufbau jedes Eintrags", () => {
  const lex = lexikon();
  const fehler = [];
  const ids = new Set();
  for (const p of pakete()) for (const s of p.formen_im_satz) {
    const tok = tokens(s.satz);
    if (ids.has(s.id)) fehler.push(`${s.id}: doppelte id`);
    ids.add(s.id);
    if (s.lemmata.length !== tok.length) fehler.push(`${s.id}: ${tok.length} Wörter, ${s.lemmata.length} Lemmata`);
    if (!(s.markiert >= 0 && s.markiert < tok.length)) fehler.push(`${s.id}: markiert außerhalb`);
    if (key(s.lemmata[s.markiert]) !== key(s.lemma)) fehler.push(`${s.id}: Lemma der markierten Form ${s.lemmata[s.markiert]} ≠ ${s.lemma}`);
    if (!Array.isArray(s.bezugswort)) fehler.push(`${s.id}: bezugswort muss eine Liste sein`);
    for (const b of s.bezugswort || []) if (!(b >= 0 && b < tok.length) || b === s.markiert) fehler.push(`${s.id}: bezugswort ${b} ungültig`);
    if (s.distraktoren.includes(s.funktion)) fehler.push(`${s.id}: Funktion steht unter den Distraktoren`);
    if (new Set(s.distraktoren).size !== s.distraktoren.length) fehler.push(`${s.id}: doppelte Distraktoren`);
    if (s.distraktoren.length < 2) fehler.push(`${s.id}: zu wenige Distraktoren`);
    if (!/^L\d\d G$/.test(s.eingefuehrt)) fehler.push(`${s.id}: eingefuehrt ${s.eingefuehrt}`);
    // Die Oberfläche fragt je Wortart diese Merkmale ab; jedes muss in der Bestimmung stehen und gültig sein.
    const m = (lex.get(key(s.lemma)) || {}).morph;
    if (m) {
      const personal = m.wa === "pronomen" && ["ego", "tu", "nos", "vos"].includes(m.tabelle);
      const pflicht = m.wa === "verb" ? GRUPPEN.verb : personal ? GRUPPEN.personal : GRUPPEN[m.wa];
      for (const [k, werte] of Object.entries(pflicht)) {
        const v = s.bestimmung[k] || (k === "grad" ? "Pos" : undefined);
        if (!werte.includes(v)) fehler.push(`${s.id}: Merkmal ${k} = ${v}`);
      }
      for (const k of Object.keys(s.bestimmung)) if (!(k in pflicht)) fehler.push(`${s.id}: Merkmal ${k} wird nicht abgefragt`);
    }
  }
  assert.deepEqual(fehler, []);
});

const K = ["Nom", "Gen", "Dat", "Akk", "Abl"], N = ["Sg", "Pl"], G = ["m", "f", "n"];
const GRUPPEN = {
  nomen: { kasus: K, numerus: N, genus: G },
  adjektiv: { kasus: K, numerus: N, genus: G, grad: ["Pos", "Komp", "Sup"] },
  pronomen: { kasus: K, numerus: N, genus: G },
  personal: { kasus: K, numerus: N },
  verb: { person: ["1", "2", "3"], numerus: N, tempus: ["Praes", "Impf", "Fut1", "Perf", "Plqpf", "Fut2"], modus: ["Ind", "Konj"], genus_verbi: ["Akt", "Pass"] },
};
