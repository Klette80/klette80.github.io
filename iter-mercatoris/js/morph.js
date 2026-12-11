/*
 * Iter mercatoris — Formmaschine
 *
 * Bildet lateinische Formen aus den Lexikondaten der Inhaltspakete und zerlegt
 * sie für die Rückmeldung in Stamm, Bindevokal, Kennzeichen und Endung.
 *
 * Herkunft: Die Deklinationslogik folgt formsFor() aus
 * orpheus_kasus_unterwelt/nouns.js, die Konjugationslogik der ConjEngine aus
 * imperium-verborum/index.html. Neu sind die Zerlegung, Adjektive mit
 * Steigerung, Pronomen als Ausnahmeliste und die Komposita von esse, ferre, ire.
 *
 * Formen werden ohne Längenzeichen erzeugt (wie in der ConjEngine); Vergleiche
 * laufen über strip(). Jede Form wird vor der Veröffentlichung von
 * tests/formpruefung.test.cjs gegen tests/referenz-formen.json geprüft.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.IterMorph = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const KASUS = ["Nom", "Gen", "Dat", "Akk", "Abl"];
  const NUMERI = ["Sg", "Pl"];
  const TEMPORA = ["Praes", "Impf", "Fut1", "Perf", "Plqpf", "Fut2"];

  /** Längenzeichen und andere Diakritika entfernen; Groß- und Kleinschreibung bleibt. */
  function strip(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  /** Vergleichsform: ohne Längenzeichen, klein, ohne Satzzeichen am Rand. */
  function norm(text) {
    return strip(text).toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, "");
  }

  function teile(...paare) {
    // paare: [art, text], leere Teile entfallen
    return paare.filter((p) => p && p[1] !== undefined && p[1] !== null && p[1] !== "").map(([t, s]) => ({ t, s }));
  }

  function ergebnis(parts, extra) {
    const form = parts.map((p) => p.s).join("");
    return Object.assign({ form, teile: parts, alternativen: [] }, extra || {});
  }

  function cut(word, endings) {
    const w = strip(word);
    const e = endings.find((x) => w.endsWith(x));
    if (e === undefined) throw new Error(`„${word}“ endet nicht auf ${endings.join("/")}.`);
    return w.slice(0, w.length - e.length);
  }

  // ---------------------------------------------------------------- Nomen

  const NOMEN_ENDUNGEN = {
    a: { Sg: ["a", "ae", "ae", "am", "a"], Pl: ["ae", "arum", "is", "as", "is"] },
    o: { Sg: ["us", "i", "o", "um", "o"], Pl: ["i", "orum", "is", "os", "is"] },
    on: { Sg: ["um", "i", "o", "um", "o"], Pl: ["a", "orum", "is", "a", "is"] },
    "3": { Sg: [null, "is", "i", "em", "e"], Pl: ["es", "um", "ibus", "es", "ibus"] },
    "3n": { Sg: [null, "is", "i", null, "e"], Pl: ["a", "um", "ibus", "a", "ibus"] },
    "4": { Sg: ["us", "us", "ui", "um", "u"], Pl: ["us", "uum", "ibus", "us", "ibus"] },
    "4n": { Sg: ["u", "us", "u", "u", "u"], Pl: ["ua", "uum", "ibus", "ua", "ibus"] },
    "5": { Sg: ["es", "ei", "ei", "em", "e"], Pl: ["es", "erum", "ebus", "es", "ebus"] }
  };

  const NOMEN_SONDER = {
    domus: {
      Sg: ["domus", "domus", "domui", "domum", "domo"],
      Pl: ["domus", "domuum", "domibus", "domos", "domibus"]
    },
    vis: {
      Sg: ["vis", null, null, "vim", "vi"],
      Pl: ["vires", "virium", "viribus", "vires", "viribus"]
    }
  };

  function nomenStamm(m) {
    const k = m.klasse;
    if (k === "a") return cut(m.gen, ["ae", "arum"]);
    if (k === "o" || k === "o-pl") return cut(m.gen, ["orum", "i"]);
    if (k === "4") return cut(m.gen, ["us"]);
    if (k === "5") return cut(m.gen, ["ei"]);
    if (k === "3" || k === "3-misch" || k === "3-i") return cut(m.gen, ["is", "um", "ium"]);
    throw new Error(`Unbekannte Deklinationsklasse ${k}.`);
  }

  function bildeNomen(m, b) {
    const ki = KASUS.indexOf(b.kasus);
    if (ki < 0) throw new Error(`Kasus ${b.kasus} unbekannt.`);
    const num = b.numerus;
    if (m.nurPlural && num === "Sg") throw new Error(`${m.nom} hat keinen Singular.`);
    if (NOMEN_SONDER[m.klasse]) {
      const f = NOMEN_SONDER[m.klasse][num][ki];
      if (!f) throw new Error("Form nicht belegt.");
      const st = m.klasse === "domus" ? "dom" : "v";
      return ergebnis(teile(["stamm", st], ["endung", f.slice(st.length)]));
    }
    const stamm = nomenStamm(m);
    const neutr = m.genus === "n";
    let tab;
    if (m.klasse === "a") tab = NOMEN_ENDUNGEN.a;
    else if (m.klasse === "o" || m.klasse === "o-pl") tab = neutr ? NOMEN_ENDUNGEN.on : NOMEN_ENDUNGEN.o;
    else if (m.klasse === "4") tab = neutr ? NOMEN_ENDUNGEN["4n"] : NOMEN_ENDUNGEN["4"];
    else if (m.klasse === "5") tab = NOMEN_ENDUNGEN["5"];
    else tab = neutr ? NOMEN_ENDUNGEN["3n"] : NOMEN_ENDUNGEN["3"];

    let end = tab[num][ki];
    const nomSg = strip(m.nom);
    // Nominativ Singular (und beim Neutrum Akkusativ Singular) = Lernform
    if (num === "Sg" && (ki === 0 || (neutr && ki === 3))) {
      if (m.klasse === "3" || m.klasse === "3-misch" || m.klasse === "3-i" ||
          (m.klasse === "o" && !nomSg.endsWith("us") && !nomSg.endsWith("um"))) {
        return ergebnis(teile(["lernform", nomSg]), { lernform: true });
      }
    }
    // i-Stämme und Mischklasse
    if (m.klasse === "3-misch" || m.klasse === "3-i") {
      if (num === "Pl" && ki === 1) end = "ium";
    }
    if (m.klasse === "3-i") {
      if (num === "Sg" && ki === 4) end = "i";
      if (neutr && num === "Pl" && (ki === 0 || ki === 3)) end = "ia";
    }
    return ergebnis(teile(["stamm", stamm], ["endung", end]));
  }

  // ---------------------------------------------------------------- Adjektive

  function adjStamm(m) {
    if (m.klasse === "ao") return cut(m.f, ["a"]);
    // dritte Deklination: Stamm aus dem Genitiv
    return cut(m.gen, ["is"]);
  }

  const AO = { m: "o", f: "a", n: "on" };

  function endungAO(genus, numerus, ki) {
    const tab = NOMEN_ENDUNGEN[AO[genus]];
    return tab[numerus][ki];
  }

  function endung3(genus, numerus, ki, iStamm) {
    const neutr = genus === "n";
    if (numerus === "Sg") {
      return [null, "is", "i", neutr ? null : "em", iStamm ? "i" : "e"][ki];
    }
    if (neutr) return [iStamm ? "ia" : "a", iStamm ? "ium" : "um", "ibus", iStamm ? "ia" : "a", "ibus"][ki];
    return ["es", iStamm ? "ium" : "um", "ibus", "es", "ibus"][ki];
  }

  function bildeAdjektiv(m, b) {
    const ki = KASUS.indexOf(b.kasus);
    if (ki < 0) throw new Error(`Kasus ${b.kasus} unbekannt.`);
    const g = b.genus, num = b.numerus, grad = b.grad || "Pos";
    if (!["m", "f", "n"].includes(g)) throw new Error("Genus fehlt.");

    if (grad === "Pos") {
      if (m.nurPlural && num === "Sg") throw new Error("nur Plural");
      if (m.klasse === "ao") {
        const st = adjStamm(m);
        if (num === "Sg" && ki === 0 && g === "m") {
          const nom = strip(m.m);
          if (!nom.endsWith("us")) return ergebnis(teile(["lernform", nom]), { lernform: true });
        }
        if (g === "n" && num === "Sg" && ki === 3) return ergebnis(teile(["stamm", st], ["endung", "um"]));
        return ergebnis(teile(["stamm", st], ["endung", endungAO(g, num, ki)]));
      }
      const st = adjStamm(m);
      const iStamm = m.iStamm !== false;
      if (m.ohneNeutrumPlural && g === "n" && num === "Pl") throw new Error("Neutrum Plural nicht belegt.");
      if (num === "Sg" && (ki === 0 || (g === "n" && ki === 3))) {
        const nom = strip(g === "f" ? (m.f || m.m) : g === "n" ? (m.n || m.m) : m.m);
        return ergebnis(teile(["lernform", nom]), { lernform: true });
      }
      return ergebnis(teile(["stamm", st], ["endung", endung3(g, num, ki, iStamm)]));
    }

    if (m.steigerbar === false) throw new Error("nicht gesteigert");
    if (grad === "Komp") {
      let stamm, kz;
      if (m.komp) {
        stamm = strip(m.komp); // z. B. melior; Zerlegung ohne eigenes Kennzeichen
        kz = "";
      } else {
        stamm = adjStamm(m);
        kz = "ior";
      }
      if (m.kompNurPlural && num === "Sg") throw new Error("nur Plural");
      const voll = stamm + kz; // melior / carior
      if (num === "Sg" && (ki === 0 || (g === "n" && ki === 3))) {
        if (g === "n") {
          const n = m.kompN ? strip(m.kompN) : voll.replace(/or$/, "us");
          if (kz) return ergebnis(teile(["stamm", stamm], ["kennzeichen", "ius"]));
          return ergebnis(teile(["lernform", n]), { lernform: true });
        }
        if (kz) return ergebnis(teile(["stamm", stamm], ["kennzeichen", kz]));
        return ergebnis(teile(["lernform", voll]), { lernform: true });
      }
      // Komparative: konsonantische Deklination; plures: Gen. Pl. plurium
      let end = endung3(g, num, ki, false);
      if (m.kompIStammGenPl && num === "Pl" && ki === 1) end = "ium";
      if (kz) return ergebnis(teile(["stamm", stamm], ["kennzeichen", kz], ["endung", end]));
      return ergebnis(teile(["stamm", voll], ["endung", end]));
    }

    if (grad === "Sup") {
      let stamm, kz;
      if (m.sup) {
        stamm = cut(m.sup, ["us", "i"]);
        kz = "";
      } else {
        const nomM = strip(m.m);
        if (nomM.endsWith("er")) {
          stamm = nomM; kz = "rim";
        } else {
          stamm = adjStamm(m); kz = "issim";
        }
      }
      if (m.supNurPlural && num === "Sg") throw new Error("nur Plural");
      let end = endungAO(g, num, ki);
      if (g === "n" && num === "Sg" && ki === 3) end = "um";
      return ergebnis(teile(["stamm", stamm], ["kennzeichen", kz], ["endung", end]));
    }
    throw new Error(`Steigerungsstufe ${grad} unbekannt.`);
  }

  // ---------------------------------------------------------------- Pronomen (Ausnahmeliste)

  // Reihenfolge je Numerus: Nom, Gen, Dat, Akk, Abl; je Genus m, f, n
  const PRONOMEN = {
    ego: { Sg: ["ego", "mei", "mihi", "me", "me"], Pl: null },
    tu: { Sg: ["tu", "tui", "tibi", "te", "te"], Pl: null },
    nos: { Sg: null, Pl: ["nos", ["nostrum", "nostri"], "nobis", "nos", "nobis"] },
    vos: { Sg: null, Pl: ["vos", ["vestrum", "vestri"], "vobis", "vos", "vobis"] },
    aliquis: {
      m: { Sg: ["aliquis", "alicuius", "alicui", "aliquem", "aliquo"], Pl: ["aliqui", "aliquorum", "aliquibus", "aliquos", "aliquibus"] },
      f: { Sg: ["aliqua", "alicuius", "alicui", "aliquam", "aliqua"], Pl: ["aliquae", "aliquarum", "aliquibus", "aliquas", "aliquibus"] },
      n: { Sg: ["aliquid", "alicuius", "alicui", "aliquid", "aliquo"], Pl: ["aliqua", "aliquorum", "aliquibus", "aliqua", "aliquibus"] }
    },
    quidam: {
      m: { Sg: ["quidam", "cuiusdam", "cuidam", "quendam", "quodam"], Pl: ["quidam", "quorundam", "quibusdam", "quosdam", "quibusdam"] },
      f: { Sg: ["quaedam", "cuiusdam", "cuidam", "quandam", "quadam"], Pl: ["quaedam", "quarundam", "quibusdam", "quasdam", "quibusdam"] },
      n: { Sg: [["quoddam", "quiddam"], "cuiusdam", "cuidam", ["quoddam", "quiddam"], "quodam"], Pl: ["quaedam", "quorundam", "quibusdam", "quaedam", "quibusdam"] }
    },
    is: {
      m: { Sg: ["is", "eius", "ei", "eum", "eo"], Pl: [["ei", "ii"], "eorum", ["eis", "iis"], "eos", ["eis", "iis"]] },
      f: { Sg: ["ea", "eius", "ei", "eam", "ea"], Pl: ["eae", "earum", ["eis", "iis"], "eas", ["eis", "iis"]] },
      n: { Sg: ["id", "eius", "ei", "id", "eo"], Pl: ["ea", "eorum", ["eis", "iis"], "ea", ["eis", "iis"]] }
    },
    hic: {
      m: { Sg: ["hic", "huius", "huic", "hunc", "hoc"], Pl: ["hi", "horum", "his", "hos", "his"] },
      f: { Sg: ["haec", "huius", "huic", "hanc", "hac"], Pl: ["hae", "harum", "his", "has", "his"] },
      n: { Sg: ["hoc", "huius", "huic", "hoc", "hoc"], Pl: ["haec", "horum", "his", "haec", "his"] }
    }
  };

  function bildePronomen(m, b, variante) {
    const tab = PRONOMEN[m.tabelle];
    if (!tab) throw new Error(`Pronomen ${m.tabelle} nicht in der Ausnahmeliste.`);
    const ki = KASUS.indexOf(b.kasus);
    let zeile = tab.Sg !== undefined || tab.Pl !== undefined ? tab[b.numerus] : (tab[b.genus] || {})[b.numerus];
    if (!zeile) throw new Error("Pronomenform nicht vorhanden.");
    let f = zeile[ki];
    let alle = Array.isArray(f) ? f.slice() : [f];
    if (variante === "ohne ali") {
      // nach si, nisi, num, ne fällt ali- weg; Nom. Sg. f und Nom./Akk. Pl. n: qua neben quae
      alle = alle.map((x) => x.replace(/^ali/, ""));
      if (m.tabelle === "aliquis" && b.numerus === "Sg" && ki === 0 && b.genus === "f") alle = ["qua", "quae"];
    }
    const form = alle[0];
    return { form, teile: teile(["form", form]), alternativen: alle.slice(1), lernform: false, pronomen: true };
  }

  // ---------------------------------------------------------------- Verben

  const PI = { "1Sg": 0, "2Sg": 1, "3Sg": 2, "1Pl": 3, "2Pl": 4, "3Pl": 5 };
  const END_AKT = ["m", "s", "t", "mus", "tis", "nt"];
  const END_PASS = ["r", "ris", "tur", "mur", "mini", "ntur"];
  const END_PERF = ["i", "isti", "it", "imus", "istis", "erunt"];

  function personIndex(b) {
    const key = `${b.person}${b.numerus}`;
    const i = PI[key];
    if (i === undefined) throw new Error(`Person ${key} unbekannt.`);
    return i;
  }

  /** Präsensstamm, Infinitiv-Stamm und Klasse aus den Lexikondaten. */
  function verbStaemme(m) {
    const inf = strip(m.inf);
    const k = m.klasse;
    if (k === "a") return { praes: cut(inf, ["are"]) + "a", kurz: cut(inf, ["are"]) };
    if (k === "e") return { praes: cut(inf, ["ere"]) + "e", kurz: cut(inf, ["ere"]) };
    if (k === "i") return { praes: cut(inf, ["ire"]) + "i", kurz: cut(inf, ["ire"]) };
    if (k === "kons") return { praes: cut(inf, ["ere"]), kurz: cut(inf, ["ere"]) };
    if (k === "konsI") return { praes: cut(inf, ["ere"]) + "i", kurz: cut(inf, ["ere"]) };
    return null;
  }

  function perfektStamm(m) {
    if (!m.perf) throw new Error(`${m.inf}: kein Perfektstamm angegeben.`);
    return cut(m.perf, ["i"]);
  }

  // Präsenssystem der regelmäßigen Konjugationen
  function praesensRegulaer(m, b, i) {
    const k = m.klasse;
    const { praes: st, kurz } = verbStaemme(m);
    const akt = b.genus_verbi !== "Pass";
    const endA = END_AKT[i], endP = END_PASS[i];

    if (b.modus === "Ind" && b.tempus === "Praes") {
      if (akt) {
        if (i === 0) {
          if (k === "a") return teile(["stamm", kurz], ["endung", "o"]);
          return teile(["stamm", st], ["endung", "o"]);
        }
        if (k === "kons") {
          if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "nt"]);
          return teile(["stamm", st], ["bindevokal", "i"], ["endung", endA]);
        }
        if (k === "i" || k === "konsI") {
          if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "nt"]);
          return teile(["stamm", st], ["endung", endA]);
        }
        return teile(["stamm", st], ["endung", endA]);
      }
      // Passiv
      if (i === 0) {
        if (k === "a") return teile(["stamm", kurz], ["endung", "or"]);
        return teile(["stamm", st], ["endung", "or"]);
      }
      if (k === "kons") {
        if (i === 1) return teile(["stamm", st], ["bindevokal", "e"], ["endung", "ris"]);
        if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "ntur"]);
        return teile(["stamm", st], ["bindevokal", "i"], ["endung", endP]);
      }
      if (k === "konsI") {
        if (i === 1) return teile(["stamm", kurz], ["bindevokal", "e"], ["endung", "ris"]);
        if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "ntur"]);
        return teile(["stamm", st], ["endung", endP]);
      }
      if (k === "i" && i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "ntur"]);
      return teile(["stamm", st], ["endung", endP]);
    }

    if (b.modus === "Ind" && b.tempus === "Impf") {
      const bv = k === "kons" || k === "i" || k === "konsI" ? "e" : "";
      return teile(["stamm", st], ["bindevokal", bv], ["kennzeichen", "ba"], ["endung", akt ? endA : endP]);
    }

    if (b.modus === "Ind" && b.tempus === "Fut1") {
      if (k === "a" || k === "e") {
        if (akt) {
          if (i === 0) return teile(["stamm", st], ["kennzeichen", "b"], ["endung", "o"]);
          if (i === 5) return teile(["stamm", st], ["kennzeichen", "b"], ["bindevokal", "u"], ["endung", "nt"]);
          return teile(["stamm", st], ["kennzeichen", "b"], ["bindevokal", "i"], ["endung", endA]);
        }
        if (i === 0) return teile(["stamm", st], ["kennzeichen", "b"], ["endung", "or"]);
        if (i === 1) return teile(["stamm", st], ["kennzeichen", "b"], ["bindevokal", "e"], ["endung", "ris"]);
        if (i === 5) return teile(["stamm", st], ["kennzeichen", "b"], ["bindevokal", "u"], ["endung", "ntur"]);
        return teile(["stamm", st], ["kennzeichen", "b"], ["bindevokal", "i"], ["endung", endP]);
      }
      const kz = i === 0 ? "a" : "e";
      return teile(["stamm", st], ["kennzeichen", kz], ["endung", akt ? endA : endP]);
    }

    if (b.modus === "Konj" && b.tempus === "Praes") {
      if (k === "a") return teile(["stamm", kurz], ["kennzeichen", "e"], ["endung", akt ? endA : endP]);
      return teile(["stamm", st], ["kennzeichen", "a"], ["endung", akt ? endA : endP]);
    }

    if (b.modus === "Konj" && b.tempus === "Impf") {
      if (k === "kons" || k === "konsI") {
        return teile(["stamm", kurz], ["bindevokal", "e"], ["kennzeichen", "re"], ["endung", akt ? endA : endP]);
      }
      return teile(["stamm", st], ["kennzeichen", "re"], ["endung", akt ? endA : endP]);
    }
    throw new Error("Diese Kombination ist im Präsenssystem nicht vorgesehen.");
  }

  // Präsenssystem der unregelmäßigen Verben (Ausnahmeliste), jeweils mit Präfix
  const ESSE = {
    "Ind.Praes": [["s", "", "um"], ["e", "", "s"], ["es", "", "t"], ["s", "", "umus"], ["es", "", "tis"], ["s", "", "unt"]],
    "Ind.Impf": "er|a",
    "Ind.Fut1": [["er", "", "o"], ["er", "i", "s"], ["er", "i", "t"], ["er", "i", "mus"], ["er", "i", "tis"], ["er", "u", "nt"]],
    "Konj.Praes": "s|i",
    "Konj.Impf": "es|se"
  };

  function praesensEsse(m, b, i) {
    const pre = strip(m.praefix || "");
    const key = `${b.modus}.${b.tempus}`;
    if (b.genus_verbi === "Pass") throw new Error("esse hat kein Passiv.");
    const posse = m.klasse === "posse";
    let row = ESSE[key];
    if (!row) throw new Error("Form nicht vorgesehen.");
    if (Array.isArray(row)) {
      const [st, bv, end] = row[i];
      let stamm = pre + st;
      if (posse) stamm = (st.startsWith("s") ? "pos" : "pot") + st;
      // „es“ (2. Sg.) als Stamm e + Endung s darstellen; Präfix vor Vokal unverändert
      return teile(["stamm", stamm], ["bindevokal", bv], ["endung", end]);
    }
    const [st, kz] = row.split("|");
    let stamm = pre + st;
    if (posse) stamm = (st.startsWith("s") ? "pos" : "pot") + st;
    if (posse && key === "Konj.Impf") stamm = "pos"; // pos-se-m
    return teile(["stamm", stamm], ["kennzeichen", kz], ["endung", END_AKT[i]]);
  }

  function praesensFerre(m, b, i) {
    const pre = strip(m.praefix || "");
    const st = pre + "fer";
    const akt = b.genus_verbi !== "Pass";
    const endA = END_AKT[i], endP = END_PASS[i];
    if (b.modus === "Ind" && b.tempus === "Praes") {
      if (akt) {
        if (i === 0) return teile(["stamm", st], ["endung", "o"]);
        if (i === 3) return teile(["stamm", st], ["bindevokal", "i"], ["endung", "mus"]);
        if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "nt"]);
        return teile(["stamm", st], ["endung", endA]); // fers, fert, fertis
      }
      if (i === 0) return teile(["stamm", st], ["endung", "or"]);
      if (i === 3 || i === 4) return teile(["stamm", st], ["bindevokal", "i"], ["endung", endP]);
      if (i === 5) return teile(["stamm", st], ["bindevokal", "u"], ["endung", "ntur"]);
      return teile(["stamm", st], ["endung", endP]); // ferris, fertur
    }
    if (b.modus === "Ind" && b.tempus === "Impf") {
      return teile(["stamm", st], ["bindevokal", "e"], ["kennzeichen", "ba"], ["endung", akt ? endA : endP]);
    }
    if (b.modus === "Ind" && b.tempus === "Fut1") {
      return teile(["stamm", st], ["kennzeichen", i === 0 ? "a" : "e"], ["endung", akt ? endA : endP]);
    }
    if (b.modus === "Konj" && b.tempus === "Praes") {
      return teile(["stamm", st], ["kennzeichen", "a"], ["endung", akt ? endA : endP]);
    }
    if (b.modus === "Konj" && b.tempus === "Impf") {
      return teile(["stamm", st], ["kennzeichen", "re"], ["endung", akt ? endA : endP]);
    }
    throw new Error("Form nicht vorgesehen.");
  }

  function praesensIre(m, b, i) {
    const pre = strip(m.praefix || "");
    if (b.genus_verbi === "Pass") throw new Error("ire: Passiv nicht vorgesehen.");
    if (b.modus === "Ind" && b.tempus === "Praes") {
      const f = [["e", "o"], ["i", "s"], ["i", "t"], ["i", "mus"], ["i", "tis"], ["e", "unt"]][i];
      return teile(["stamm", pre + f[0]], ["endung", f[1]]);
    }
    if (b.modus === "Ind" && b.tempus === "Impf") return teile(["stamm", pre + "i"], ["kennzeichen", "ba"], ["endung", END_AKT[i]]);
    if (b.modus === "Ind" && b.tempus === "Fut1") {
      if (i === 0) return teile(["stamm", pre + "i"], ["kennzeichen", "b"], ["endung", "o"]);
      if (i === 5) return teile(["stamm", pre + "i"], ["kennzeichen", "b"], ["bindevokal", "u"], ["endung", "nt"]);
      return teile(["stamm", pre + "i"], ["kennzeichen", "b"], ["bindevokal", "i"], ["endung", END_AKT[i]]);
    }
    if (b.modus === "Konj" && b.tempus === "Praes") return teile(["stamm", pre + "e"], ["kennzeichen", "a"], ["endung", END_AKT[i]]);
    if (b.modus === "Konj" && b.tempus === "Impf") return teile(["stamm", pre + "i"], ["kennzeichen", "re"], ["endung", END_AKT[i]]);
    throw new Error("Form nicht vorgesehen.");
  }

  // Perfektsystem (Aktiv) für alle Verben aus dem Perfektstamm
  function perfektsystem(m, b, i) {
    const st = perfektStamm(m);
    const ire = m.klasse === "ire";
    let parts;
    const alt = [];
    if (b.modus === "Ind" && b.tempus === "Perf") {
      parts = teile(["stamm", st], ["endung", END_PERF[i]]);
      // ire und Komposita: 2. Sg./Pl. zusammengezogen (isti, istis), daneben iisti, iistis
      if (ire && (i === 1 || i === 4)) {
        const lang = st + END_PERF[i];
        parts = teile(["stamm", st.slice(0, -1)], ["endung", END_PERF[i]]);
        alt.push(lang);
      }
    } else if (b.modus === "Ind" && b.tempus === "Plqpf") {
      parts = teile(["stamm", st], ["kennzeichen", "era"], ["endung", END_AKT[i]]);
    } else if (b.modus === "Ind" && b.tempus === "Fut2") {
      parts = i === 0
        ? teile(["stamm", st], ["kennzeichen", "er"], ["endung", "o"])
        : teile(["stamm", st], ["kennzeichen", "eri"], ["endung", END_AKT[i]]);
    } else if (b.modus === "Konj" && b.tempus === "Perf") {
      parts = teile(["stamm", st], ["kennzeichen", "eri"], ["endung", END_AKT[i]]);
    } else if (b.modus === "Konj" && b.tempus === "Plqpf") {
      parts = teile(["stamm", st], ["kennzeichen", "isse"], ["endung", END_AKT[i]]);
      if (ire) {
        const lang = st + "isse" + END_AKT[i];
        parts = teile(["stamm", st.slice(0, -1)], ["kennzeichen", "isse"], ["endung", END_AKT[i]]);
        alt.push(lang);
      }
    } else {
      throw new Error("Form nicht vorgesehen.");
    }
    return { parts, alt };
  }

  function bildeVerb(m, b) {
    const i = personIndex(b);
    const t = b.tempus, mod = b.modus;
    if (!TEMPORA.includes(t)) throw new Error(`Tempus ${t} unbekannt.`);
    if (!["Ind", "Konj"].includes(mod)) throw new Error(`Modus ${mod} unbekannt.`);
    if (mod === "Konj" && (t === "Fut1" || t === "Fut2")) throw new Error("Konjunktiv Futur gibt es nicht.");
    const pass = b.genus_verbi === "Pass";

    if (["Perf", "Plqpf", "Fut2"].includes(t)) {
      if (pass) {
        if (!m.ppp) throw new Error(`${m.inf}: kein PPP.`);
        const st = cut(m.ppp, ["um"]);
        const plural = i >= 3;
        const g = b.genus || "m";
        const end = plural ? { m: "i", f: "ae", n: "a" }[g] : { m: "us", f: "a", n: "um" }[g];
        const auxT = t === "Perf" ? "Praes" : t === "Plqpf" ? "Impf" : "Fut1";
        const aux = praesensEsse({ klasse: "esse" }, { modus: mod, tempus: auxT, genus_verbi: "Akt" }, i);
        const auxForm = aux.map((p) => p.s).join("");
        return ergebnis(teile(["stamm", st], ["endung", end], ["hilfsverb", " " + auxForm]));
      }
      const { parts, alt } = perfektsystem(m, b, i);
      return ergebnis(parts, { alternativen: alt });
    }

    let parts;
    if (m.klasse === "esse" || m.klasse === "posse") parts = praesensEsse(m, b, i);
    else if (m.klasse === "ferre") parts = praesensFerre(m, b, i);
    else if (m.klasse === "ire") parts = praesensIre(m, b, i);
    else parts = praesensRegulaer(m, b, i);
    const res = ergebnis(parts);
    // Komposita von esse mit Präfix auf Vokal: prae-es → praees (beide e bleiben)
    return res;
  }

  // ---------------------------------------------------------------- Schnittstelle

  function bilde(morph, bestimmung, variante) {
    if (!morph || !morph.wa) throw new Error("Keine Lexikondaten (morph) vorhanden.");
    switch (morph.wa) {
      case "nomen": return bildeNomen(morph, bestimmung);
      case "adjektiv": return bildeAdjektiv(morph, bestimmung);
      case "pronomen": return bildePronomen(morph, bestimmung, variante);
      case "verb": return bildeVerb(morph, bestimmung);
      default: throw new Error(`Wortart ${morph.wa} wird nicht gebildet.`);
    }
  }

  /** Alle Formen eines Lexems als Objekt Schlüssel → Form (für die Formprüfung). */
  function paradigma(morph) {
    const out = {};
    const put = (key, fn) => {
      try {
        const r = fn();
        out[key] = { form: r.form, alternativen: r.alternativen || [] };
      } catch (e) { /* nicht belegte Formen fehlen absichtlich */ }
    };
    if (morph.wa === "nomen") {
      for (const n of NUMERI) for (const k of KASUS) put(`${k}.${n}`, () => bildeNomen(morph, { kasus: k, numerus: n }));
    } else if (morph.wa === "adjektiv") {
      const grade = ["Pos", "Komp", "Sup"].filter((g) => g === "Pos" || morph.steigerbar !== false);
      for (const gr of grade) for (const g of ["m", "f", "n"]) for (const n of NUMERI) for (const k of KASUS) {
        put(`${gr}.${k}.${n}.${g}`, () => bildeAdjektiv(morph, { kasus: k, numerus: n, genus: g, grad: gr }));
      }
    } else if (morph.wa === "pronomen") {
      const tab = PRONOMEN[morph.tabelle];
      const genera = tab.Sg !== undefined || tab.Pl !== undefined ? ["-"] : ["m", "f", "n"];
      for (const g of genera) for (const n of NUMERI) for (const k of KASUS) {
        put(`${k}.${n}.${g}`, () => bildePronomen(morph, { kasus: k, numerus: n, genus: g === "-" ? undefined : g }));
      }
    } else if (morph.wa === "verb") {
      const gv = morph.passiv === false ? ["Akt"] : ["Akt", "Pass"];
      for (const v of gv) for (const mod of ["Ind", "Konj"]) for (const t of TEMPORA) for (const p of Object.keys(PI)) {
        if (mod === "Konj" && (t === "Fut1" || t === "Fut2")) continue;
        if (v === "Pass" && ["Perf", "Plqpf", "Fut2"].includes(t)) continue; // zusammengesetzt, eigens geprüft
        const b = { person: p[0], numerus: p.slice(1), tempus: t, modus: mod, genus_verbi: v };
        put(`${v}.${mod}.${t}.${p}`, () => bildeVerb(morph, b));
      }
    }
    return out;
  }

  const LABEL = {
    Nom: "Nominativ", Gen: "Genitiv", Dat: "Dativ", Akk: "Akkusativ", Abl: "Ablativ",
    Sg: "Singular", Pl: "Plural", m: "maskulin", f: "feminin", n: "neutrum",
    Pos: "Positiv", Komp: "Komparativ", Sup: "Superlativ",
    Praes: "Präsens", Impf: "Imperfekt", Fut1: "Futur I", Perf: "Perfekt", Plqpf: "Plusquamperfekt", Fut2: "Futur II",
    Ind: "Indikativ", Konj: "Konjunktiv", Akt: "Aktiv", Pass: "Passiv",
    stamm: "Stamm", bindevokal: "Bindevokal", kennzeichen: "Kennzeichen", endung: "Endung", hilfsverb: "Hilfsverb",
    lernform: "Nominativ = Lernform", form: "Pronomen (Formenliste)"
  };

  function beschreibe(b) {
    if (!b) return "";
    if (b.tempus) {
      return `${b.person}. Person ${LABEL[b.numerus]} ${LABEL[b.tempus]} ${LABEL[b.modus]} ${LABEL[b.genus_verbi]}`;
    }
    const teileText = [LABEL[b.kasus], LABEL[b.numerus]];
    if (b.genus) teileText.push(LABEL[b.genus]);
    if (b.grad && b.grad !== "Pos") teileText.push(LABEL[b.grad]);
    return teileText.join(" ");
  }

  return Object.freeze({ strip, norm, bilde, paradigma, beschreibe, LABEL, KASUS, NUMERI, TEMPORA, PRONOMEN });
});
