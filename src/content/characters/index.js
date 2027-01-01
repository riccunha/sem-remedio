/* Everyone you can play. To add someone: write their file, then add one line here twice.
   See docs/ADD_A_CHARACTER.md. */
import child from './child.js';
import chair from './chair.js';
import pregnant from './pregnant.js';
import elder from './elder.js';
import parent from './parent.js';
import walker from './walker.js';
import judge from './judge.js';
import santa from './santa.js';
import pilar from './pilar.js';
import surfer from './surfer.js';
import bike from './bike.js';
import family from './family.js';
import blue from './blue.js';
import coder from './coder.js';
import returned from './returned.js';
import freshman from './freshman.js';
import erasmus from './erasmus.js';
import helper from './helper.js';
import tuba from './tuba.js';
import emigrant from './emigrant.js';

/* first the people of this town, then those who came along from Marginal */
export const CHARACTERS = [
  blue,
  coder,
  returned,
  freshman,
  erasmus,
  helper,
  tuba,
  emigrant,
  child,
  chair,
  pregnant,
  elder,
  parent,
  walker,
  judge,
  pilar,
  surfer,
  bike,
  family,
  santa,
];
export const byId = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

/* somebody with a season comes first in that month, until it ends */
export const inSeason = (c, today) => c.season === today.getMonth() + 1 && today.getDate() <= (c.seasonEnds || 31);
/* the list as players see it on that day. Out of season, they are not in town */
export const lineUp = (characters, today) => characters.filter((c) => !c.season || inSeason(c, today)).sort((a, b) => !!b.season - !!a.season);
