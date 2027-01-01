/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  blue: '3f4a0df70012',
  coder: '9186720d0ea2',
  returned: '587a72d145c2',
  freshman: 'a71fecd2ce16',
  erasmus: '2fca47ab77ca',
  helper: '123a04902359',
  tuba: 'c4bdc77c6f0a',
  emigrant: '4eef9dc3cb8d',
  child: 'd06a93c192fb',
  chair: '98fb5a17ec95',
  pregnant: '6e249bd48b92',
  elder: 'f0e68b126a73',
  parent: 'd1f0d19ed410',
  walker: '9ef7526a06de',
  judge: 'bddb59ef7f18',
  pilar: 'bdc0ee7fc723',
  surfer: '87e114deb570',
  bike: '8ce6daed2dda',
  family: 'a7e9a55cc0e0',
  santa: 'c0da49f4b77c',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
