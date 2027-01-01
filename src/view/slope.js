/* The street goes downhill, and only here. The rules, the models and the cameras all think it is flat: this lowers what is
   drawn, by how far along the street it is. So nobody walks slower or faster, and nothing else has to know.
   The town says where the street gets steeper, in content/cities, under `slope`. */
import { CITY } from '../content/city.js';

/* how many meters it takes to go from one slope to the next, so that there is no fold in the street */
const BEND = 16;

/* where the slope changes, and by how much */
const changes = (CITY.slope || []).map(({ from, down }, i, all) => ({ x: from, by: down - (i ? all[i - 1].down : 0) }));

/* how high the street is at x. 0 is the start */
export function rise(x) {
  let y = 0;
  for (const c of changes) {
    const t = Math.min(1, Math.max(0, (x - c.x) / BEND + 0.5));
    y -= c.by * ((BEND * t * t) / 2 + Math.max(0, x - c.x - BEND / 2));
  }
  return y;
}

const number = (n) => (Number.isInteger(n) ? n + '.0' : String(n));
/* the same, for the graphics card */
export const SHADER = `float rise(float x){float y=0.0,t;${changes
  .map(
    (c) =>
      `t=clamp((x-${number(c.x)})/${number(BEND)}+0.5,0.0,1.0);y-=(${number(c.by)})*(${number(BEND / 2)}*t*t+max(0.0,x-${number(c.x + BEND / 2)}));`,
  )
  .join('')}return y;}\n`;

let done = false;
/* teaches three.js about it, once: every material, the shadows, the sprites, and what is worth drawing at all */
export function tilt(T) {
  if (done || !changes.length) return;
  done = true;
  const swap = (place, key, from, to) => {
    if (!place[key].includes(from)) throw new Error(`slope: three.js has changed, look at ${key}`);
    place[key] = place[key].replace(from, to);
  };
  const { ShaderChunk, ShaderLib, Frustum, Sphere } = T;
  ShaderChunk.common += '\n' + SHADER;
  swap(
    ShaderChunk,
    'project_vertex',
    'mvPosition = modelViewMatrix * mvPosition;',
    'mvPosition = modelMatrix * mvPosition;\nmvPosition.y += rise( mvPosition.x );\nmvPosition = viewMatrix * mvPosition;',
  );
  swap(
    ShaderChunk,
    'worldpos_vertex',
    'worldPosition = modelMatrix * worldPosition;',
    'worldPosition = modelMatrix * worldPosition;\n\tworldPosition.y += rise( worldPosition.x );',
  );
  swap(
    ShaderLib.sprite,
    'vertexShader',
    'vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );',
    'vec4 mvPosition = modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\n\tmvPosition.y += rise( mvPosition.x );\n\tmvPosition = viewMatrix * mvPosition;',
  );
  /* three.js leaves out what the camera cannot see, and has to look for it where it is drawn */
  const ball = new Sphere();
  Frustum.prototype.intersectsObject = function (object) {
    const { geometry } = object;
    if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
    ball.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld);
    /* a long thing is not at one height, but at several */
    const { center, radius } = ball,
      y = rise(center.x);
    ball.radius += Math.max(Math.abs(rise(center.x - radius) - y), Math.abs(rise(center.x + radius) - y));
    center.y += y;
    return this.intersectsSphere(ball);
  };
  Frustum.prototype.intersectsSprite = function (sprite) {
    ball.center.set(0, 0, 0);
    ball.radius = 0.7071067811865476;
    ball.applyMatrix4(sprite.matrixWorld);
    ball.center.y += rise(ball.center.x);
    return this.intersectsSphere(ball);
  };
}
