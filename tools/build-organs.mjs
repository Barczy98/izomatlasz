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
if (process.env.ODBG) { // hibakereséshez: egy szerv elemi fájljai névvel és befoglaló dobozzal
  const byF = new Map(index.map((x) => [x.file, x]));
  for (const fj of ELEMS[process.env.ODBG] || []) { const x = byF.get(fj); if (!x) { console.log(fj, '(nincs)'); continue; }
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const l of x.txt.split('\n')) if (l.startsWith('v ')) { const v = l.split(/\s+/).slice(1, 4).map(Number); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } }
    console.log(fj, SKIP.test(x.name) ? 'SKIP' : '    ', x.name.padEnd(40), lo.map((v, k) => v.toFixed(0) + '..' + hi[k].toFixed(0)).join('  ')); }
  const one = index.find((x) => x.name === process.env.ODBG); console.log('egész fájl:', one ? one.file : '-');
  process.exit(0);
}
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
  // ha a szerv több elemi fájlból áll, az összeállítás az elsőbbségi: egy azonos nevű egyedi fájl lehet csak a fele
  // (pl. a „cerebellum” fájl csak a kisagy egyik oldala)
  const parts = (ELEMS[name] || []).map((fj) => byFile.get(fj)).filter((x) => x && !SKIP.test(x.name));
  const one = index.find((x) => x.name === name);
  // két (vagy több) azonos nevű fél → az összeállítás kell; ha viszont van egész fájl és mellette más nevű rész (pl. a hasnyálmirigy
  // „állománya”), az egymásra lógna, ezért ilyenkor az egész fájl marad
  if (parts.length > 1 && (!one || parts.every((p) => p.name === name))) return { file: 'FJ×' + parts.length, parts };
  if (one) return { file: one.file, parts: [one] };
  return parts.length ? { file: 'FJ×' + parts.length, parts } : null;
}
function merge(parts) {
  const ms = parts.map((p) => parseObj(p.txt)); let nv = 0, ni = 0; ms.forEach((m) => { nv += m.pos.length; ni += m.idx.length; });
  const pos = new Float32Array(nv), idx = new Uint32Array(ni); let ov = 0, oi = 0;
  for (const m of ms) { pos.set(m.pos, ov); for (let i = 0; i < m.idx.length; i++) idx[oi + i] = m.idx[i] + ov / 3; ov += m.pos.length; oi += m.idx.length; }
  return { pos, idx };
}
/* ---------- Voxeles segédfüggvények (tüdő, szív) ---------- */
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
function makeGrid(lo, hi, VX) {
  const [nx, ny, nz] = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / VX) + 1), N = nx * ny * nz;
  const G = { lo, VX, nx, ny, nz, N };
  G.vox = (P) => { const g = new Uint8Array(N); for (let i = 0; i < P.length; i += 3) { const x = Math.round((P[i] - lo[0]) / VX), y = Math.round((P[i + 1] - lo[1]) / VX), z = Math.round((P[i + 2] - lo[2]) / VX); if (x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz) g[(z * ny + y) * nx + x] = 1; } return g; };
  // egy (zárt) felszín teljes térfogata: a felszín voxelei + amit kívülről a felszínen át nem lépve nem lehet elérni
  G.solid = (P) => {
    const ex = G.vox(P), seen = new Uint8Array(N), q = [];
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!x || !y || !z || x === nx - 1 || y === ny - 1 || z === nz - 1) { const i = (z * ny + y) * nx + x; if (!ex[i]) { seen[i] = 1; q.push(i); } }
    while (q.length) { const i = q.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = (Z * ny + Y) * nx + X; if (!seen[j] && !ex[j]) { seen[j] = 1; q.push(j); } } }
    const s = new Uint8Array(N); for (let i = 0; i < N; i++) s[i] = seen[i] ? 0 : 1; return s;
  };
  G.dist = (mask) => chamfer(mask, nx, ny, nz).map((d) => d * VX); // mm-ben
  // csak a legnagyobb összefüggő darab marad (a leszakadt foszlányok eltűnnek)
  G.largest = (mask) => {
    const lab = new Int32Array(N); let best = 0, bestN = 0, cur = 0;
    for (let s = 0; s < N; s++) { if (!mask[s] || lab[s]) continue; cur++; let n = 0; const q = [s]; lab[s] = cur;
      while (q.length) { const i = q.pop(); n++; const x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0;
        for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = (Z * ny + Y) * nx + X; if (mask[j] && !lab[j]) { lab[j] = cur; q.push(j); } } }
      if (n > bestN) { bestN = n; best = cur; } }
    return mask.map((_, i) => (lab[i] === best ? 1 : 0));
  };
  return G;
}
// felszín egy 0/1 térfogat köré: simítás, marching cubes, kifelé néző háromszögek
async function surfaceOf(G, mask, blur) {
  const { marchingCubes } = (await import('isosurface')).default;
  const { nx, ny, nz, N, lo, VX } = G;
  // a térfogat belsejében maradt üregeket kitöltjük (különben belső héjak keletkeznének, pl. a szív kamráiban)
  { const seen = new Uint8Array(N), q = [];
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!x || !y || !z || x === nx - 1 || y === ny - 1 || z === nz - 1) { const i = (z * ny + y) * nx + x; if (!mask[i]) { seen[i] = 1; q.push(i); } }
    while (q.length) { const i = q.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = (Z * ny + Y) * nx + X; if (!seen[j] && !mask[j]) { seen[j] = 1; q.push(j); } } }
    mask = mask.map((v, i) => (v || !seen[i] ? 1 : 0)); }
  let f = Float32Array.from(mask);
  for (let it = 0; it < blur; it++) { // simítás 3×3×3-as átlaggal
    const g = new Float32Array(N);
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { let s = 0; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += f[((z + dz) * ny + y + dy) * nx + x + dx]; g[(z * ny + y) * nx + x] = s / 27; }
    f = g;
  }
  const at = (x, y, z) => f[(Math.round(z) * ny + Math.round(y)) * nx + Math.round(x)] || 0;
  const r = marchingCubes([nx, ny, nz], (x, y, z) => 0.5 - at(x, y, z), [[0, 0, 0], [nx - 1, ny - 1, nz - 1]]);
  const pos0 = new Float32Array(r.positions.length * 3); r.positions.forEach((p, i) => { for (let k = 0; k < 3; k++) pos0[i * 3 + k] = lo[k] + p[k] * VX; });
  const idx0 = new Uint32Array(r.cells.length * 3); r.cells.forEach((c, i) => { idx0[i * 3] = c[0]; idx0[i * 3 + 1] = c[1]; idx0[i * 3 + 2] = c[2]; });
  // csak a fő felszín marad: a simítás után visszamaradt apró foszlányokat (a teljes 3%-a alatt) eldobjuk
  const dd = dedupe({ pos: pos0, idx: idx0 }), nv = dd.pos.length / 3, par = Int32Array.from({ length: nv }, (_, i) => i);
  const fnd = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < dd.idx.length; i += 3) { const a = fnd(dd.idx[i]); par[fnd(dd.idx[i + 1])] = a; par[fnd(dd.idx[i + 2])] = a; }
  const cnt = {}; for (let i = 0; i < nv; i++) { const r0 = fnd(i); cnt[r0] = (cnt[r0] || 0) + 1; }
  const keep = dd.idx.filter((_, i) => cnt[fnd(dd.idx[i - (i % 3)])] >= nv * 0.03);
  const { pos, idx } = compact(dd.pos, keep);
  // a háromszögek körüljárása kifelé nézzen: a normálisok átlagosan a középponttól elfelé mutassanak
  const c = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < pos.length; i += 3) s += pos[i]; return s / (pos.length / 3); }), nrm = normals(pos, idx);
  let dot = 0; for (let i = 0; i < pos.length; i += 3) dot += (pos[i] - c[0]) * nrm[i] + (pos[i + 1] - c[1]) * nrm[i + 1] + (pos[i + 2] - c[2]) * nrm[i + 2];
  if (dot < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  return { pos, idx };
}
const named = (re) => { const seen = new Set(); return index.filter((x) => re.test(x.name) && !seen.has(x.name) && seen.add(x.name)); };
const ptsOf = (parts) => merge(parts).pos;
const bboxOf = (P, pad) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return [lo.map((v) => v - pad), hi.map((v) => v + pad)]; };
function hull2(pts) { // 2D konvex burok (monoton lánc)
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// a pont a (konvex, órajárással ellentétes) sokszögön belül van-e, legalább m mm-rel a széle előtt
const insideBy = (H, x, y, m) => { if (H.length < 3) return false; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1; if ((ex * (y - a[1]) - ey * (x - a[0])) / l < m) return false; } return true; };

