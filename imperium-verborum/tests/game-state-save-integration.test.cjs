const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const ImperiumSaveFile = require("../save-file.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const gameStateStart = html.indexOf("const GameState = (() => {");
const gameStateEnd = html.indexOf("// ui-render", gameStateStart);

assert.notEqual(gameStateStart, -1, "GameState module must be present");
assert.notEqual(gameStateEnd, -1, "GameState module must end before ui-render");

const gameStateSource = html.slice(gameStateStart, gameStateEnd);

class MemoryStorage {
  constructor(initial = {}) {
    this.values = new Map(Object.entries(initial));
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

function makeContent() {
  const regions = Array.from({ length: 14 }, (_, index) => ({
    id: `region-${index + 1}`,
    name: `Region ${index + 1}`,
    enemyStrength: 50 + index
  }));
  const libri = Array.from({ length: 7 }, (_, index) => ({
    n: index + 1,
    tenses: ["praesens"],
    classes: ["a", "e", "irreg"],
    mood: ["ind"],
    voice: ["akt"],
    nominal: []
  }));
  return { regions, libri, commanders: [], units: [], verbs: [], events: [] };
}

function loadGameState(initialStorage = {}) {
  const localStorage = new MemoryStorage(initialStorage);
  const context = vm.createContext({
    CONTENT: makeContent(),
    ImperiumSaveFile,
    localStorage,
    structuredClone,
    console
  });
  vm.runInContext(`${gameStateSource}\nglobalThis.__gameState = GameState;`, context);
  return { GameState: context.__gameState, localStorage };
}

test("portable export and import round-trip through the real GameState sanitizer", () => {
  const { GameState, localStorage } = loadGameState();
  const imported = GameState.get();
  imported.resources = { frumentum: 999, virtus: 37, auctoritas: 12 };
  imported.currentLiber = 2;
  imported.streak = 4;
  imported.currentCommand = { transient: true };
  imported.narrative.introSeen = true;

  const portableText = ImperiumSaveFile.serialize(imported, "2026-08-11T09:15:00.000Z");
  const result = GameState.importSaveFile(portableText);

  assert.equal(result.state.saveVersion, 4);
  assert.equal(result.state.resources.frumentum, 100, "sanitizer clamps imported resources");
  assert.equal(result.state.resources.virtus, 37);
  assert.equal(result.state.currentLiber, 2);
  assert.equal(result.state.currentCommand, null, "transient command is discarded");
  assert.equal(result.state.narrative.introSeen, true);

  const browserSave = JSON.parse(localStorage.getItem("imperium_verborum_save"));
  assert.equal(browserSave.resources.virtus, 37, "import refreshes the browser autosave");
  assert.equal(browserSave.currentCommand, null);

  const exported = ImperiumSaveFile.parse(GameState.exportSaveFile().text);
  assert.equal(exported.state.resources.virtus, 37);
  assert.equal(exported.state.currentCommand, null);
});

test("invalid portable import leaves both live state and browser autosave unchanged", () => {
  const { GameState, localStorage } = loadGameState();
  const valid = GameState.get();
  valid.resources.virtus = 42;
  GameState.importSaveFile(ImperiumSaveFile.serialize(valid, "2026-08-11T09:15:00.000Z"));
  const stateBefore = GameState.get();
  const storageBefore = localStorage.getItem("imperium_verborum_save");

  assert.throws(() => GameState.importSaveFile('{"format":"wrong"}'), /format/i);

  assert.deepEqual(GameState.get(), stateBefore);
  assert.equal(localStorage.getItem("imperium_verborum_save"), storageBefore);
});
