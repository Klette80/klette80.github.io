// Hilfsfunktionen der Formprüfung: Referenztabelle in Schlüssel → Formen auflösen.
"use strict";
const KASUS = ["Nom", "Gen", "Dat", "Akk", "Abl"];
const PERSONEN = ["1Sg", "2Sg", "3Sg", "1Pl", "2Pl", "3Pl"];

function zehn(text) {
  const w = text.trim().split(/\s+/);
  if (w.length !== 10) throw new Error(`Zeile mit ${w.length} statt 10 Formen: ${text}`);
  const out = [];
  w.forEach((f, i) => out.push([KASUS[i % 5], i < 5 ? "Sg" : "Pl", f]));
  return out;
}
function sechs(text) {
  const w = text.trim().split(/\s+/);
  if (w.length !== 6) throw new Error(`Zeile mit ${w.length} statt 6 Formen: ${text}`);
  return w.map((f, i) => [PERSONEN[i], f]);
}
function zelle(f) {
  if (f === "-") return null;
  const alle = f.split("/");
  return { form: alle[0], alternativen: alle.slice(1) };
}

/** Referenzeintrag → Map Schlüssel (wie paradigma()) → {form, alternativen} */
function erwartung(wa, eintrag) {
  const map = new Map();
  if (wa === "nomen") {
    for (const [k, n, f] of zehn(eintrag.formen)) { const z = zelle(f); if (z) map.set(`${k}.${n}`, z); }
  } else if (wa === "adjektiv") {
    for (const [key, zeile] of Object.entries(eintrag.formen)) {
      const [gr, g] = key.split(".");
      for (const [k, n, f] of zehn(zeile)) { const z = zelle(f); if (z) map.set(`${gr}.${k}.${n}.${g}`, z); }
    }
  } else if (wa === "pronomen") {
    for (const [g, zeile] of Object.entries(eintrag.formen)) {
      for (const [k, n, f] of zehn(zeile)) { const z = zelle(f); if (z) map.set(`${k}.${n}.${g}`, z); }
    }
  } else if (wa === "verb") {
    for (const [key, zeile] of Object.entries(eintrag.formen)) {
      for (const [p, f] of sechs(zeile)) { const z = zelle(f); if (z) map.set(`${key}.${p}`, z); }
    }
  }
  return map;
}

module.exports = { erwartung, KASUS, PERSONEN };