/* A szív: a BodyParts3D „heart” listájából hiányzik a kamrák fala (az a külön „wall of ventricle” fájlban van), a pitvarfalak pedig
   csak vékony héjak. Ezért a falakból és az üregekből tömör térfogatot rakunk össze, és arra húzunk egyetlen sima felszínt. */
let HEART = null;
async function heartMesh() {
  if (HEART) return HEART;
  // a szív minden eleme (falak, üregek, billentyűk, a felszínén futó koszorúerek) + a kamrák fala; a falak nyitott héjak,
  // ezért nem kitöltjük, hanem zárjuk: 10 mm-es tágítás, majd 7 mm-es szűkítés → tömör, zárt szív
  const fjs = new Set(ELEMS['heart'] || []);
  const parts = index.filter((x) => fjs.has(x.file)).concat(named(/^wall of (left |right )?ventricle$/));
  const P = ptsOf(parts), [lo, hi] = bboxOf(P, 16), G = makeGrid(lo, hi, 1.5);
  const grown = G.dist(G.vox(P)).map((d) => (d <= 10 ? 1 : 0));
  const vol = G.dist(grown.map((v) => 1 - v)).map((d) => (d > 7 ? 1 : 0));
  HEART = { G, vol, mesh: await surfaceOf(G, G.largest(vol), 2), n: parts.length };
  return HEART;
}

