/*
 * Iter mercatoris — Wiedervorlage je Item nach Leitner, gezählt in Sitzungen
 * (Unterrichtsmodell Iter mercatoris, Abschnitt 3.2).
 *
 *  Fach | fällig                  | richtig | falsch
 *  1    | jede Sitzung            | → 2     | bleibt 1, in derselben Sitzung noch einmal
 *  2    | jede 2. Sitzung         | → 3     | → 1
 *  3    | jede 4. Sitzung         | → 4     | → 1
 *  4    | jede 8. Sitzung         | → 5     | → 2
 *  5    | Stichprobe, 16. Sitzung | bleibt  | → 2
 *
 * „gesichert“ = Fach 5 und mindestens acht Abrufe (Planungskonvention).
 * Der Abstand zählt ab der Sitzung, in der das Item zuletzt abgefragt wurde.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.IterLeitner = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const INTERVALL = Object.freeze({ 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 });
  const NACH_FEHLER = Object.freeze({ 1: 1, 2: 1, 3: 1, 4: 2, 5: 2 });
  const GESICHERT_ABRUFE = 8;
  const FEHLERLOG_MAX = 20;

  function neuesItem() {
    return { fach: 1, zuletzt: null, abrufe: 0, richtig: 0, fehler: 0, log: [] };
  }

  function istFaellig(item, sitzung) {
    if (!item || item.zuletzt === null || item.zuletzt === undefined) return true;
    return sitzung - item.zuletzt >= INTERVALL[item.fach];
  }

  /** Erstabfrage in einer Sitzung: verschiebt das Fach. */
  function bewerte(item, korrekt, sitzung, datumIso) {
    const it = item || neuesItem();
    const vorher = it.fach;
    it.abrufe += 1;
    it.zuletzt = sitzung;
    if (korrekt) {
      it.richtig += 1;
      it.fach = Math.min(5, it.fach + 1);
    } else {
      it.fehler += 1;
      it.fach = NACH_FEHLER[it.fach];
      it.log.push(datumIso);
      if (it.log.length > FEHLERLOG_MAX) it.log.splice(0, it.log.length - FEHLERLOG_MAX);
    }
    return { item: it, vorher, nachher: it.fach, nochmal: !korrekt && it.fach === 1 };
  }

  /** Wiederholung in derselben Sitzung (nach Fehler in Fach 1): zählt als Abruf, ändert das Fach nicht. */
  function wiederhole(item, korrekt, datumIso) {
    item.abrufe += 1;
    if (korrekt) item.richtig += 1;
    else {
      item.fehler += 1;
      item.log.push(datumIso);
      if (item.log.length > FEHLERLOG_MAX) item.log.splice(0, item.log.length - FEHLERLOG_MAX);
    }
    return item;
  }

  function gesichert(item) {
    return !!item && item.fach === 5 && item.abrufe >= GESICHERT_ABRUFE;
  }

  /**
   * Plant die Abfragen einer Sitzung.
   * ids: aktive Item-ids in Prioritätsreihenfolge für neue Items (zuletzt zugeschaltete Portion zuerst)
   * items: Zustand je id
   * Ergebnis: Liste von ids. Fällige vor neuen; innerhalb der fälligen niedrige Fächer und lange Überfälligkeit zuerst;
   * aus Fach 5 nur eine Stichprobe. minNeu Plätze bleiben für neue Items reserviert.
   */
  function plane(ids, items, sitzung, opt) {
    const o = Object.assign({ max: 40, maxNeu: 25, minNeu: 20, stichprobe5: 5, zufall: Math.random }, opt || {});
    const faellig = [], neu = [];
    for (const id of ids) {
      const it = items[id];
      if (!it || it.zuletzt === null || it.zuletzt === undefined) neu.push(id);
      else if (istFaellig(it, sitzung)) faellig.push(id);
    }
    const ueber = (id) => (sitzung - items[id].zuletzt) / INTERVALL[items[id].fach];
    faellig.sort((a, b) => items[a].fach - items[b].fach || ueber(b) - ueber(a));
    let aus5 = 0;
    const plan = [];
    // Plätze für neue Items freihalten, damit zugeschaltete Portionen nicht hinter fälligen verhungern
    const reserve = Math.min(o.minNeu, o.maxNeu, neu.length);
    for (const id of faellig) {
      if (plan.length >= o.max - reserve) break;
      if (items[id].fach === 5) {
        if (aus5 >= o.stichprobe5) continue;
        aus5 += 1;
      }
      plan.push(id);
    }
    const platz = Math.min(o.maxNeu, o.max - plan.length);
    plan.push(...neu.slice(0, Math.max(0, platz)));
    // mischen, damit gleiche Lektionen nicht als Block kommen
    for (let i = plan.length - 1; i > 0; i--) {
      const j = Math.floor(o.zufall() * (i + 1));
      [plan[i], plan[j]] = [plan[j], plan[i]];
    }
    return plan;
  }

  function faecher(ids, items) {
    const z = { neu: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, gesichert: 0 };
    for (const id of ids) {
      const it = items[id];
      if (!it || it.zuletzt === null || it.zuletzt === undefined) z.neu += 1;
      else z[it.fach] += 1;
      if (gesichert(it)) z.gesichert += 1;
    }
    return z;
  }

  return Object.freeze({ INTERVALL, NACH_FEHLER, GESICHERT_ABRUFE, neuesItem, istFaellig, bewerte, wiederhole, gesichert, plane, faecher });
});
