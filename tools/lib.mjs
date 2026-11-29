// Közös segédfüggvények: GLB betöltése, csúcsok világkoordinátában, hasonlósági transzformáció illesztése.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

export { MeshoptSimplifier };
export async function io() {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
}

// 4×4 mátrix (oszlopfolytonos, mint a glTF-ben) alkalmazása egy pontra
export const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
export const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };

// minden háló csúcsai világkoordinátában (a node-ok transzformációival), név szerint (kisbetűvel, aláhúzás nélkül)
export function meshPoints(doc, pre = null) {
  const out = {};
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const name = String(node.getExtras().name || node.getName()).replace(/_/g, ' ').toLowerCase();
    let m = node.getWorldMatrix(); if (pre) m = mul(pre, m);
    const pts = [];
    for (const prim of mesh.listPrimitives()) {
      const a = prim.getAttribute('POSITION'), el = [];
      for (let i = 0; i < a.getCount(); i++) pts.push(apply(m, a.getElement(i, el)));
    }
    (out[name] = out[name] || []).push(...pts);
  }
  return out;
}
export const centroid = (pts) => { const c = [0, 0, 0]; pts.forEach((p) => { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); return c.map((v) => v / pts.length); };

// Umeyama: s·R·a + t ≈ b (a, b: megfeleltetett pontpárok); visszaad egy 4×4 mátrixot és a maradék hibát
export function fitSimilarity(A, B) {
  const n = A.length, ca = centroid(A), cb = centroid(B);
  const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let va = 0;
  for (let k = 0; k < n; k++) {
    const a = A[k].map((v, i) => v - ca[i]), b = B[k].map((v, i) => v - cb[i]);
    va += a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S[i][j] += b[i] * a[j];
  }
  // a forgatás a kvaternió-módszerrel (Horn): a legnagyobb sajátérték sajátvektora
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S;
  const N = [[xx + yy + zz, zy - yz, xz - zx, yx - xy], [zy - yz, xx - yy - zz, xy + yx, zx + xz], [xz - zx, xy + yx, -xx + yy - zz, yz + zy], [yx - xy, zx + xz, yz + zy, -xx - yy + zz]];
  let q = [1, 0, 0, 0];
  for (let it = 0; it < 200; it++) { // hatványiteráció eltolással, hogy a legnagyobb (pozitív) sajátértéket találja
    const r = [0, 1, 2, 3].map((i) => N[i].reduce((s, v, j) => s + v * q[j], 0) + 1e3 * q[i]);
    const l = Math.hypot(...r); q = r.map((v) => v / l);
  }
  const [w, x, y, z] = q;
  const R = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  let tr = 0; for (let k = 0; k < n; k++) { const a = A[k].map((v, i) => v - ca[i]), b = B[k].map((v, i) => v - cb[i]); for (let i = 0; i < 3; i++) tr += b[i] * (R[i][0] * a[0] + R[i][1] * a[1] + R[i][2] * a[2]); }
  const s = tr / va;
  const t = [0, 1, 2].map((i) => cb[i] - s * (R[i][0] * ca[0] + R[i][1] * ca[1] + R[i][2] * ca[2]));
  const M = [s * R[0][0], s * R[1][0], s * R[2][0], 0, s * R[0][1], s * R[1][1], s * R[2][1], 0, s * R[0][2], s * R[1][2], s * R[2][2], 0, t[0], t[1], t[2], 1];
  const err = A.map((a, k) => Math.hypot(...apply(M, a).map((v, i) => v - B[k][i])));
  return { M, s, rms: Math.sqrt(err.reduce((x, e) => x + e * e, 0) / n), max: Math.max(...err) };
}
