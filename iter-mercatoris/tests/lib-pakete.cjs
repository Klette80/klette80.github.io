// Lädt die Inhaltspakete und das Lexikon für die Prüfskripte.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const M = require("../js/morph.js");

const DIR = path.join(__dirname, "..", "pakete");
const LEKTIONEN = [32, 33, 34, 35, 36, 37];

function lade(name) {
  return JSON.parse(fs.readFileSync(path.join(DIR, name), "utf8"));
}

function pakete() {
  return LEKTIONEN.map((l) => lade(`l${l}.json`));
}

const key = (s) => M.strip(s).toLowerCase();

/** Lexikon: Schlüssel → { ab (0 = basis), de, morph, quelle } – jeweils der früheste Eintrag. */
function lexikon() {
  const map = new Map();
  const add = (lemma, ab, de, morph, quelle) => {
    const k = key(lemma);
    const ab0 = ab === "basis" ? 0 : ab;
    const alt = map.get(k);
    if (!alt || ab0 < alt.ab) {
      map.set(k, { lemma, ab: ab0, de: alt && alt.de && ab0 >= alt.ab ? alt.de : de, morph: morph || (alt && alt.morph), quelle });
    } else {
      if (!alt.morph && morph) alt.morph = morph;
      if (!alt.de && de) alt.de = de;
    }
  };
  const lex = lade("lexikon.json");
  for (const e of lex.eintraege) add(e.lemma, e.ab, e.de, e.morph, e.ab === "basis" ? "basis" : `L${e.ab}`);
  for (const e of lex.namen) add(e.lemma, e.ab, e.de, e.morph, "Name");
  for (const p of pakete()) {
    for (const w of p.wortschatz) {
      add(w.lemma, p.lektion, w.de, w.morph, `L${p.lektion}`);
      for (const l of w.lemmata || []) add(l, p.lektion, null, null, `L${p.lektion} (Wendung)`);
    }
  }
  return map;
}

/** Alle lateinischen Texte eines Pakets mit Lemmata: Sätze, Episodenabschnitte, Kultursatz, Rückblick. */
function texte(p) {
  const out = [];
  for (const s of p.formen_im_satz || []) out.push({ ort: s.id, text: s.satz, lemmata: s.lemmata });
  const ep = p.episode;
  if (ep) {
    ep.abschnitte.forEach((a, i) => out.push({ ort: `l${p.lektion}-episode-${i + 1}`, text: a.text, lemmata: a.lemmata }));
    if (ep.kultur) out.push({ ort: `l${p.lektion}-kultur`, text: ep.kultur, lemmata: ep.kultur_lemmata, mehrwort: true });
    if (ep.rueckblick) {
      for (const k of ["s1", "s2", "s3"]) for (const r of ep.rueckblick[k]) {
        out.push({ ort: `l${p.lektion}-rueckblick-${k}-${r.zu_option}`, text: r.satz, lemmata: r.lemmata });
      }
    }
  }
  return out;
}

function tokens(text) {
  return text.split(/\s+/).filter(Boolean);
}

module.exports = { pakete, lexikon, texte, tokens, key, LEKTIONEN, lade };
