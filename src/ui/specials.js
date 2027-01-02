/* The special characters you have found so far, remembered between visits. They are not part of the walk: they are extra,
   and this is what says so. A banner when one turns up, and a little collection under the characters. */
import { $, el, store } from './dom.js';
import { i18n } from './i18n.js';

export const SPECIALS = ['critic', 'diva'];
const SHOWN = 5; /* seconds */

export const found = () => (store.get('found') || '').split(',').filter((k) => SPECIALS.includes(k));
export const foundOf = () => `${found().length} / ${SPECIALS.length}`;

const picture = (k) => el('i', null, el('img', { src: `assets/special-${k}.png`, width: 56, height: 56, alt: '' }));

export function createSpecials() {
  let left = 0;
  const box = $('special');
  return {
    clear() {
      left = 0;
      box.classList.remove('on');
    },
    meet(k) {
      const L = i18n.words.special,
        before = found(),
        fresh = !before.includes(k);
      if (fresh) store.set('found', [...before, k].join(','));
      box.replaceChildren(
        picture(k),
        el('div', null, el('span', `★ ${L.title}`), el('b', L[k].name), el('span', fresh ? `${L.fresh} ${foundOf()}` : L.again)),
      );
      box.classList.add('on');
      left = SHOWN;
    },
    tick(dt) {
      if (left > 0 && (left -= dt) <= 0) box.classList.remove('on');
    },
    /* whoever has not been found is only a shape and a hint */
    translate() {
      const L = i18n.words.special,
        have = found();
      $('specials').replaceChildren(
        el('h3', null, `★ ${L.list} `, el('span', foundOf())),
        el('p', L.about),
        ...SPECIALS.map((k) =>
          have.includes(k)
            ? el('div', { className: 'sp' }, picture(k), el('div', null, el('b', L[k].name), el('span', L[k].known)))
            : el('div', { className: 'sp unknown' }, picture(k), el('div', null, el('b', '???'), el('span', L[k].hint))),
        ),
      );
    },
  };
}
