/* Whole walks, recorded. Four for each character, with random steering and buttons, and one fingerprint for each character of
   everything that happened. If you tidy the rules and mean to change nothing, nothing here may change.
   If you did mean to change how the game plays, run `npm run record` and commit the result. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from './walks.js';
import { CHARACTERS } from '../src/content/characters/index.js';

const RECORDED = {
  child: 'e8073e79a2ba',
  chair: 'f8838282229c',
  pregnant: '1f4fe25f0090',
  elder: '5cdd5d67a93c',
  parent: 'f3c360b810d8',
  walker: '3c8d8ece0d48',
  judge: '336c251aafe5',
  pilar: '1d085012017b',
  surfer: 'a142262822fc',
  bike: 'dc26ba8a4239',
  family: '7dce45c2f90b',
  santa: '8bbee0333e5b',
};

test('recorded walks still go exactly the same way', () => {
  assert.deepEqual(Object.fromEntries(CHARACTERS.map(({ id }) => [id, fingerprint(id)])), RECORDED);
});
