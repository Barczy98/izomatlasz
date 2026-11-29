// Kiszámolja, hogyan kerül át egy BodyParts3D-koordinátájú (mm) test az atlasz-modellbe:
// a törzs közös csontjainak (csigolyák, bordák, szegycsont, medence) középpontjaira illesztett hasonlósági transzformáció.
// Kimenet: a mátrix, amit az index.html ATLAS_FROM_BP3D állandója használ.
import { io, meshPoints, centroid, fitSimilarity } from './lib.mjs';

const IO = await io();
const real = await IO.read('../models/skeleton.glb');
const atlas = await IO.read('../models/ecorche.glb');
// az appban az MRI-modell gyökere: x körül -90°, ×0,001 (mm → m)
const ROOT = [0.001, 0, 0, 0, 0, 0, -0.001, 0, 0, 0.001, 0, 0, 0, 0, 0, 1];
const pr = meshPoints(real, ROOT), pa = meshPoints(atlas);
const TRUNK = /vertebra$|\brib$|sternum|manubrium|xiphoid|hip bone|sacrum|clavicle/;
const A = [], B = [], names = [];
for (const n of Object.keys(pr)) {
  if (!TRUNK.test(n) || !pa[n] || /disk/.test(n)) continue;
  A.push(centroid(pr[n])); B.push(centroid(pa[n])); names.push(n);
}
// ugyanez BP3D-koordinátában (mm), hogy a mátrix közvetlenül az OBJ-csúcsokra alkalmazható legyen
const { M, s, rms, max } = fitSimilarity(A, B);
console.log('pairs', names.length, 'scale', s.toFixed(5), 'rms mm', (rms * 1000).toFixed(1), 'max mm', (max * 1000).toFixed(1));
const ROOTM = ROOT;
const { mul } = await import('./lib.mjs');
const full = mul(M, ROOTM); // BP3D mm → atlasz (app-tér)
console.log(JSON.stringify(full.map((v) => +v.toPrecision(7))));