/* A tüdő: a BodyParts3D-ben nincs tüdőfelszín, csak a hörgőfa és az erek. A tüdő a mellüreg két oldalát tölti ki, ezért így számoljuk:
   a bordakosár belseje (szeletenként a bordák, bordaporcok, szegycsont és csigolyák konvex burka, 4 mm-rel beljebb),
   a rekeszizom kupolája fölött, a gátorüregi szervek (szív, nagyerek, légcső, főhörgők, nyelőcső, csecsemőmirigy) és a gerinc nélkül,
   a test középvonalától jobbra vagy balra; a legnagyobb összefüggő darab, simítva. */
let THORAX = null;
async function thorax() {
  if (THORAX) return THORAX;
  const cage = named(/(^(left|right) .*(rib|costal cartilage)$)|sternum|^xiphoid process$|thoracic vertebra$/);
  const C = ptsOf(cage), [lo, hi] = bboxOf(C, 6), G = makeGrid(lo, hi, 3), { nx, ny, nz, N, VX } = G;
  const H = await heartMesh();
  const medi = named(/^(ascending aorta|arch of aorta|descending thoracic aorta|pulmonary trunk|superior vena cava|inferior vena cava|trachea|left main bronchus|right main bronchus proper|esophagus|thymus|left lobe of thymus|right lobe of thymus)$/)
    .concat(named(/thoracic vertebra$/), named(/^(liver|stomach|spleen)$/));
  const block = new Uint8Array(N);
  for (const p of medi) { const s = G.solid(ptsOf([p])); for (let i = 0; i < N; i++) if (s[i]) block[i] = 1; }
  const hs = G.solid(H.mesh.pos); for (let i = 0; i < N; i++) if (hs[i]) block[i] = 1;
  const dBlock = G.dist(block);
  // szívbevágás: a szív előtt (elölről nézve) ne legyen tüdő, csak a szív szélein fedjen rá 12 mm-t, ahogy a valóságban
  const hf = new Float32Array(nx * nz).fill(1e9); // oszloponként (x, z) a szív legelső pontja (BodyParts3D: -y = elöl)
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (hs[(z * ny + y) * nx + x]) hf[z * nx + x] = Math.min(hf[z * nx + x], lo[1] + y * VX);
  const foot = new Uint8Array(nx * nz), sh = Math.round(12 / VX);
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { let ok = hf[z * nx + x] < 1e8; for (let d = -sh; ok && d <= sh; d++) for (const [X, Z] of [[x + d, z], [x, z + d]]) if (X < 0 || Z < 0 || X >= nx || Z >= nz || hf[Z * nx + X] > 1e8) ok = false; foot[z * nx + x] = ok ? 1 : 0; }
  // rekeszizom: oszloponként a legmagasabb pontja; a lyukakat a szomszédokból töltjük ki
  const D = ptsOf(named(/^diaphragm$/)), hm = new Float32Array(nx * ny).fill(-1e9);
  for (let i = 0; i < D.length; i += 3) { const x = Math.round((D[i] - lo[0]) / VX), y = Math.round((D[i + 1] - lo[1]) / VX); if (x >= 0 && y >= 0 && x < nx && y < ny) hm[y * nx + x] = Math.max(hm[y * nx + x], D[i + 2]); }
  // minden lyukat kitöltünk (ahol nem maradt érték, ott „lefolyt” a tüdő alja), aztán simítjuk, hogy sima kupola legyen
  for (let left = 1; left;) { left = 0; const c = hm.slice(); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (c[y * nx + x] > -1e8) continue; let m = -1e9; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < nx && Y < ny) m = Math.max(m, c[Y * nx + X]); } hm[y * nx + x] = m; if (m < -1e8) left = 1; } }
  for (let it = 0; it < 6; it++) { const c = hm.slice(); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < nx && Y < ny) { s += c[Y * nx + X]; n++; } } hm[y * nx + x] = s / n; } }
  // szeletenként a bordakosár konvex burka – a csigolyák nélkül, így a tüdő nem nő a tövisnyúlványok mögé
  const R = ptsOf(named(/(^(left|right) .*(rib|costal cartilage)$)|sternum|^xiphoid process$/));
  const hulls = []; for (let z = 0; z < nz; z++) { const zz = lo[2] + z * VX, sl = []; for (let i = 0; i < R.length; i += 3) if (Math.abs(R[i + 2] - zz) <= 18) sl.push([R[i], R[i + 1]]); hulls.push(hull2(sl)); }
  // a gerinc szeletenként: a csigolyatest eleje és közepe (x); mögötte a középvonal két oldalán nincs tüdő
  const V = ptsOf(named(/thoracic vertebra$/)), spine = [];
  for (let z = 0; z < nz; z++) { const zz = lo[2] + z * VX; let fy = 1e9, sx = 0, n = 0; for (let i = 0; i < V.length; i += 3) if (Math.abs(V[i + 2] - zz) <= 6) { fy = Math.min(fy, V[i + 1]); sx += V[i]; n++; } spine.push(n ? { fy, sx: sx / n } : null); }
  for (let z = 0; z < nz; z++) if (!spine[z]) { let d = 1; while (!spine[z - d] && !spine[z + d] && d < nz) d++; spine[z] = { ...(spine[z - d] || spine[z + d]) }; }
  const mid = (() => { const S = ptsOf(named(/sternum/)); let s = 0; for (let i = 0; i < S.length; i += 3) s += S[i]; return s / (S.length / 3); })();
  THORAX = { G, dBlock, hm, hulls, mid, hf, foot, spine };
  return THORAX;
}
async function lungMesh(side) {
  const { G, dBlock, hm, hulls, mid, hf, foot, spine } = await thorax(), { nx, ny, nz, N, lo, VX } = G;
  const m = new Uint8Array(N);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const X = lo[0] + x * VX, Y = lo[1] + y * VX, Z = lo[2] + z * VX, i = (z * ny + y) * nx + x;
    if (side === 'left' ? X < mid + 9 : X > mid - 9) continue;        // BodyParts3D: +x = a test bal oldala; középen rés marad
    if (Z < hm[y * nx + x] + 3) continue;                            // a rekeszizom fölött
    if (dBlock[i] < 7) continue;                                     // a gátorüregi szervektől és a gerinctől 7 mm-re
    if (foot[z * nx + x] && Y < hf[z * nx + x]) continue;             // szívbevágás: a szív előtt nincs tüdő
    const s = spine[z]; if (Y > s.fy + 10 && Math.abs(X - s.sx) < 30) continue; // a gerinc mögött nincs tüdő
    if (!insideBy(hulls[z], X, Y, 6)) continue;                       // a bordakosáron belül
    m[i] = 1;
  }
  // nyitás (szűkítés, majd tágítás 9 mm-rel): a vékony nyúlványok, csücskök eltűnnek, a forma lekerekedik
  const core = G.dist(m.map((v) => 1 - v)).map((d) => (d > 9 ? 1 : 0));
  const open = G.dist(core).map((d, i) => (d <= 9 && m[i] ? 1 : 0));
  // tankönyvi forma: minden vízszintes szelet kidomborodik (konvex burok), csak középen, a szív és a gátorüreg felé marad behorpadva
  const med = (i, X, Y, z, x) => dBlock[i] >= 7 && !(foot[z * nx + x] && Y < hf[z * nx + x]) && (side === 'left' ? X >= mid + 9 : X <= mid - 9)
    && !(Y > spine[z].fy + 10 && Math.abs(X - spine[z].sx) < 30);
  // térbeli konvex burok (sok irányból vett támaszsíkok metszete), aztán a középső oldal (szív, gátorüreg, gerinc),
  // a rekeszizom és a bordakosár újra levágja – így kívül sima, domború, belül a szív felé homorú
  const DIRS = []; for (let k = 0, K = 400; k < K; k++) { const zz = 1 - (2 * k + 1) / K, r = Math.sqrt(1 - zz * zz), t = k * 2.399963; DIRS.push([r * Math.cos(t), r * Math.sin(t), zz]); }
  const sup = DIRS.map(() => -1e9);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (open[(z * ny + y) * nx + x]) DIRS.forEach((d, k) => { const v = d[0] * x + d[1] * y + d[2] * z; if (v > sup[k]) sup[k] = v; });
  const cvx = new Uint8Array(N);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i = (z * ny + y) * nx + x, X = lo[0] + x * VX, Y = lo[1] + y * VX, Z = lo[2] + z * VX;
    let ok = true; for (let k = 0; ok && k < DIRS.length; k++) { const d = DIRS[k]; if (d[0] * x + d[1] * y + d[2] * z > sup[k] + 0.5) ok = false; }
    if (ok && med(i, X, Y, z, x) && Z >= hm[y * nx + x] + 3 && insideBy(hulls[z], X, Y, 6)) cvx[i] = 1;
  }
  // sima alap: oszloponként a tüdő legalsó pontját erősen elsimítjuk, ami alatta van, levágjuk (nem „folyik le”)
  const bz = new Float32Array(nx * ny).fill(NaN);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) if (cvx[(z * ny + y) * nx + x]) { bz[y * nx + x] = z; break; }
  let sb = bz; for (let it = 0; it < 8; it++) { const c = sb, o = new Float32Array(nx * ny).fill(NaN); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { if (isNaN(bz[y * nx + x])) continue; let s = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < nx && Y < ny && !isNaN(c[Y * nx + X])) { s += c[Y * nx + X]; n++; } } o[y * nx + x] = s / n; } sb = o; }
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = (z * ny + y) * nx + x; if (cvx[i] && z < sb[y * nx + x]) cvx[i] = 0; }
  return surfaceOf(G, G.largest(cvx), 5);
}

