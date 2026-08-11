const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('HTML contract wires the save-file module and accessible save controls', () => {
  assert.match(html, /<script[^>]+src=["'][^"']*save-file\.js["']/i);
  assert.match(html, /<button[^>]+id=["']saveExportButton["'][^>]*>/i);
  assert.match(html, /<button[^>]+id=["']saveImportButton["'][^>]*>/i);
  assert.match(html, /<input[^>]+id=["']saveFileInput["'][^>]*>/i);

  const fileInput = html.match(/<input\b[^>]*\bid=["']saveFileInput["'][^>]*>/i);
  assert.ok(fileInput, 'saveFileInput must be an input element');
  assert.match(fileInput[0], /\baccept=["'][^"']*(?:\.json|application\/json)[^"']*["']/i);
});

const saveFile = require('../save-file.js');

const representativeV4State = {
  saveVersion: 4,
  player: { name: 'Aurelia', rank: 'Legatus', xp: 820 },
  campaign: { currentRegion: 'Gallia', completedMissions: ['alesia-01'] },
  inventory: { denarii: 127, items: ['gladius', 'tabula'] },
  progress: { unlockedLessons: ['deklination-1', 'konjugation-2'] },
};

test('exports the documented format constants', () => {
  assert.equal(saveFile.FORMAT_ID, 'imperium-verborum-save');
  assert.equal(saveFile.FORMAT_VERSION, 1);
  assert.equal(saveFile.MAX_FILE_BYTES, 262144);
});

test('round-trips a representative v4 game state with export metadata', () => {
  const exportedAt = '2026-08-11T09:15:00.000Z';
  const envelope = saveFile.parse(saveFile.serialize(representativeV4State, exportedAt));

  assert.deepEqual(envelope, {
    format: 'imperium-verborum-save',
    formatVersion: 1,
    exportedAt,
    gameVersion: 4,
    state: representativeV4State,
  });
});

test('rejects malformed JSON', () => {
  assert.throws(() => saveFile.parse('{not json}'), /json|syntax|invalid/i);
});

test('rejects an unsupported format or format version', () => {
  const envelope = JSON.parse(saveFile.serialize(representativeV4State));
  assert.throws(() => saveFile.parse(JSON.stringify({ ...envelope, format: 'other-game-save' })), /format/i);
  assert.throws(() => saveFile.parse(JSON.stringify({ ...envelope, formatVersion: 2 })), /formatVersion|version/i);
});

test('rejects missing or non-object game state', () => {
  const envelope = JSON.parse(saveFile.serialize(representativeV4State));
  const { state, ...withoutState } = envelope;
  assert.throws(() => saveFile.parse(JSON.stringify(withoutState)), /state/i);
  assert.throws(() => saveFile.parse(JSON.stringify({ ...envelope, state: [] })), /state|object/i);
  assert.throws(() => saveFile.parse(JSON.stringify({ ...envelope, state: null })), /state|object/i);
});

test('rejects game states with an unsupported saveVersion', () => {
  for (const saveVersion of [0, 5, '4', undefined]) {
    const state = { ...representativeV4State };
    if (saveVersion === undefined) delete state.saveVersion;
    else state.saveVersion = saveVersion;
    assert.throws(() => saveFile.parse(saveFile.serialize(state)), /saveVersion|version/i);
  }
});

test('rejects UTF-8 save files larger than the byte limit', () => {
  const oversizedText = 'ä'.repeat(Math.ceil((saveFile.MAX_FILE_BYTES + 1) / Buffer.byteLength('ä')));
  assert.ok(Buffer.byteLength(oversizedText, 'utf8') > saveFile.MAX_FILE_BYTES);
  assert.throws(() => saveFile.parse(oversizedText), /size|byte|large|limit/i);
});

test('serialize does not mutate the supplied game state', () => {
  const state = structuredClone(representativeV4State);
  const before = structuredClone(state);
  saveFile.serialize(state, '2026-08-11T09:15:00.000Z');
  assert.deepEqual(state, before);
});
