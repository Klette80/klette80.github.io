/*
 * Iter mercatoris — Antwortprüfung
 * Deutsche Bedeutungen: mehrere Bedeutungen eines Eintrags gelten jeweils als richtig;
 * Artikel, Großschreibung, Umlautschreibung und ein Tippfehler werden toleriert.
 * Lateinische Eingaben (Stammformen, Lernform): ohne Längenzeichen, aber ohne Tippfehlertoleranz.
 */
(function (root, factory) {
  const api = factory(root.IterMorph || (typeof require === "function" ? require("./morph.js") : null));
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.IterAnswer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (M) {
  "use strict";

  const ARTIKEL = /^(der|die|das|ein|eine|einer|eines|einen|einem|dem|den)\s+/;
  const VORSATZ = /^(sich|jemandem|jemanden|jdm|jdn|etw|jmdm|jmdn)\s+/;

  function grund(text) {
    return M.strip(String(text || ""))
      .toLowerCase()
      .replace(/ß/g, "ss")
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .replace(/[„“”"'’.,;:!?=…–—/()]/g, " ")
      .replace(/-/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ohneVorsatz(t) {
    let x = t, alt;
    do { alt = x; x = x.replace(ARTIKEL, "").replace(VORSATZ, ""); } while (x !== alt);
    return x;
  }

  /** optionale Klammern ohne Leerzeichen: (irgend)jemand → irgendjemand, jemand */
  function expandiere(teil) {
    const m = teil.match(/\(([^()\s]*)\)/);
    if (!m) return [teil];
    const mit = teil.replace(m[0], m[1]);
    const ohne = teil.replace(m[0], "");
    return [...expandiere(mit), ...expandiere(ohne)];
  }

  /** Alle als richtig geltenden Bedeutungen eines Eintrags, normalisiert. */
  function alternativen(de, akzeptiert) {
    const out = new Set();
    // 1. Anmerkungen in Klammern (mit Leerzeichen, Punkt, Fragezeichen, =) entfernen
    let text = String(de || "").replace(/\([^()]*[\s.?=][^()]*\)/g, " ");
    // 2. in Bedeutungen zerlegen
    for (let teil of text.split(/[;,]/)) {
      // 3. Gebrauchshinweise vor Doppelpunkt entfernen („m. Dat.: übertreffen“)
      if (teil.includes(":")) teil = teil.slice(teil.lastIndexOf(":") + 1);
      teil = teil.replace(/^\s*(Pl|Subst|Adj|Adv)\.\s*/i, "");
      for (const v of expandiere(teil.trim())) {
        const g = grund(v);
        if (!g) continue;
        out.add(g);
        out.add(ohneVorsatz(g));
      }
    }
    for (const a of akzeptiert || []) {
      const g = grund(a);
      out.add(g);
      out.add(ohneVorsatz(g));
    }
    out.delete("");
    return [...out];
  }

  function abstand(a, b) {
    // Damerau-Levenshtein (Vertauschung benachbarter Zeichen zählt 1)
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const k = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + k);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function toleranz(len) { return len >= 10 ? 2 : len >= 5 ? 1 : 0; }

  /**
   * Prüft eine deutsche Eingabe gegen die Bedeutungen.
   * Ergebnis: { korrekt, treffer, tippfehler }
   */
  function pruefeDeutsch(eingabe, de, akzeptiert) {
    const alts = alternativen(de, akzeptiert);
    const teile = String(eingabe || "").split(/[;,/]|\s+oder\s+/i).map((t) => ohneVorsatz(grund(t))).filter(Boolean);
    if (!teile.length) return { korrekt: false, treffer: null, tippfehler: false };
    for (const t of teile) {
      if (alts.includes(t)) return { korrekt: true, treffer: t, tippfehler: false };
    }
    for (const t of teile) {
      for (const a of alts) {
        if (abstand(t, a) <= toleranz(a.length)) return { korrekt: true, treffer: a, tippfehler: true };
      }
    }
    return { korrekt: false, treffer: null, tippfehler: false };
  }

  /** Lateinische Eingabe gegen eine oder mehrere Sollformen (ohne Längenzeichen, ohne Tippfehlertoleranz). */
  function pruefeLatein(eingabe, soll) {
    const e = M.norm(String(eingabe || "").split(/[,\s]+/).filter(Boolean)[0] || "");
    const liste = (Array.isArray(soll) ? soll : [soll]).flatMap((s) => String(s).split("/"));
    return { korrekt: !!e && liste.some((s) => M.norm(s) === e) };
  }

  return Object.freeze({ alternativen, pruefeDeutsch, pruefeLatein, grund, abstand });
});
