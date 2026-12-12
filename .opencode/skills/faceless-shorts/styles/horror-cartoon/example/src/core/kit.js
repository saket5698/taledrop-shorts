// Horror Cartoon v2: cinematic 2D folk horror. Deep gradient nights, moon bloom,
// layered silhouettes, rim-lit faces, one warm lamp. Flat vector art, no images.
// The engine is split into small modules; this file keeps the stable `import * as K` API.
export * from './base.js';
export * from './fx.js';
export { windowPane, door, cot, table, pot, lamp, lantern, shelf, mat, herbs, handprint } from './props.js';
export { head, bigHead, person, hoodSilhouette, shadowHand } from './people.js';
export { village, room, doorClose, windowClose, hallway } from './scenes.js';
export { shadowWall, bigFace, morning, handprintClose } from './beats.js';
export { titleOverlay, endOverlay, CAPLOOK, captionBar, captionScrim } from './cards.js';