/* Szegmensekből álló szervek (máj): a szegmensek külön héjak, köztük rések és átfedések (a BodyParts3D-ben a VI. és a „VII.” szegmens
   szinte ugyanaz a darab), ezért varratvonalak és dupla felületek látszanának. A szegmensek térfogatát egyesítjük, 3 mm-rel zárjuk,
   és egyetlen sima felszínt húzunk rá. */
const SOLID = new Set(['liver']);
async function solidMesh(parts, name) {
  const P0 = ptsOf(parts), [lo, hi] = bboxOf(P0, 14), G = makeGrid(lo, hi, 1.5), { nx, ny, nz, N } = G;
  // a háromszögeket sűrűn mintavételezzük (a csúcsok önmagukban ritkák, a nagy lapokon lyukas lenne a héj)
  const S = []; for (const p of parts) { const { pos, idx } = parseObj(p.txt);
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const L = Math.max(Math.hypot(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]), Math.hypot(pos[a] - pos[c], pos[a + 1] - pos[c + 1], pos[a + 2] - pos[c + 2]));
      const n = Math.max(1, Math.ceil(L / (G.VX * 0.6)));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; for (let k = 0; k < 3; k++) S.push(w * pos[a + k] + u * pos[b + k] + v * pos[c + k]); } } }
  // a felszínek köré 9 mm (a rések és barázdák bezárulnak), a belsőt kitöltjük, majd 9 mm-rel visszaszűkítjük
  const grown = G.dist(G.vox(S)).map((d) => (d <= 9 ? 1 : 0));
  const seen = new Uint8Array(N), q = [];
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (!x || !y || !z || x === nx - 1 || y === ny - 1 || z === nz - 1) { const i = (z * ny + y) * nx + x; if (!grown[i]) { seen[i] = 1; q.push(i); } }
  while (q.length) { const i = q.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0;
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = (Z * ny + Y) * nx + X; if (!seen[j] && !grown[j]) { seen[j] = 1; q.push(j); } } }
  const filled = grown.map((v, i) => (v || !seen[i] ? 1 : 0));
  const shut = G.dist(filled.map((v) => 1 - v)).map((d) => (d > 9 ? 1 : 0));
  // a szegmenshatárokon maradt kidudorodó varratokat lecsiszoljuk (5 mm-es nyitás)
  const closed = G.largest(G.dist(G.dist(shut.map((v) => 1 - v)).map((d) => (d > 5 ? 1 : 0))).map((d) => (d <= 5 ? 1 : 0)));
  let n = 0; for (let i = 0; i < G.N; i++) n += closed[i];
  console.log(name, 'térfogata:', (n * G.VX ** 3 / 1e6).toFixed(2), 'liter');
  return surfaceOf(G, closed, 2);
}

for (const [name, budget] of PICK) {
  const special = name === 'left lung' || name === 'right lung' || name === 'heart';
  let src = special ? { file: name === 'heart' ? 'falakból és üregekből' : 'a mellüregből számolva', parts: [] } : source(name);
  if (!src) { console.warn('NINCS találat:', name); continue; }
  const h = { name, file: src.file };
  {
    let m;
    if (name === 'heart') m = dedupe((await heartMesh()).mesh);
    else if (SOLID.has(name)) m = dedupe(await solidMesh(src.parts, name));
    else if (special) m = dedupe(await lungMesh(name.split(' ')[0]));
    else m = dedupe(merge(src.parts));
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
