/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: 'd06a93c192fb',
  chair: '98fb5a17ec95',
  pregnant: '6e249bd48b92',
  elder: 'f0e68b126a73',
  parent: 'd1f0d19ed410',
  walker: 'c68cd13c1883',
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
