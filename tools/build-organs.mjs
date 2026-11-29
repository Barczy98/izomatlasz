// A belső szervek modellje (models/organs.glb) a BodyParts3D OBJ-archívumából.
//   node build-organs.mjs <partof.zip> <isa.zip>                → models/organs.glb
//   node build-organs.mjs <zip> [<zip>…] --list [regex]          → az archívumok szerkezeteinek neve (kereséshez)
// Forrás: BodyParts3D 4.0, © The Database Center for Life Science, CC BY-SA 2.1 JP
//   https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_BP3D_4.0_obj_99.zip  (egész szervek: szív, tüdő, máj, agy…)
//   https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip     (ami a „partof”-ból hiányzik, pl. a lép)
// A csúcsok BodyParts3D-koordinátában (mm) maradnak, ugyanúgy, mint az MRI-modellé; az app helyezi el mindkét testben.
import fs from 'fs';
import { fileURLToPath } from 'url';
import yauzl from 'yauzl';
import { Document } from '@gltf-transform/core';
import { weld, quantize, reorder, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { io, MeshoptSimplifier } from './lib.mjs';

const args = process.argv.slice(2), li = args.indexOf('--list');
const all = li >= 0 ? args.slice(0, li) : args, listRe = li >= 0 ? args[li + 1] : null;
const zips = all.filter((a) => /\.zip$/i.test(a));
// partof_element_parts.txt: melyik szerv (pl. „heart”) mely elemi fájlokból (FJ…) áll – a nagy szervek csak így rakhatók össze
const elemFile = all.find((a) => /\.txt$/i.test(a));
const ELEMS = {};
if (elemFile) for (const line of fs.readFileSync(elemFile, 'utf8').split(/\r?\n/).slice(1)) {
  const [, name, fj] = line.split('\t'); if (!fj) continue; (ELEMS[name.toLowerCase()] = ELEMS[name.toLowerCase()] || []).push(fj.trim());
}
// az összerakott szervből kihagyjuk a belső üregeket, ereket, idegeket (nem látszanak, csak a háromszögkeretet fogyasztják)
// (a „hepatovenous segment” a máj állományának egy szegmense, nem ér: azt megtartjuk)
const SKIP = /cavity|lumen|artery|\bveins?\b|nerve|plexus|valve|cusp|papillary|chorda|bronchial tree|biliary tree|duct|^(left |right )?(lateral|third|fourth) ventricle|aqueduct|choroid|ligament|mesentery|mesocolon|lymph/;
if (!zips.length) { console.error('Használat: node build-organs.mjs <zip> [<zip>…] [--list regex]'); process.exit(1); }

// [a BodyParts3D angol neve (pontosan), háromszög-keret]; a név alapján a lib/organs.js rendeli szervhez
const PICK = JSON.parse(fs.readFileSync(new URL('./organs-pick.json', import.meta.url)));

// fejléc: „# English name : heart” stb.; az első archívum az elsőbbségi (ha egy név mindkettőben megvan)
const index = [];
for (const zipPath of zips) {
  const zip = await new Promise((res, rej) => yauzl.open(zipPath, { lazyEntries: true, autoClose: false }, (e, z) => (e ? rej(e) : res(z))));
  const entries = [];
  await new Promise((res, rej) => { zip.on('entry', (en) => { entries.push(en); zip.readEntry(); }); zip.on('end', res); zip.on('error', rej); zip.readEntry(); });
  const readEntry = (en) => new Promise((res, rej) => zip.openReadStream(en, (e, s) => { if (e) return rej(e); const ch = []; s.on('data', (d) => ch.push(d)); s.on('end', () => res(Buffer.concat(ch))); s.on('error', rej); }));
  for (const en of entries.filter((e) => e.fileName.endsWith('.obj'))) {
    const txt = (await readEntry(en)).toString('utf8');
    const head = {}; for (const line of txt.split('\n', 40)) { if (line.startsWith('v ')) break; const m = line.match(/^#\s*([^:]+?)\s*:\s*(.*?)\s*$/); if (m) head[m[1]] = m[2]; }
    index.push({ name: (head['English name'] || '').toLowerCase(), file: head['File ID'], txt });
  }
  zip.close();
}
console.log('OBJ fájlok:', index.length);
if (li >= 0) {
  const re = new RegExp(listRe || '.', 'i');
  [...new Set(index.filter((x) => re.test(x.name)).map((x) => x.name))].sort().forEach((n) => console.log(n));
  process.exit(0);
}

function parseObj(txt) {
  const v = [], f = [];
  for (const line of txt.split('\n')) {
    if (line.startsWith('v ')) { const p = line.split(/\s+/); v.push(+p[1], +p[2], +p[3]); }
    else if (line.startsWith('f ')) { const p = line.trim().split(/\s+/).slice(1).map((s) => parseInt(s, 10) - 1); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); }
  }
  return { pos: new Float32Array(v), idx: new Uint32Array(f) };
}
function normals(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += nx; n[k + 1] += ny; n[k + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
// azonos helyen lévő csúcsok összevonása, hogy az egyszerűsítés ne tépje szét a felületet
function dedupe({ pos, idx }) {
  const map = new Map(), remap = new Uint32Array(pos.length / 3), out = [];
  for (let i = 0; i < pos.length / 3; i++) {
    const k = `${pos[i * 3].toFixed(3)},${pos[i * 3 + 1].toFixed(3)},${pos[i * 3 + 2].toFixed(3)}`;
    let j = map.get(k); if (j === undefined) { j = out.length / 3; map.set(k, j); out.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); }
    remap[i] = j;
  }
  return { pos: new Float32Array(out), idx: idx.map((i) => remap[i]) };
}
function compact(pos, idx) {
  const used = new Map(), out = [], ni = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { let j = used.get(idx[i]); if (j === undefined) { j = out.length / 3; used.set(idx[i], j); out.push(pos[idx[i] * 3], pos[idx[i] * 3 + 1], pos[idx[i] * 3 + 2]); } ni[i] = j; }
  return { pos: new Float32Array(out), idx: ni };
}

await io();
const doc = new Document(); const buf = doc.createBuffer(); const scene = doc.createScene('organs');
const mat = doc.createMaterial('organ');
let tris = 0;
const byFile = new Map(); index.forEach((x) => { if (!byFile.has(x.file)) byFile.set(x.file, x); });
function source(name) {
  const one = index.find((x) => x.name === name);
  if (one) return { file: one.file, parts: [one] };
  const parts = (ELEMS[name] || []).map((fj) => byFile.get(fj)).filter((x) => x && !SKIP.test(x.name));
  return parts.length ? { file: 'FJ×' + parts.length, parts } : null;
}
function merge(parts) {
  const ms = parts.map((p) => parseObj(p.txt)); let nv = 0, ni = 0; ms.forEach((m) => { nv += m.pos.length; ni += m.idx.length; });
  const pos = new Float32Array(nv), idx = new Uint32Array(ni); let ov = 0, oi = 0;
  for (const m of ms) { pos.set(m.pos, ov); for (let i = 0; i < m.idx.length; i++) idx[oi + i] = m.idx[i] + ov / 3; ov += m.pos.length; oi += m.idx.length; }
  return { pos, idx };
}
/* A BodyParts3D-ben a tüdőnek nincs felszíne, csak a hörgőfája és az erei (ezek elég sűrűn kitöltik a tüdő térfogatát).
   A tüdő formáját ezekből számoljuk: 3 mm-es voxelrácsban kitöltjük a fa körüli teret (zárás: tágítás, majd szűkítés),
   kivonjuk a szív helyét, simítjuk, és marching cubes-szal felszínt húzunk rá. */
function chamfer(grid, nx, ny, nz) { // távolság (voxelben) a legközelebbi kijelölt voxeltől
  const D = new Float32Array(nx * ny * nz).fill(1e9); grid.forEach((v, i) => { if (v) D[i] = 0; });
  const nb = []; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy || dz) nb.push([dx, dy, dz, Math.hypot(dx, dy, dz)]);
  const fw = nb.filter(([dx, dy, dz]) => dz < 0 || (dz === 0 && (dy < 0 || (dy === 0 && dx < 0)))), bw = nb.filter((n) => !fw.includes(n));
  const pass = (list, z0, z1, s) => { for (let z = z0; z !== z1; z += s) for (let y = s > 0 ? 0 : ny - 1; y !== (s > 0 ? ny : -1); y += s) for (let x = s > 0 ? 0 : nx - 1; x !== (s > 0 ? nx : -1); x += s) {
    const i = (z * ny + y) * nx + x; let d = D[i];
    for (const [dx, dy, dz, w] of list) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const v = D[(Z * ny + Y) * nx + X] + w; if (v < d) d = v; }
    D[i] = d; } };
  pass(fw, 0, nz, 1); pass(bw, nz - 1, -1, -1);
  return D;
}
async function lungSurface(pts, excl) {
  const { marchingCubes } = (await import('isosurface')).default;
  const VX = 3, R1 = 24 / VX, R2 = 16 / VX, RX = 5 / VX;
  const lo = [0, 1, 2].map((k) => Math.min(...pts.filter((_, i) => i % 3 === k)) - 30), hi = [0, 1, 2].map((k) => Math.max(...pts.filter((_, i) => i % 3 === k)) + 30);
  const [nx, ny, nz] = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / VX) + 1), N = nx * ny * nz;
  const vox = (P) => { const g = new Uint8Array(N); for (let i = 0; i < P.length; i += 3) { const x = Math.round((P[i] - lo[0]) / VX), y = Math.round((P[i + 1] - lo[1]) / VX), z = Math.round((P[i + 2] - lo[2]) / VX); if (x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz) g[(z * ny + y) * nx + x] = 1; } return g; };
  const dIn = chamfer(vox(pts), nx, ny, nz);
  const grown = dIn.map((d) => (d <= R1 ? 0 : 1)); // 1 = kívül
  // a kivonandó szervek teljes térfogata: a felszínük voxelei + amit kívülről (a felszínen át nem lépve) nem lehet elérni
  const ex = vox(excl), seen = new Uint8Array(N), q = [];
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!x || !y || !z || x === nx - 1 || y === ny - 1 || z === nz - 1) { const i = (z * ny + y) * nx + x; if (!ex[i]) { seen[i] = 1; q.push(i); } }
  while (q.length) { const i = q.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0;
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = (Z * ny + Y) * nx + X; if (!seen[j] && !ex[j]) { seen[j] = 1; q.push(j); } } }
  const solid = new Uint8Array(N); for (let i = 0; i < N; i++) solid[i] = seen[i] ? 0 : 1;
  const dOut = chamfer(grown, nx, ny, nz), dEx = chamfer(solid, nx, ny, nz);
  let f = new Float32Array(N); for (let i = 0; i < N; i++) f[i] = dOut[i] > R2 && dEx[i] > RX ? 1 : 0;
  for (let it = 0; it < 5; it++) { // simítás 3×3×3-as átlaggal
    const g = new Float32Array(N);
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { let s = 0; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += f[((z + dz) * ny + y + dy) * nx + x + dx]; g[(z * ny + y) * nx + x] = s / 27; }
    f = g;
  }
  const at = (x, y, z) => f[(Math.round(z) * ny + Math.round(y)) * nx + Math.round(x)] || 0;
  const r = marchingCubes([nx, ny, nz], (x, y, z) => 0.5 - at(x, y, z), [[0, 0, 0], [nx - 1, ny - 1, nz - 1]]);
  const pos = new Float32Array(r.positions.length * 3); r.positions.forEach((p, i) => { for (let k = 0; k < 3; k++) pos[i * 3 + k] = lo[k] + p[k] * VX; });
  const idx = new Uint32Array(r.cells.length * 3); r.cells.forEach((c, i) => { idx[i * 3] = c[0]; idx[i * 3 + 1] = c[1]; idx[i * 3 + 2] = c[2]; });
  // a háromszögek körüljárása kifelé nézzen: a normálisok átlagosan a középponttól elfelé mutassanak
  const c = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < pos.length; i += 3) s += pos[i]; return s / (pos.length / 3); }), nrm = normals(pos, idx);
  let dot = 0; for (let i = 0; i < pos.length; i += 3) dot += (pos[i] - c[0]) * nrm[i] + (pos[i + 1] - c[1]) * nrm[i + 1] + (pos[i + 2] - c[2]) * nrm[i + 2];
  if (dot < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  return { pos, idx };
}
const elemParts = (name) => (ELEMS[name] || []).map((fj) => byFile.get(fj)).filter(Boolean);
const LUNGS = new Set(['left lung', 'right lung']);

