// Übernommen aus imperium-verborum/save-file.js (Speicherexport mit Format- und Größenprüfung);
// geändert sind nur Formatkennung, zulässige saveVersion, Größengrenze (1 MiB) und der globale Name.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.IterSaveFile = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FORMAT_ID = "iter-mercatoris-save";
  const FORMAT_VERSION = 1;
  const MAX_FILE_BYTES = 1048576;

  function utf8ByteLength(text) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(text).length;
    if (typeof Buffer !== "undefined") return Buffer.byteLength(text, "utf8");
    return unescape(encodeURIComponent(text)).length;
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function assertState(state) {
    if (!isPlainObject(state)) throw new Error("Der state-Spielstand muss ein Objekt sein.");
    if (!Number.isInteger(state.saveVersion) || state.saveVersion < 1 || state.saveVersion > 1) {
      throw new Error("Die saveVersion des Spielstands wird nicht unterstützt.");
    }
  }

  function assertIsoDate(value) {
    if (typeof value !== "string" || Number.isNaN(Date.parse(value)) || new Date(value).toISOString() !== value) {
      throw new Error("Das Exportdatum ist kein gültiges ISO-Datum.");
    }
  }

  function assertSize(text) {
    if (utf8ByteLength(text) > MAX_FILE_BYTES) {
      throw new Error("Die Speicherdatei überschreitet das Größenlimit.");
    }
  }

  function serialize(state, exportedAt) {
    assertState(state);
    const timestamp = exportedAt === undefined ? new Date().toISOString() : exportedAt;
    assertIsoDate(timestamp);
    const text = JSON.stringify({
      format: FORMAT_ID,
      formatVersion: FORMAT_VERSION,
      exportedAt: timestamp,
      gameVersion: state.saveVersion,
      state: state
    });
    assertSize(text);
    return text;
  }

  function parse(text) {
    if (typeof text !== "string") throw new Error("Die Speicherdatei muss Text enthalten.");
    assertSize(text);
    let envelope;
    try {
      envelope = JSON.parse(text);
    } catch (error) {
      throw new Error("Die Speicherdatei enthält ungültiges JSON.");
    }
    if (!isPlainObject(envelope)) throw new Error("Die Speicherdatei hat ein ungültiges Format.");
    if (envelope.format !== FORMAT_ID) throw new Error("Das Speicherdatei-Format wird nicht unterstützt.");
    if (envelope.formatVersion !== FORMAT_VERSION) throw new Error("Die Speicherdatei-Version wird nicht unterstützt.");
    assertIsoDate(envelope.exportedAt);
    assertState(envelope.state);
    if (envelope.gameVersion !== envelope.state.saveVersion) {
      throw new Error("Die Spielversionsangaben stimmen nicht überein.");
    }
    return envelope;
  }

  return Object.freeze({ FORMAT_ID, FORMAT_VERSION, MAX_FILE_BYTES, serialize, parse });
});
