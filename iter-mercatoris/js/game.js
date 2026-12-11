/*
 * Iter mercatoris — Spielablauf und Oberfläche.
 * Inhalte: pakete/l32.json … l37.json, pakete/lexikon.json. Logik: morph.js, answer.js, leitner.js.
 * Stand: localStorage („iter-mercatoris-v1“), Export/Import über save-file.js.
 */
(function () {
  "use strict";

  const M = window.IterMorph, A = window.IterAnswer, L = window.IterLeitner, SF = window.IterSaveFile;
  const SPEICHER = "iter-mercatoris-v1";
  const LEKTIONEN = [32, 33, 34, 35, 36, 37];
  const START_EINHEITEN = ["w32-1", "w32-2", "w33-1", "w33-2", "w34-1", "w34-2", "e34"];
  const SATZ_JE_SITZUNG = 4;
  const SITZUNGEN_MAX = 300;

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, attrs, ...kinder) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kinder.flat()) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  };
  const jetzt = () => new Date().toISOString();
  const mischen = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // ------------------------------------------------------------ Daten

  const D = { pakete: {}, wort: new Map(), satz: new Map(), lex: new Map() };

  function lexKey(s) { return M.strip(s).toLowerCase(); }

  function lexAdd(lemma, ab, de, angabe, morph, akzeptiert) {
    const k = lexKey(lemma);
    const alt = D.lex.get(k);
    if (!alt) D.lex.set(k, { lemma, ab, de, angabe, morph, akzeptiert });
    else {
      if (!alt.morph && morph) alt.morph = morph;
      if (!alt.de && de) { alt.de = de; alt.angabe = angabe; alt.akzeptiert = akzeptiert; }
    }
  }

  async function ladeDaten() {
    const holen = (n) => fetch(`pakete/${n}`, { cache: "no-cache" }).then((r) => {
      if (!r.ok) throw new Error(`${n}: ${r.status}`);
      return r.json();
    });
    const [lex, ...pakete] = await Promise.all([holen("lexikon.json"), ...LEKTIONEN.map((l) => holen(`l${l}.json`))]);
    for (const p of pakete) {
      D.pakete[p.lektion] = p;
      for (const w of p.wortschatz) {
        w.lektion = p.lektion;
        D.wort.set(w.id, w);
        lexAdd(w.lemma, p.lektion, w.de, w.angabe, w.morph, w.akzeptiert);
      }
      for (const s of p.formen_im_satz) { s.lektion = p.lektion; D.satz.set(s.id, s); }
    }
    for (const e of lex.eintraege) lexAdd(e.lemma, e.ab, e.de, e.angabe, e.morph);
    for (const e of lex.namen) lexAdd(e.lemma, e.ab, e.de, e.lemma, e.morph);
    for (const p of pakete) for (const w of p.wortschatz) for (const l of w.lemmata || []) lexAdd(l, p.lektion, null, null, null);
  }

  // ------------------------------------------------------------ Zustand

  function leererStand() {
    const t = jetzt();
    const aktiv = {};
    for (const u of START_EINHEITEN) aktiv[u] = t;
    return { saveVersion: 1, angelegt: t, sitzung: 0, aktiv, items: {}, sitzungen: [], episoden: {}, korrekturen: [] };
  }

  let S = null;

  function laden() {
    try {
      const roh = localStorage.getItem(SPEICHER);
      if (roh) {
        const s = JSON.parse(roh);
        if (s && s.saveVersion === 1) return s;
      }
    } catch (e) { /* defekter Stand: neu beginnen */ }
    return leererStand();
  }

  function speichern() {
    if (S.sitzungen.length > SITZUNGEN_MAX) S.sitzungen.splice(0, S.sitzungen.length - SITZUNGEN_MAX);
    try { localStorage.setItem(SPEICHER, JSON.stringify(S)); }
    catch (e) { $("#startHinweis").textContent = "Der Stand konnte nicht gespeichert werden (Speicher des Browsers voll oder gesperrt). Bitte als Datei sichern."; }
  }

  const istAktiv = (u) => !!S.aktiv[u];

  /** aktive Wortschatz-ids, zuletzt zugeschaltete Portion zuerst */
  function aktiveWoerter() {
    const out = [];
    for (const [id, w] of D.wort) {
      const u = `w${w.lektion}-${w.portion}`;
      if (istAktiv(u)) out.push({ id, seit: S.aktiv[u], l: w.lektion, nr: w.nr });
    }
    out.sort((a, b) => (b.seit > a.seit ? 1 : b.seit < a.seit ? -1 : 0) || b.l - a.l || a.nr - b.nr);
    return out.map((x) => x.id);
  }

  function aktiveSaetze() {
    const out = [];
    for (const [id, s] of D.satz) if (istAktiv(`f${s.lektion}`)) out.push({ id, seit: S.aktiv[`f${s.lektion}`], l: s.lektion, id2: id });
    out.sort((a, b) => (b.seit > a.seit ? 1 : b.seit < a.seit ? -1 : 0) || a.l - b.l || (a.id2 < b.id2 ? -1 : 1));
    return out.map((x) => x.id);
  }

  // ------------------------------------------------------------ Navigation

  const ANSICHTEN = ["start", "pakete", "sitzung", "ende", "reise", "spielstand"];

  function zeige(name) {
    if (laufend && name !== "sitzung" && name !== "ende") {
      if (!confirm("Die Sitzung abbrechen? Bisherige Antworten bleiben gespeichert.")) return;
      sitzungAbschliessen(true);
    }
    for (const a of ANSICHTEN) $(`#${a}`).hidden = a !== name;
    if (name === "start") zeichneStart();
    if (name === "pakete") zeichnePakete();
    if (name === "reise") zeichneReise();
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------ Startkarte

  function wochenbericht() {
    const grenze = Date.now() - 7 * 24 * 3600 * 1000;
    const sitzungen = S.sitzungen.filter((s) => Date.parse(s.start) >= grenze && (s.abrufe > 0 || s.saetze > 0 || s.episode)).length;
    const fehler = [];
    for (const [id, it] of Object.entries(S.items)) {
      if (!D.wort.has(id)) continue;
      const n = (it.log || []).filter((d) => Date.parse(d) >= grenze).length;
      if (n > 0) fehler.push({ id, n, zuletzt: it.log[it.log.length - 1] });
    }
    fehler.sort((a, b) => b.n - a.n || (b.zuletzt > a.zuletzt ? 1 : -1));
    return { sitzungen, top: fehler.slice(0, 3) };
  }

  function wochenberichtElement() {
    const w = wochenbericht();
    const box = el("div", { class: "woche" },
      el("p", {}, "Sitzungen: ", el("strong", { text: String(w.sitzungen) })));
    if (w.top.length) {
      box.append(el("p", { text: "Drei Wörter mit den meisten Fehlern:" }),
        el("ol", {}, w.top.map((f) => {
          const x = D.wort.get(f.id);
          return el("li", {}, el("strong", { text: x.angabe }), ` – ${x.de} `, el("span", { class: "klein", text: `(${f.n}× falsch, L${x.lektion})` }));
        })));
    } else {
      box.append(el("p", { class: "klein", text: "Keine Fehler in den letzten 7 Tagen erfasst." }));
    }
    return box;
  }

  function zeichneStart() {
    $("#wochenbericht").replaceChildren(wochenberichtElement());
    const ids = aktiveWoerter();
    const z = L.faecher(ids, S.items);
    $("#faecher").replaceChildren(
      el("div", { class: "fach" }, el("b", { text: z.neu }), el("span", { text: "noch neu" })),
      ...[1, 2, 3, 4, 5].map((f) => el("div", { class: "fach" }, el("b", { text: z[f] }), el("span", { text: `Fach ${f}` }))));
    const tab = el("table", { class: "lektionsstand" },
      el("tr", {}, el("th", { text: "Lernset" }), el("th", { text: "zugeschaltet" }), el("th", { text: "gesichert" })));
    for (const l of LEKTIONEN) {
      const alle = D.pakete[l].wortschatz;
      const an = alle.filter((w) => istAktiv(`w${l}-${w.portion}`));
      if (!an.length) continue;
      const ges = an.filter((w) => L.gesichert(S.items[w.id])).length;
      tab.append(el("tr", {}, el("td", { text: `L${l}` }), el("td", { text: `${an.length} von ${alle.length}` }), el("td", { text: `${ges}` })));
    }
    $("#lektionsstand").replaceChildren(tab);
    const faellig = L.plane(ids, S.items, S.sitzung + 1, { zufall: () => 0 }).length;
    $("#startHinweis").textContent = ids.length
      ? `Sitzung ${S.sitzung + 1}: ${faellig} Wörter stehen an.`
      : "Es ist noch kein Lernset zugeschaltet (siehe „Zuschalten“).";
  }

  // ------------------------------------------------------------ Zuschalten

  function zeichnePakete() {
    const liste = $("#paketliste");
    liste.replaceChildren();
    for (const l of LEKTIONEN) {
      const p = D.pakete[l];
      const box = el("div", { class: "paket" }, el("h3", { text: `Lektion ${l}` }), el("p", { class: "klein", text: p.grammatik }));
      const schalter = (u, text) => {
        const cb = el("input", { type: "checkbox", checked: istAktiv(u), onchange: (ev) => {
          if (ev.target.checked) S.aktiv[u] = jetzt(); else S.aktiv[u] = false;
          speichern();
        } });
        return el("label", {}, cb, text);
      };
      for (const portion of [1, 2]) {
        const n = p.wortschatz.filter((w) => w.portion === portion);
        box.append(schalter(`w${l}-${portion}`, `Wortschatz Portion ${portion} (${n[0].nr}–${n[n.length - 1].nr}, ${n.length} Wörter)`));
      }
      if (p.formen_im_satz.length) box.append(schalter(`f${l}`, `Formen im Satz (${p.formen_im_satz.length} Sätze)`));
      if (p.episode) box.append(schalter(`e${l}`, `Episode: ${p.episode.titel}`));
      liste.append(box);
    }
  }

  /** Link der Lehrkraft: …/iter-mercatoris/#zuschalten=w35-1,f35 */
  function zuschaltenAusLink() {
    const m = location.hash.match(/zuschalten=([\w,-]+)/);
    if (!m) return null;
    const gueltig = [];
    for (const u of m[1].split(",")) {
      const mm = u.match(/^([wfe])(3[2-7])(?:-([12]))?$/);
      if (!mm) continue;
      if (mm[1] === "w" && !mm[3]) { for (const p of ["1", "2"]) { const k = `w${mm[2]}-${p}`; if (!istAktiv(k)) S.aktiv[k] = jetzt(); gueltig.push(k); } continue; }
      if (mm[1] !== "w" && mm[3]) continue;
      if (!istAktiv(u)) S.aktiv[u] = jetzt();
      gueltig.push(u);
    }
    history.replaceState(null, "", location.pathname + location.search);
    speichern();
    return gueltig;
  }

  // ------------------------------------------------------------ Sitzung

  let laufend = null;

  function sitzungStarten() {
    const woerter = aktiveWoerter();
    if (!woerter.length) { $("#startHinweis").textContent = "Bitte zuerst ein Lernset zuschalten."; return; }
    S.sitzung += 1;
    const nr = S.sitzung;
    const plan = L.plane(woerter, S.items, nr);
    const saetze = L.plane(aktiveSaetze(), S.items, nr, { max: SATZ_JE_SITZUNG, maxNeu: SATZ_JE_SITZUNG, minNeu: 2, stichprobe5: 1 });
    laufend = {
      nr, start: jetzt(), t0: Date.now(), plan, pos: 0, wiederholen: [], gesehen: new Set(),
      abrufe: 0, richtigErst: 0, itemMs: 0, saetze, satzPos: 0, saetzeRichtig: 0, episode: naechsterEpisodenabschnitt(), episodeErledigt: false,
    };
    S.sitzungen.push({ nr, start: laufend.start, ende: null, abrufe: 0, richtig: 0, dauerSek: 0, sekJeAbruf: null, saetze: 0, saetzeRichtig: 0, episode: false });
    speichern();
    for (const a of ANSICHTEN) $(`#${a}`).hidden = a !== "sitzung";
    naechsteAufgabe();
  }

  function sitzungsprotokoll() {
    const s = S.sitzungen[S.sitzungen.length - 1];
    s.abrufe = laufend.abrufe;
    s.richtig = laufend.richtigErst;
    s.dauerSek = Math.round((Date.now() - laufend.t0) / 1000);
    s.sekJeAbruf = laufend.abrufe ? Math.round(laufend.itemMs / laufend.abrufe / 100) / 10 : null;
    s.saetze = laufend.satzPos;
    s.saetzeRichtig = laufend.saetzeRichtig;
    s.episode = laufend.episodeErledigt;
  }

  function sitzungAbschliessen(abgebrochen) {
    if (!laufend) return;
    sitzungsprotokoll();
    const s = S.sitzungen[S.sitzungen.length - 1];
    s.ende = jetzt();
    if (abgebrochen) s.abgebrochen = true;
    speichern();
    const bericht = el("div", {},
      el("p", {}, `Wiedervorlage: ${laufend.abrufe} Abrufe, davon ${laufend.richtigErst} beim ersten Versuch richtig.`),
      laufend.saetze.length ? el("p", {}, `Formen im Satz: ${laufend.saetzeRichtig} von ${laufend.satzPos} Sätzen in allen vier Schritten richtig.`) : null,
      laufend.episodeErledigt ? el("p", {}, "Ein Abschnitt der Reise ist gelesen.") : null,
      el("h3", { text: "Wochenbericht (letzte 7 Tage)" }), wochenberichtElement());
    laufend = null;
    if (!abgebrochen) {
      $("#endbericht").replaceChildren(bericht);
      for (const a of ANSICHTEN) $(`#${a}`).hidden = a !== "ende";
    }
  }

  function naechsteAufgabe() {
    const z = laufend;
    if (z.pos < z.plan.length) return zeigeWort(z.plan[z.pos], false);
    if (z.wiederholen.length) return zeigeWort(z.wiederholen.shift(), true);
    if (z.satzPos < z.saetze.length) return zeigeSatz(z.saetze[z.satzPos]);
    if (z.episode && !z.episodeErledigt) return zeigeEpisode(z.episode);
    sitzungAbschliessen(false);
  }

  function setzeKopf(teil, fortschritt) {
    $("#teil").textContent = teil;
    $("#fortschritt").textContent = fortschritt || "";
  }

  // ---- Teil 1: Wiedervorlage

  function stammformFrage(w, it) {
    const sf = w.stammformen;
    if (!sf || !sf.perf) return null;
    const mitPpp = !!sf.ppp && (it ? it.abrufe : 0) % 2 === 1;
    return mitPpp ? { art: "ppp", label: "PPP (Partizip Perfekt Passiv)", soll: sf.ppp } : { art: "perf", label: "Perfekt (1. Person Singular)", soll: sf.perf };
  }

  function zeigeWort(id, wiederholung) {
    const z = laufend;
    const w = D.wort.get(id);
    const it = S.items[id];
    const sf = stammformFrage(w, it);
    const gesamt = z.plan.length;
    setzeKopf("Wiedervorlage", wiederholung ? "noch einmal" : `${z.pos + 1} von ${gesamt}`);
    const de = el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "deutsche Bedeutung" });
    const st = sf ? el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", lang: "la", "aria-label": sf.label }) : null;
    const rm = el("div");
    const pruefen = el("button", { type: "submit", class: "haupt", text: "Prüfen" });
    const weissNicht = el("button", { type: "button", text: "Weiß ich nicht" });
    const t0 = Date.now();
    const form = el("form", { autocomplete: "off" },
      el("p", { class: "lateinisch", lang: "la", text: w.frage || w.angabe }),
      el("p", { class: "herkunft", text: `L${w.lektion} · Portion ${w.portion}${it && it.zuletzt != null ? ` · Fach ${it.fach}` : " · neu"}` }),
      el("label", { class: "feld" }, el("span", { text: "Bedeutung (deutsch)" }), de),
      st ? el("label", { class: "feld" }, el("span", { text: sf.label }), st) : null,
      pruefen, weissNicht, rm);
    let fertig = false;
    const auswerten = (aufgegeben) => {
      if (fertig) return;
      fertig = true;
      pruefen.disabled = true; weissNicht.disabled = true; de.readOnly = true; if (st) st.readOnly = true;
      const ms = Date.now() - t0;
      const dRes = aufgegeben ? { korrekt: false } : A.pruefeDeutsch(de.value, w.de, w.akzeptiert);
      const sRes = sf ? (aufgegeben ? { korrekt: false } : A.pruefeLatein(st.value, sf.soll)) : { korrekt: true };
      const korrekt = dRes.korrekt && sRes.korrekt;
      const vorher = it ? JSON.parse(JSON.stringify(it)) : null;
      z.abrufe += 1;
      z.itemMs += Math.min(ms, 120000);
      let ergebnis;
      if (!wiederholung) {
        ergebnis = L.bewerte(S.items[id] || (S.items[id] = L.neuesItem()), korrekt, z.nr, jetzt());
        if (korrekt) z.richtigErst += 1;
        if (ergebnis.nochmal) z.wiederholen.push(id);
        z.pos += 1;
      } else {
        L.wiederhole(S.items[id], korrekt, jetzt());
      }
      sitzungsprotokoll();
      speichern();
      rm.replaceChildren(wortRueckmeldung(w, korrekt, dRes, sf, sRes, ergebnis, wiederholung, wiederholung ? null : () => {
        // „Als richtig werten“: Bewertung zurücknehmen und als richtig buchen
        if (!wiederholung) {
          if (vorher) S.items[id] = vorher; else delete S.items[id];
          const i = z.wiederholen.lastIndexOf(id);
          if (i >= 0) z.wiederholen.splice(i, 1);
          const e2 = L.bewerte(S.items[id] || (S.items[id] = L.neuesItem()), true, z.nr, jetzt());
          z.richtigErst += 1;
          S.korrekturen.push({ id, eingabe: de.value.slice(0, 80), datum: jetzt() });
          if (S.korrekturen.length > 200) S.korrekturen.splice(0, S.korrekturen.length - 200);
          sitzungsprotokoll();
          speichern();
          rm.replaceChildren(wortRueckmeldung(w, true, { korrekt: true }, sf, { korrekt: true }, e2, false, null, weiter, true));
        }
      }, weiter));
      rm.querySelector("button.haupt")?.focus();
    };
    const weiter = () => naechsteAufgabe();
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (st && document.activeElement === de && !st.value.trim()) { st.focus(); return; }
      if (!fertig) auswerten(false);
    });
    weissNicht.addEventListener("click", () => auswerten(true));
    $("#aufgabe").replaceChildren(form);
    de.focus();
  }

  function wortRueckmeldung(w, korrekt, dRes, sf, sRes, erg, wiederholung, alsRichtig, weiter, korrigiert) {
    const box = el("div", { class: `rueckmeldung ${korrekt ? "richtig" : "falsch"}` });
    box.append(el("p", { class: "urteil", text: korrekt ? (korrigiert ? "Als richtig gewertet." : "Richtig.") : "Noch nicht." }));
    if (dRes && dRes.tippfehler) box.append(el("p", { class: "klein", text: `Schreibweise beachten: „${dRes.treffer}“.` }));
    box.append(el("p", {}, el("strong", { lang: "la", text: w.angabe }), ` – ${w.de}`));
    if (w.stammformen) {
      const sfText = [w.stammformen.praes, w.stammformen.perf, w.stammformen.ppp].filter(Boolean).join(", ");
      box.append(el("p", { class: "klein" }, "Stammformen: ", el("span", { lang: "la", text: `${w.morph ? w.morph.inf : ""}, ${sfText}` })));
      if (sf && !sRes.korrekt) box.append(el("p", {}, `${sf.label}: `, el("strong", { lang: "la", text: sf.soll }), stammHinweis(w, sf)));
    }
    if (w.hinweis) box.append(el("p", { class: "klein", text: w.hinweis }));
    box.append(el("p", { class: "klein", text: `Lernwort aus Lektion ${w.lektion}, Portion ${w.portion}.` + (erg && !wiederholung ? ` Fach ${erg.vorher} → ${erg.nachher}.` : "") + (erg && erg.nochmal ? " Es kommt in dieser Sitzung noch einmal." : "") }));
    if (!korrekt && alsRichtig) box.append(el("button", { type: "button", class: "linkknopf", text: "Meine Antwort war doch richtig – als richtig werten", onclick: alsRichtig }));
    box.append(el("div", {}, el("button", { type: "button", class: "haupt", text: "Weiter", onclick: weiter })));
    return box;
  }

  function stammHinweis(w, sf) {
    if (sf.art !== "perf" || !w.morph) return "";
    try {
      const r = M.bilde(w.morph, { person: "1", numerus: "Sg", tempus: "Perf", modus: "Ind", genus_verbi: "Akt" });
      return el("span", { class: "klein" }, " = ", zerlegungElement(r.teile));
    } catch (e) { return ""; }
  }

  // ---- Teil 2: Formen im Satz

  const BESTIMMUNG_GRUPPEN = {
    nomen: [["kasus", "Kasus", ["Nom", "Gen", "Dat", "Akk", "Abl"]], ["numerus", "Numerus", ["Sg", "Pl"]], ["genus", "Genus", ["m", "f", "n"]]],
    adjektiv: [["kasus", "Kasus", ["Nom", "Gen", "Dat", "Akk", "Abl"]], ["numerus", "Numerus", ["Sg", "Pl"]], ["genus", "Genus", ["m", "f", "n"]], ["grad", "Steigerung", ["Pos", "Komp", "Sup"]]],
    pronomen: [["kasus", "Kasus", ["Nom", "Gen", "Dat", "Akk", "Abl"]], ["numerus", "Numerus", ["Sg", "Pl"]], ["genus", "Genus", ["m", "f", "n"]]],
    personal: [["kasus", "Kasus", ["Nom", "Gen", "Dat", "Akk", "Abl"]], ["numerus", "Numerus", ["Sg", "Pl"]]],
    verb: [["person", "Person", ["1", "2", "3"]], ["numerus", "Numerus", ["Sg", "Pl"]], ["tempus", "Tempus", ["Praes", "Impf", "Fut1", "Perf", "Plqpf", "Fut2"]], ["modus", "Modus", ["Ind", "Konj"]], ["genus_verbi", "Genus verbi", ["Akt", "Pass"]]],
  };
  const KURZ = { Nom: "Nom.", Gen: "Gen.", Dat: "Dat.", Akk: "Akk.", Abl: "Abl.", Sg: "Sg.", Pl: "Pl.", m: "m", f: "f", n: "n", Pos: "Positiv", Komp: "Komparativ", Sup: "Superlativ", "1": "1.", "2": "2.", "3": "3.", Praes: "Präs.", Impf: "Impf.", Fut1: "Fut. I", Perf: "Perf.", Plqpf: "Plusqpf.", Fut2: "Fut. II", Ind: "Ind.", Konj: "Konj.", Akt: "Aktiv", Pass: "Passiv" };

  function gruppenFuer(s, morph) {
    if (morph.wa === "pronomen" && ["ego", "tu", "nos", "vos"].includes(morph.tabelle)) return BESTIMMUNG_GRUPPEN.personal;
    return BESTIMMUNG_GRUPPEN[morph.wa];
  }

  function zerlegungElement(teile) {
    return el("span", { class: "zerlegung", lang: "la" }, teile.map((t) => el("span", { class: `t-${t.t}` }, t.s.trim(), el("small", { text: M.LABEL[t.t] || t.t }))));
  }

  function satzElement(s, opt) {
    const toks = s.satz.split(/\s+/);
    const o = opt || {};
    return el("p", { class: "satz", lang: "la" }, toks.map((t, i) => {
      const cls = ["wort"];
      if (i === s.markiert) cls.push("markiert");
      if (o.bezug && o.bezug.includes(i)) cls.push("bezug");
      if (o.gewaehlt === i) cls.push("gewaehlt");
      if (o.klick && i !== s.markiert) return el("button", { type: "button", class: cls.join(" "), onclick: () => o.klick(i), text: t });
      return el("span", { class: cls.join(" "), text: t });
    }).flatMap((x, i) => (i ? [" ", x] : [x])));
  }

  function zeigeSatz(id) {
    const z = laufend;
    const s = D.satz.get(id);
    const eintrag = D.lex.get(lexKey(s.lemma));
    const morph = eintrag && eintrag.morph;
    const ergebnisse = [];
    const schrittNamen = ["Lernform und Bedeutung", "Bestimmung", "Bezugswort", "Funktion"];
    const toks = s.satz.split(/\s+/);
    setzeKopf("Formen im Satz", `Satz ${z.satzPos + 1} von ${z.saetze.length}`);

    const schritte = () => el("div", { class: "schritte" }, schrittNamen.map((n, i) =>
      el("span", { class: i === ergebnisse.length ? "aktiv" : i < ergebnisse.length ? (ergebnisse[i] ? "ok" : "nein") : "" }, `${i + 1} ${n}`)));

    const rahmen = (inhalt, satzOpt) => {
      $("#aufgabe").replaceChildren(schritte(), el("p", { class: "klein", text: "Die markierte Form:" }), satzElement(s, satzOpt), inhalt);
    };

    const naechsterSchritt = () => {
      if (ergebnisse.length === 0) schritt1();
      else if (ergebnisse.length === 1) schritt2();
      else if (ergebnisse.length === 2) schritt3();
      else if (ergebnisse.length === 3) schritt4();
      else abschluss();
    };

    const rueck = (ok, ...inhalt) => el("div", { class: `rueckmeldung ${ok ? "richtig" : "falsch"}` },
      el("p", { class: "urteil", text: ok ? "Richtig." : "Noch nicht." }), ...inhalt,
      el("div", {}, el("button", { type: "button", class: "haupt", text: "Weiter", onclick: naechsterSchritt })));

    // 1 Lernform und Bedeutung
    function schritt1() {
      const lex = el("input", { type: "text", lang: "la", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      const bed = el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      const rm = el("div");
      const knopf = el("button", { type: "submit", class: "haupt", text: "Prüfen" });
      const form = el("form", {},
        el("label", { class: "feld" }, el("span", { text: "Lernform (wie im Wörterverzeichnis)" }), lex),
        el("label", { class: "feld" }, el("span", { text: "Bedeutung (deutsch)" }), bed), knopf, rm);
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        if (knopf.disabled) return;
        if (document.activeElement === lex && !bed.value.trim()) { bed.focus(); return; }
        knopf.disabled = true; lex.readOnly = true; bed.readOnly = true;
        const lexeme = [s.lemma, ...(s.lexem_akzeptiert || [])];
        const okLex = A.pruefeLatein(lex.value, lexeme).korrekt;
        const eintraege = lexeme.map((l) => D.lex.get(lexKey(l))).filter(Boolean);
        const okBed = eintraege.some((e) => e.de && A.pruefeDeutsch(bed.value, e.de, e.akzeptiert).korrekt);
        const ok = okLex && okBed;
        ergebnisse.push(ok);
        rm.replaceChildren(rueck(ok,
          el("p", {}, "Lernform: ", el("strong", { lang: "la", text: eintrag.angabe || s.lemma }), ` – ${eintrag.de || ""}`),
          el("p", { class: "klein", text: `Lernwort aus ${eintrag.ab ? `Lektion ${eintrag.ab}` : "dem Grundwortschatz"}.` + (!okLex ? " Die Lernform war nicht richtig." : "") + (!okBed ? " Die Bedeutung war nicht richtig." : "") })));
        rm.querySelector("button.haupt").focus();
      });
      rahmen(form);
      lex.focus();
    }

    // 2 Bestimmung
    function schritt2() {
      const gruppen = gruppenFuer(s, morph);
      const wahl = {};
      const rm = el("div");
      const knopf = el("button", { type: "button", class: "haupt", text: "Prüfen", disabled: true });
      const boxen = gruppen.map(([key, label, werte]) => el("div", { class: "gruppe" }, el("span", { text: label }),
        werte.map((v) => el("button", { type: "button", "aria-pressed": "false", "data-k": key, "data-v": v, text: KURZ[v] || v, onclick: (ev) => {
          if (knopf.dataset.fertig) return;
          wahl[key] = v;
          ev.target.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === ev.target ? "true" : "false"));
          knopf.disabled = gruppen.some(([k]) => !wahl[k]);
        } }))));
      knopf.addEventListener("click", () => {
        knopf.disabled = true; knopf.dataset.fertig = "1";
        const sollListe = Array.isArray(s.bestimmung) ? s.bestimmung : [s.bestimmung];
        const ok = sollListe.some((soll) => gruppen.every(([k]) => (soll[k] || (k === "grad" ? "Pos" : undefined)) === wahl[k]));
        ergebnisse.push(ok);
        const r = M.bilde(morph, sollListe[0], s.variante);
        rm.replaceChildren(rueck(ok,
          el("p", {}, el("strong", { lang: "la", text: toks[s.markiert].replace(/[.,;:!?„“]/g, "") }), ": ", sollListe.map((b) => M.beschreibe(b)).join(" oder ")),
          el("p", {}, zerlegungElement(r.teile)),
          s.formgleich ? el("p", { class: "klein", text: `Formgleich: ${s.formgleich}.` }) : null));
        rm.querySelector("button.haupt").focus();
      });
      rahmen(el("div", {}, ...boxen, knopf, rm));
    }

    // 3 Bezugswort
    function schritt3() {
      const rm = el("div");
      let fertig = false;
      const werten = (i) => {
        if (fertig) return;
        fertig = true;
        const ok = i === null ? s.bezugswort.length === 0 : s.bezugswort.includes(i);
        ergebnisse.push(ok);
        const loesung = s.bezugswort.length ? s.bezugswort.map((b) => toks[b].replace(/[.,;:!?„“]/g, "")).join(", ") : "kein eigenes Wort – die Person steckt in der Endung";
        rahmen(el("div", {}, rm), { bezug: s.bezugswort, gewaehlt: i });
        rm.replaceChildren(rueck(ok, el("p", {}, "Bezugswort: ", el("strong", { lang: "la", text: loesung }))));
        rm.querySelector("button.haupt").focus();
      };
      const anleitung = morph.wa === "verb"
        ? "Tippe das Subjekt an, zu dem die markierte Verbform gehört."
        : "Tippe das Wort an, von dem die markierte Form abhängt oder mit dem sie übereinstimmt.";
      rahmen(el("div", {}, el("p", { text: anleitung }),
        el("button", { type: "button", text: "kein eigenes Wort (steckt in der Endung)", onclick: () => werten(null) }), rm), { klick: werten });
    }

    // 4 Funktion
    function schritt4() {
      const rm = el("div");
      const optionen = mischen([s.funktion, ...s.distraktoren]);
      let fertig = false;
      const box = el("div", { class: "optionen" }, optionen.map((o) => el("button", { type: "button", text: o, onclick: (ev) => {
        if (fertig) return;
        fertig = true;
        const ok = o === s.funktion;
        ergebnisse.push(ok);
        box.querySelectorAll("button").forEach((b) => { if (b.textContent === s.funktion) b.classList.add("loesung"); });
        if (!ok) ev.target.classList.add("fehlwahl");
        rm.replaceChildren(rueck(ok, el("p", {}, "Funktion: ", el("strong", { text: s.funktion }))));
        rm.querySelector("button.haupt").focus();
      } })));
      rahmen(el("div", {}, el("p", { text: "Welche Funktion hat die markierte Form im Satz?" }), box, rm));
    }

    function abschluss() {
      const ok = ergebnisse.every(Boolean);
      const erg = L.bewerte(S.items[id] || (S.items[id] = L.neuesItem()), ok, z.nr, jetzt());
      if (ok) z.saetzeRichtig += 1;
      z.satzPos += 1;
      sitzungsprotokoll();
      speichern();
      const sollListe = Array.isArray(s.bestimmung) ? s.bestimmung : [s.bestimmung];
      const r = M.bilde(morph, sollListe[0], s.variante);
      const box = el("div", { class: `rueckmeldung ${ok ? "richtig" : "falsch"}` },
        el("p", { class: "urteil", text: ok ? "Alle vier Schritte richtig." : `Richtig: ${ergebnisse.filter(Boolean).length} von 4 Schritten.` }),
        el("p", {}, el("strong", { lang: "la", text: toks[s.markiert].replace(/[.,;:!?„“]/g, "") }), ` ← ${eintrag.angabe || s.lemma}: ${sollListe.map((b) => M.beschreibe(b)).join(" oder ")}`),
        el("p", {}, zerlegungElement(r.teile)),
        el("p", {}, "Funktion: ", el("strong", { text: s.funktion })),
        el("p", { text: s.erklaerung }),
        el("p", { class: "klein", text: `Eingeführt: ${s.eingefuehrt.replace(/^L(\d+) G$/, "Lektion $1, G")}. Fach ${erg.vorher} → ${erg.nachher}.` }),
        el("div", {}, el("button", { type: "button", class: "haupt", text: "Weiter", onclick: () => naechsteAufgabe() })));
      rahmen(box, { bezug: s.bezugswort });
      box.querySelector("button.haupt").focus();
    }

    if (!morph) { z.satzPos += 1; return naechsteAufgabe(); }
    naechsterSchritt();
  }

  // ---- Teil 3: Episode

  function episodenAbschnitte(l) {
    const ep = D.pakete[l].episode;
    if (!ep.rueckblick) return ep.abschnitte.map((a) => ({ ...a }));
    // Station 4: Einleitung, drei Rückblicke aus den eigenen Entscheidungen, Schluss
    const out = [{ ...ep.abschnitte[0] }];
    ["s1", "s2", "s3"].forEach((k, i) => {
      const station = [34, 35, 36][i];
      const gewaehlt = S.episoden[station] && S.episoden[station].wahl ? S.episoden[station].wahl[k] : undefined;
      const wahl = gewaehlt === undefined ? 0 : gewaehlt;
      const r = ep.rueckblick[k].find((x) => x.zu_option !== wahl);
      const stationsEntscheidung = D.pakete[station].episode.abschnitte.map((a) => a.entscheidung).find((e) => e && e.wahl === k);
      out.push({
        text: r.satz, lemmata: r.lemmata, rueckblick: true,
        vorspann: `Station ${i + 1}: ${gewaehlt === undefined ? "nicht gespielt – angenommen wird" : "du hast entschieden"}: „${stationsEntscheidung.optionen[wahl]}“`,
        entscheidung: {
          frage: "Was wäre dann anders?",
          optionen: [r.folge, ...r.distraktoren], richtig: 0,
          begruendung: "Konjunktiv Plusquamperfekt im si-Satz: Irrealis der Vergangenheit (… hätte …). Steht im Hauptsatz Konjunktiv Imperfekt, betrifft die Folge die Gegenwart (… wäre jetzt …).",
          mischen: true,
        },
      });
    });
    out.push(...ep.abschnitte.slice(1).map((a) => ({ ...a })));
    return out;
  }

  function naechsterEpisodenabschnitt() {
    for (const l of [34, 35, 36, 37]) {
      if (!istAktiv(`e${l}`)) continue;
      const st = S.episoden[l] || { erledigt: 0, wahl: {} };
      const abschnitte = episodenAbschnitte(l);
      if (st.erledigt < abschnitte.length) return { l, index: st.erledigt, gesamt: abschnitte.length };
    }
    return null;
  }

  function episodentextElement(a, glosse) {
    const toks = a.text.split(/\s+/);
    return el("p", { class: "satz episodentext", lang: "la" }, toks.map((t, i) => el("button", { type: "button", class: "wort", text: t, onclick: () => {
      const e = D.lex.get(lexKey(a.lemmata[i]));
      glosse.textContent = e ? `${t.replace(/[.,;:!?„“]/g, "")} ← ${e.angabe || e.lemma}${e.de ? ` – ${e.de}` : ""}` : "";
    } })).flatMap((x, i) => (i ? [" ", x] : [x])));
  }

  function zeigeEpisode(task) {
    const z = laufend;
    const p = D.pakete[task.l];
    const ep = p.episode;
    const a = episodenAbschnitte(task.l)[task.index];
    setzeKopf(`Episode: ${ep.titel}`, `${ep.ort_de} · Abschnitt ${task.index + 1} von ${task.gesamt}`);
    const glosse = el("p", { class: "glosse", "aria-live": "polite" });
    const rm = el("div");
    const st = S.episoden[task.l] || (S.episoden[task.l] = { erledigt: 0, wahl: {} });
    const abschliessen = () => {
      st.erledigt = Math.max(st.erledigt, task.index + 1);
      z.episodeErledigt = true;
      sitzungsprotokoll();
      speichern();
    };
    const inhalt = [
      a.vorspann ? el("p", { class: "klein", text: a.vorspann }) : null,
      el("p", { class: "klein", text: "Tippe ein Wort an, um Lernform und Bedeutung zu sehen." }),
      episodentextElement(a, glosse), glosse,
    ];
    const e = a.entscheidung;
    if (!e) {
      inhalt.push(el("button", { type: "button", class: "haupt", text: "Weiter", onclick: () => { abschliessen(); naechsteAufgabe(); } }));
    } else {
      const reihenfolge = e.mischen ? mischen(e.optionen.map((_, i) => i)) : e.optionen.map((_, i) => i);
      let fertig = false;
      const box = el("div", { class: "optionen" }, reihenfolge.map((i) => el("button", { type: "button", text: e.optionen[i], onclick: (ev) => {
        if (fertig) return;
        fertig = true;
        if (e.wahl) st.wahl[e.wahl] = i;
        const frei = e.richtig === null;
        const ok = frei || i === e.richtig;
        if (!frei) box.querySelectorAll("button").forEach((b) => { if (b.textContent === e.optionen[e.richtig]) b.classList.add("loesung"); });
        if (!ok) ev.target.classList.add("fehlwahl");
        if (frei) ev.target.classList.add("loesung");
        abschliessen();
        rm.replaceChildren(el("div", { class: `rueckmeldung ${ok ? "richtig" : "falsch"}` },
          el("p", { class: "urteil", text: frei ? "Entschieden." : ok ? "Richtig verstanden." : "Noch nicht." }),
          el("p", { text: e.begruendung }),
          el("div", {}, el("button", { type: "button", class: "haupt", text: "Weiter", onclick: () => naechsteAufgabe() }))));
        rm.querySelector("button.haupt").focus();
      } })));
      inhalt.push(el("h3", { text: e.frage }), box, rm);
    }
    $("#aufgabe").replaceChildren(...inhalt);
  }

  // ------------------------------------------------------------ Reise

  function zeichneReise() {
    // Zeitleiste: schematisch, nicht maßstäblich
    const punkte = [
      { x: 95, jahr: "117–56 v. Chr.", text: "Lukull", sub: "Station 2 (Gesprächsgegenstand)" },
      { x: 265, jahr: "um 52–55 n. Chr.", text: "Paulus in Ephesos", sub: "Station 3 (nach Apg 19)" },
      { x: 430, jahr: "117–138 n. Chr.", text: "Kaiser Hadrian", sub: "Stationen 1–3: Familie des Crassus" },
      { x: 590, jahr: "3. Jh. n. Chr.", text: "Augusta Treverorum", sub: "Station 4 (Trier)" },
    ];
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 690 135");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Zeitleiste: Lukull, Paulus in Ephesos, Hadrian, Trier im 3. Jahrhundert");
    const linie = document.createElementNS(ns, "line");
    Object.entries({ x1: 15, y1: 50, x2: 675, y2: 50, stroke: "#ad8650", "stroke-width": 3 }).forEach(([k, v]) => linie.setAttribute(k, v));
    svg.append(linie);
    const strich = document.createElementNS(ns, "line");
    Object.entries({ x1: 180, y1: 42, x2: 180, y2: 58, stroke: "#675b50", "stroke-width": 2 }).forEach(([k, v]) => strich.setAttribute(k, v));
    svg.append(strich);
    const geb = document.createElementNS(ns, "text");
    Object.entries({ x: 180, y: 125, "font-size": 10, fill: "#675b50", "text-anchor": "middle" }).forEach(([k, v]) => geb.setAttribute(k, v));
    geb.textContent = "| Christi Geburt · Abstände nicht maßstäblich";
    svg.append(geb);
    for (const p of punkte) {
      const c = document.createElementNS(ns, "circle");
      Object.entries({ cx: p.x, cy: 50, r: 7, fill: "#8e2f2a" }).forEach(([k, v]) => c.setAttribute(k, v));
      svg.append(c);
      [[p.jahr, 25, 12, "#211c18"], [p.text, 78, 14, "#211c18"], [p.sub, 96, 10, "#675b50"]].forEach(([t, y, fs, fill]) => {
        const tx = document.createElementNS(ns, "text");
        Object.entries({ x: p.x, y, "font-size": fs, fill, "text-anchor": "middle", "font-family": "Georgia, serif" }).forEach(([k, v]) => tx.setAttribute(k, v));
        tx.textContent = t;
        svg.append(tx);
      });
    }
    $("#zeitleiste").replaceChildren(el("div", { class: "zeitleiste" }, svg));
    const liste = el("div");
    [34, 35, 36, 37].forEach((l, i) => {
      const ep = D.pakete[l].episode;
      const an = istAktiv(`e${l}`);
      const st = S.episoden[l] || { erledigt: 0 };
      const gesamt = an ? episodenAbschnitte(l).length : ep.abschnitte.length;
      liste.append(el("div", { class: `station${an ? "" : " gesperrt"}` },
        el("h3", { text: `Station ${i + 1}: ${ep.ort_de} (L${l})` }),
        el("p", { class: "latein", lang: "la", text: ep.kultur }),
        el("p", { class: "klein", text: `${ep.zeit}. Episode „${ep.titel}“: ${an ? `${Math.min(st.erledigt, gesamt)} von ${gesamt} Abschnitten gelesen` : "noch nicht freigeschaltet"}.` })));
    });
    $("#stationen").replaceChildren(liste);
  }

  // ------------------------------------------------------------ Spielstand

  function exportieren() {
    try {
      const text = SF.serialize(S);
      const blob = new Blob([text], { type: "application/json" });
      const a = el("a", { href: URL.createObjectURL(blob), download: `iter-mercatoris-spielstand-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.append(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      $("#spielstandHinweis").textContent = "Die Datei wurde erzeugt (Ordner „Downloads“).";
    } catch (e) {
      $("#spielstandHinweis").textContent = `Export nicht möglich: ${e.message}`;
    }
  }

  function importieren(datei) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const env = SF.parse(String(r.result));
        if (!confirm("Den Spielstand aus der Datei laden? Der Stand auf diesem Gerät wird ersetzt.")) return;
        S = env.state;
        speichern();
        $("#spielstandHinweis").textContent = `Spielstand vom ${env.exportedAt.slice(0, 10)} geladen.`;
      } catch (e) {
        $("#spielstandHinweis").textContent = `Die Datei passt nicht: ${e.message}`;
      }
    };
    r.readAsText(datei);
  }

  // ------------------------------------------------------------ Start

  async function init() {
    S = laden();
    try {
      await ladeDaten();
    } catch (e) {
      $("#laden").textContent = location.protocol === "file:"
        ? "Die Lernsets lassen sich nicht direkt aus einer Datei laden. Bitte über einen Webserver öffnen (siehe README)."
        : `Die Lernsets konnten nicht geladen werden (${e.message}).`;
      return;
    }
    $("#laden").hidden = true;
    const zugeschaltet = zuschaltenAusLink();
    speichern();
    document.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => zeige(b.dataset.nav)));
    $("#sitzungStarten").addEventListener("click", sitzungStarten);
    $("#saveExportButton").addEventListener("click", exportieren);
    $("#saveImportButton").addEventListener("click", () => $("#saveFileInput").click());
    $("#saveFileInput").addEventListener("change", (ev) => { if (ev.target.files[0]) importieren(ev.target.files[0]); ev.target.value = ""; });
    $("#zuruecksetzen").addEventListener("click", () => {
      if (!confirm("Wirklich den ganzen Spielstand auf diesem Gerät löschen? Das lässt sich nur mit einer gesicherten Datei rückgängig machen.")) return;
      S = leererStand();
      speichern();
      $("#spielstandHinweis").textContent = "Der Spielstand wurde gelöscht.";
    });
    zeige("start");
    if (zugeschaltet && zugeschaltet.length) $("#startHinweis").textContent = `Zugeschaltet: ${zugeschaltet.join(", ")}. ` + $("#startHinweis").textContent;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