for (const [name, budget] of PICK) {
  let src = LUNGS.has(name) ? { file: 'hörgőfából számolva', parts: [] } : source(name);
  if (!src) { console.warn('NINCS találat:', name); continue; }
  const h = { name, file: src.file };
  {
    let m;
    if (LUNGS.has(name)) {
      // a tüdő nem nőhet bele a szomszédos szervekbe: a szív, a rekeszizom és az alatta lévő hasi szervek helyét kivonjuk
      const tree = merge(elemParts(name));
      const near = merge(['heart', 'diaphragm', 'liver', 'stomach', 'spleen'].flatMap((n) => { const s = source(n); return s ? s.parts : []; }));
      m = dedupe(await lungSurface(tree.pos, near.pos));
    } else m = dedupe(merge(src.parts));
    const target = Math.min(m.idx.length, budget * 3);
    if (target < m.idx.length) {
      const [s] = MeshoptSimplifier.simplify(m.idx, m.pos, 3, target, 0.02, ['LockBorder']);
      m = compact(m.pos, s);
    }
    tris += m.idx.length / 3;
    const prim = doc.createPrimitive()
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(m.pos).setBuffer(buf))
      .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals(m.pos, m.idx)).setBuffer(buf))
      .setIndices(doc.createAccessor().setType('SCALAR').setArray(m.idx).setBuffer(buf)).setMaterial(mat);
    const node = doc.createNode(h.name).setMesh(doc.createMesh(h.name).addPrimitive(prim)).setExtras({ name: h.name, bp3d: h.file });
    scene.addChild(node);
    console.log(h.name.padEnd(28), h.file, '→', m.idx.length / 3, 'háromszög');
  }
}
await doc.transform(weld(), quantize({ quantizePosition: 14, quantizeNormal: 8 }), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const IO = await io();
const OUT = fileURLToPath(new URL('../models/organs.glb', import.meta.url));
await IO.write(OUT, doc);
const size = fs.statSync(OUT).size;
console.log('Kész: models/organs.glb,', tris, 'háromszög,', (size / 1e6).toFixed(2), 'MB');
