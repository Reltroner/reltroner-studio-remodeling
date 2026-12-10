import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../content/${path}.md`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const history = read('events/cutter-rediscovery');
const timeline = read('events/history-timeline');

const year = (pattern) => {
  const row = history.split('\n').find(line => /^\| \d{4} BAC \|/.test(line) && pattern.test(line));
  assert.ok(row, `Missing historical event ${pattern}`);
  return Number(row.slice(2, 6));
};

const milestones = {
  arrival: /First Depeisitian Arrival/,
  foundation: /Foundation of sovereign Stelpadland/,
  investigation: /Early Cutter investigation/,
  cistheta: /Cisthetan emissaries/,
  rediscovery: /Archimedes solves the mystery/,
  wave: /First Depeisit Wave/,
  depcutland: /founds Depcutland/,
  crisis: /Depeisit Economic Crisis/,
};

for (const [earlier, later, duration] of [
  ['arrival', 'foundation', 8], ['arrival', 'investigation', 500],
  ['investigation', 'rediscovery', 1139], ['arrival', 'rediscovery', 1639],
  ['cistheta', 'rediscovery', 5], ['rediscovery', 'wave', 40], ['arrival', 'wave', 1679],
  ['wave', 'depcutland', 90], ['depcutland', 'crisis', 64], ['foundation', 'wave', 1671],
]) {
  test(`${earlier} precedes ${later} by ${duration} civil years`, () => {
    assert.equal(year(milestones[earlier]) - year(milestones[later]), duration);
  });
}

test('all 110 expedition members survived, without a claim about the number injured', () => {
  const employeeCount = Number(/Schrödinger himself and (\d+) employees/.exec(history)?.[1]);
  const survivors = Number(/All (\d+) expedition members survived/.exec(history)?.[1]);
  assert.equal(employeeCount + 1, 110);
  assert.equal(survivors / (employeeCount + 1), 1);
  assert.match(history, /\| OC-05 \| Injury counts and severity \|/);
});

const ancestry = [...history.matchAll(/^\| (.+?) \| (.+?) \| ((?:Direct lineal )?biological [^|]+?) \| (3|Unknown) \|$/gim)];
function ancestorsOf(person, path = new Set()) {
  assert.ok(!path.has(person), 'Cyclic ancestry');
  path.add(person);
  const ancestors = ancestry.filter(([, , descendant]) => descendant === person).flatMap(([, ancestor]) =>
    [ancestor, ...ancestorsOf(ancestor, path)]);
  path.delete(person);
  return ancestors;
}

test('five declared ancestry rows preserve both verified great-grandparent depths', () => {
  assert.equal(ancestry.length, 5);
  assert.deepEqual(ancestry.filter(([, , , , depth]) => depth === '3').map(edge => edge.slice(1, 3)),
    [['Cut', 'Schrödinger Cutter'], ['Michelognale Cutter', 'Cutter Glouster']]);
});

test('transitive ancestry includes Cut for Watson and Glouster without synthetic links', () => {
  assert.deepEqual(ancestorsOf('Dr. Westley Watson'), ['Archimedes Cutter', 'Cut']);
  assert.deepEqual(ancestorsOf('Cutter Glouster'), ['Michelognale Cutter', 'Cut']);
  assert.deepEqual(ancestorsOf('Archimedes Cutter'), ['Cut']);
  assert.deepEqual(ancestorsOf('Michelognale Cutter'), ['Cut']);
});

test('founder roles, sovereign origin and distinct historical phases remain explicit', () => {
  assert.match(history, /Scot Stetson remains its Founding Father, while Schrödinger Cutter is recognized as its Official Co-Founder/);
  assert.match(read('factions/stelpadland'), /Official Co-Founder/);
  assert.match(history, /diplomatic relations with sovereign Stelpadland while directing colonial development toward other territories/);
  assert.match(history, /first exploratory arrival in 2890 BAC/);
  assert.match(timeline, /### 2890 BAC — First Depeisitian Arrival/);
  assert.match(timeline, /### 1211 BAC — First Depeisit Wave/);
  assert.match(timeline, /frontier exploration from Stelhaven began before the first Depeisitian arrival/);
  assert.ok(timeline.indexOf('### 1251 BAC —') < timeline.indexOf('### 1234 BAC —'));
});

test('open details and archive boundaries stay explicit', () => {
  const unknowns = [...history.matchAll(/^\| (OC-\d\d) \|/gm)].map(match => match[1]);
  assert.deepEqual(unknowns, Array.from({ length: 12 }, (_, i) => `OC-${String(i + 1).padStart(2, '0')}`));
  assert.doesNotMatch(history, /1285 BAC|1255 BAC|1225 BAC|1195 BAC|age 74/);
  assert.match(history, /whether Cut received them remains unknown/);
  assert.match(timeline, /archive-transfer mechanism remains open/);
  assert.match(read('characters/westley-watson'), /intermediate generations and the Cutter-to-Watson surname change open/);
  assert.match(read('events/tron-cut-ancestral-lineage'), /Altair's biological relationship to Tron remains undocumented/);
});

const witnesses = [
  ['SC1-B', /reach Asthortera in 2890 BAC/], ['SC2-B', /privately owned research enterprise/],
  ['SC3-A', /first Depeisitian expedition to reach Asthortera/], ['SC4-B', /Navigation disturbances and technical damage/],
  ['SC5-C', /initially stranded the expedition/], ['SC6-B', /whether Cut received them remains unknown/],
  ['SC7-A', /Official Co-Founder/], ['SC8-B', /employment arrangements were restructured/],
  ['SC9-A', /contributed scientific research perspectives/], ['SC10-C', /Kalgered conducted security and diplomatic evaluations/],
  ['SC11-B', /after the destructive institutional fracture/], ['SC12-D', /national recognition rests on his co-founding role/],
  ['CR1-B', /In 2390 BAC, five hundred years/], ['CR2-C', /In 1251 BAC, Archimedes Cutter/],
  ['CR3-C', /combining Depeisitian expedition records with Stelpadian historical documentation/],
  ['CR4-D', /progressively established that:[\s\S]*reached Asthortera[\s\S]*All 110[\s\S]*official co-founder/],
  ['CR5-D', /descendants responded in different ways/], ['CR6-D', /public and institutional interest/],
  ['CR7-C', /supported by Cisthetan verification/], ['CR8-B', /major intellectual catalyst/],
  ['CR9-D', /technological, economic, institutional, and political factors/], ['CR10-C', /Ancestry conveyed no privilege/],
  ['CL1-D', /precise degree of kinship remains undocumented/], ['CL2-D', /initially experienced disagreements[\s\S]*collaborative professional relationship/],
  ['CL3-B', /Archimedes also participated/], ['CL4-C', /motivations combined scientific, economic, and strategic interests/],
  ['CL5-C', /coalition of public, private, and scientific institutions/], ['CL6-B', /Westley is aware of Archimedes[\s\S]*remains incomplete/],
  ['CL7-C', /biological great-grandson of Michelognale Cutter/], ['CL8-D', /diplomatic relations with sovereign Stelpadland while directing colonial development toward other territories/],
];

test('every selected decision has a source witness outside the decision registry', (context) => {
  const prose = history.slice(0, history.indexOf('## Creator-selected decisions'));
  const ids = [...history.matchAll(/^\| ((?:SC|CR|CL)\d+-[A-D]) \|/gm)].map(match => match[1]);
  assert.deepEqual(ids, witnesses.map(([id]) => id));
  for (const [id, pattern] of witnesses) {
    assert.match(prose, pattern, id);
    context.diagnostic(`${id} — ${pattern.source}`);
  }
});
