# Add a character

1. **Copy a file.** In `src/content/characters/`, copy the character closest to yours, for example `blue.js` to `baker.js`.
2. **Change what is in it:**
   - `id`: the file name, `baker`.
   - `body`: half the width (`hz`) and half the length (`hx`) in meters, how far the shape reaches ahead of the person (`ox`, for a stroller), walking speed (`v`), and how tall they are (`height`, in meters). The width decides where the character fits; somebody short is hidden from drivers by a car parked near a crossing.
   - `traits`, one that helps and one that does not. On the way to school:

     | | |
     |---|---|
     | `replies`, `asks` | the right moment to ask it back is so many times longer; so many more remarks |
     | `stings`, `keeps` | remarks cost so many times as much; so many ideas survive a talk that should put them out |
     | `aloof`, `mute` | no idea ever goes out; there is no asking back |
     | `watched` | the neighbors watch for so many times as long |
     | `greeted` | the old ladies at the windows are glad to see them |
     | `brings`, `asked` | a thing they leave home with (`content/things.js`); the only load they are given (`content/loads.js`) |
     | `willing`, `gives` | other numbers for freeloaders, in place of `asker` in `rules/tune.js`; so many freeloaders get a present instead |
     | `chases`, `omens` | cats take their bad luck along; bad luck costs so many times as much |
     | `patience` | to start with |

     And where there are cars, or everywhere: `wheels` (ramps only), `vip` (everybody hurries), `police` (their own odds that the police answer, come and act, in place of the ones in `rules/tune.js`), `soothe` (comfort counts more), `reads` (knows the poem about the stone, and recites it), `scratches` (when a gap leaves less room to spare than this many meters, a car close by gets a scratch and the character pays for the paint), `roadCost` (how many times over the road wears on patience), `stopsClock` (the clock and patience wait while the power works).
   - `powerTime`, only with a `power`: how many seconds the power holds the player still. Make it as long as the animation.
   - `words`, in every language: `name`, `kind`, `good` and `bad` (on the card: what helps and what does not), and `remarks` (three or more pairs: what a neighbor says, and what she says when it is asked back). With a `power`, also `power` and `joke`. Optional: `own` (the narrator's line when a trait has just helped), `after` (the narrator's line when the power is used), `start` (said at the beginning), `road` (when forced into the road), `leave` (after walking through a house). `say` holds the shouts, drawn in pixel letters: capitals only. `say.inside` is what is heard through the wall.
   - `draw(kit)`: clothes and hair. `person({...})` does most of it; its options are listed in `src/view/people.js`. Add boxes with `new MeshBuilder().box(x, y, z, width, height, depth, color)`, explained in `src/view/kit.js`. The figure may also carry `stride` (how fast the legs go), `seated: true` (no bouncing), and on `parts.armL` or `parts.armR` `fix: 1` (the arm stays where you put it) or `slow: 1` (a cane).
   - `power(kit, c, x, z0, say, turn)`, optional, only for streets with cars: what happens to the car `c`, which stands at `x`, `z0`. `turn` counts from 0, for somebody with more than one power (see `elder.js`; then `after` is a list). Finish with it gone or flat.
   - `animate(me, { swing, moving, speed, dt, now, abyss })`, optional: anything else that moves while walking, like wheels or a dog. `abyss`: there is no road, only the drop. Whoever comes along uses `createFollower` from `src/view/follow.js`, as in `walker.js` and `family.js`.
   - `season`, optional: a month from 1 to 12 in which this character is in town, and comes first in the list. Nobody can choose them the rest of the year. `seasonEnds`, optional: the last day of that month this still holds.
   - `leaveHouse(kit, half, say)`, optional: a special way out of a house, like Santa's chimney.
3. **Add it to the list** in `src/content/characters/index.js`: one import, one name, with the people of this town. And to `src/content/release.js`, so that players can choose it.
4. **Add a portrait**, 56 × 56 pixels: `assets/who-baker.png`.
5. **Run `npm test`.** It says what is missing, and checks that the character can finish every street.

Tools you can use in a power, all from `kit`:

| | |
|---|---|
| `tween(seconds, k => ...)`, `wait(seconds)` | movement over time, with `k` going from 0 to 1; use with `await` |
| `me`, `myPlace()` | the character's figure, and where it stands |
| `off` | moves the figure without moving the player (`off.x`, `off.y`, `off.z`, `off.rz`). **Set it back to 0 at the end** |
| `bubble(text, x, y, z, seconds, who)` | a speech bubble |
| `puff(x, y, z, amount, speed)`, `drip(x, y, z)`, `jolt(strength)` | dust, drops, a shaking camera |
| `leave(c)`, `flatten(c)` | drive away; or stay flat enough to walk over |
| `prop(name, make)` | an object you bring along, made once |

Keep characters invented. They are types, not portraits of real neighbors.
