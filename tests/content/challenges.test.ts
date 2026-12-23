// The same hard limits as the cards, applied to content/challenges/challenges.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../../content/challenges/challenges.json';
import en from '../../src/i18n/en.json';
import { NEEDS_WASHABLE, OUTSIDERS_IN_DARE, bannedHits, touchHint } from '../../scripts/content-lib';
import { CHALLENGE_CATEGORIES, LANGS, MAX_CHARS, PROPS, SAFETY_NOTES, type Challenge } from '../../src/engine';

const ALL = data as unknown as Challenge[];
const MAX_TITLE = 32;

test('challenges have a valid shape and unique ids', () => {
  assert.equal(new Set(ALL.map((c) => c.id)).size, ALL.length);
  for (const c of ALL) {
    assert.match(c.id, /^challenge\.[a-z_]+$/);
    assert.ok(CHALLENGE_CATEGORIES.includes(c.category), c.id);
    assert.ok(['versus', 'together'].includes(c.kind), c.id);
    assert.ok(['calm', 'active', 'wild'].includes(c.energy), c.id);
    assert.ok(['all', 'teen', 'adult'].includes(c.audience), c.id);
    assert.ok([0, 1, 2, 3].includes(c.touch), c.id);
    assert.ok(c.props.every((p) => PROPS.includes(p)), c.id);
    assert.ok(c.safety === undefined || SAFETY_NOTES.includes(c.safety), c.id);
    assert.ok(c.seconds >= 10 && c.seconds <= 180, c.id);
    if (c.touch === 3) assert.equal(c.audience, 'adult', c.id);
    if (c.energy === 'wild') assert.ok(c.safety, `${c.id}: wild needs a safety note`);
    if (c.props.includes('water')) assert.equal(c.safety, 'water', c.id);
  }
});

test('challenge texts pass the content limits in every language', () => {
  const problems: string[] = [];
  for (const c of ALL) {
    for (const lang of LANGS) {
      const title = c.title[lang];
      const how = c.how[lang];
      if (!title || [...title].length > MAX_TITLE) problems.push(`${c.id} ${lang}: title length`);
      if (!how || [...how].length > MAX_CHARS) problems.push(`${c.id} ${lang}: text length ${[...(how ?? '')].length}`);
      const hits = bannedHits(`${title}. ${how}`, lang);
      if (hits.length) problems.push(`${c.id} ${lang}: banned ${hits.join(', ')}`);
    }
    if (c.steps) {
      const count = c.steps.en.length;
      if (count < 3 || count > 5) problems.push(`${c.id}: ${count} steps`);
      for (const lang of LANGS) {
        if (c.steps[lang]?.length !== count) problems.push(`${c.id} ${lang}: number of steps differs from English`);
        for (const s of c.steps[lang] ?? []) {
          if (!s || [...s].length > MAX_CHARS) problems.push(`${c.id} ${lang}: step length ${[...s].length}`);
          const bad = bannedHits(s, lang);
          if (bad.length) problems.push(`${c.id} ${lang}: banned ${bad.join(', ')} in a step`);
          if (lang === 'en' && (touchHint(s)?.min ?? 0) > c.touch) problems.push(`${c.id}: a step needs touch ${touchHint(s)?.min}`);
        }
      }
    }
    const hint = touchHint(c.how.en);
    if (hint && c.touch < hint.min) problems.push(`${c.id}: "${hint.label}" needs touch >= ${hint.min}, has ${c.touch}`);
    if (OUTSIDERS_IN_DARE.test(c.how.en)) problems.push(`${c.id}: involves outsiders`);
    if (NEEDS_WASHABLE.test(c.how.en) && !/\bwashable\b/i.test(c.how.en)) problems.push(`${c.id}: must say washable`);
  }
  assert.deepEqual(problems, []);
});

test('every category, prop, safety note and forfeit has a label', () => {
  const keys = [
    ...CHALLENGE_CATEGORIES.map((c) => `challenge.cat.${c}`),
    ...PROPS.map((p) => `challenge.prop.${p}`),
    ...SAFETY_NOTES.map((s) => `challenge.safety.${s}`),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `challenge.forfeit.${n}`),
  ];
  assert.deepEqual(keys.filter((k) => !(k in en)), []);
});
