// Formprüfung für nouns.js: Referenzformen und Plausibilität der i-Stämme (Anlass: „mortum“ statt mortium).
// Aufruf: node --test orpheus_kasus_unterwelt/tests/
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'nouns.js'), 'utf8'), ctx);
const V = ctx.window.LATIN_VOCABULARY;
const find = (nom) => V.nouns.find((n) => n.nom === nom);
const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

test('Referenzformen: Genitiv Plural der 3. Deklination', () => {
  const soll = { 'mors': 'mortium', 'pars': 'partium', 'urbs': 'urbium', 'gēns': 'gentium', 'mōns': 'montium',
    'cīvis': 'cīvium', 'mare': 'marium', 'pater': 'patrum', 'rēx': 'rēgum', 'homō': 'hominum', 'iuvenis': 'iuvenum' };
  for (const [nom, gen] of Object.entries(soll)) assert.equal(V.formsFor(find(nom)).gen_pl, gen, nom);
});

test('Plausibilität: gleichsilbige und zweikonsonantige Nomen stehen in der Mischklasse', () => {
  const ausnahmen = new Set(['pater', 'iuvenis', 'mater', 'frater', 'canis', 'senex', 'sedes']);
  const fehler = [];
  for (const n of V.nouns) {
    if (n.type !== 'third') continue;
    const nom = strip(n.nom), gen = strip(n.gen);
    const stamm = gen.replace(/is$/, '');
    if (ausnahmen.has(nom)) continue;
    const gleichsilbig = /(is|es)$/.test(nom) && nom.slice(0, -2) === stamm;
    const einsilbig = (nom.match(/[aeiouy]+/g) || []).length === 1;
    if (gleichsilbig || (einsilbig && /[^aeiouy]{2}$/.test(stamm))) fehler.push(`${n.nom}, ${n.gen}`);
  }
  assert.deepEqual(fehler, []);
});
