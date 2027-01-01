/* Two people who turn up now and then, and never on the same street. They cost nobody any patience: they are there for
   whoever notices. Where they stand is decided in street.js.
   The critic gives everybody a grade. When she grades the neighbors, they forget about you.
   The diva needs to be looked at. Ignore her and she faints, runs ahead and faints again, three times in all. Any neighbors
   she runs past start arguing with each other, and forget about you too. Walk right up to her and it was not her.
   Needs from the rules kit: G, S, say, box. */
import { TUNE } from './tune.js';

export function createGuests({ G, S, say, box }) {
  const T = TUNE.guest,
    her = S.guest;
  const critic = (me) => {
    if (her.mood === 'selfie' && me.x > her.x - T.sees) {
      her.mood = 'you';
      say('grade', { who: 'you' });
    } else if (her.mood === 'you' && me.x > her.x - T.turns) {
      her.mood = 'them';
      const group = S.gossips.find((g) => g.id === her.gossips);
      if (!group.done) group.busy = 'hurt';
      say('grade', { who: 'them' });
    }
  };
  const diva = (me, dt) => {
    if (her.mood === 'waits' && me.x > her.x - T.sees) {
      her.mood = 'poses';
      say('diva', { does: 'pose', n: her.faints });
    } else if (her.mood === 'poses') {
      if (!G.onRoad && Math.abs(me.x - her.x) < 0.9 && me.z - me.hz < T.close) {
        her.mood = 'hides';
        say('diva', { does: 'hide', n: her.faints });
      } else if (me.x - me.hx > her.x + T.passed) {
        her.mood = 'down';
        her.faints++;
        say('diva', { does: 'faint', n: her.faints });
      }
    } else if (her.mood === 'down' && her.stops.length && me.x > her.x + T.gone) {
      her.mood = 'runs';
      her.to = her.stops.shift();
    } else if (her.mood === 'runs') {
      her.x = Math.min(her.to, her.x + T.runs * dt);
      for (const g of S.gossips)
        if (!g.busy && !g.done && !G.chat && Math.abs(g.x - her.x) < 0.5) {
          g.busy = 'argue';
          say('diva', { does: 'stir', n: her.faints });
        }
      if (her.x === her.to) her.mood = 'waits';
    }
  };
  const stepGuest = (dt) => {
    if (!her) return;
    const me = box(G.x, G.z);
    if (her.k === 'critic') critic(me);
    else diva(me, dt);
  };
  return { stepGuest };
}
