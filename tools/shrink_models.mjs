// Shrinks one full-size Meshy .glb into a model the single-file game can carry (assets/models/NAME.glb):
// welds and simplifies the mesh to a triangle budget, drops the normal / metal-rough / occlusion maps the
// engine does not read, and re-encodes the colour map as a small JPEG.
//
// Not part of the normal build (it needs extra packages). One-time setup, in a scratch folder:
//   npm install @gltf-transform/core @gltf-transform/functions meshoptimizer sharp
// Usage:
//   node tools/shrink_models.mjs <in.glb> <out.glb> <triangles> <textureSize>
//   e.g. node tools/shrink_models.mjs Meshy_AI_Nursery_Ward_Nightmare.glb assets/models/surgeon.glb 16000 1024
// Budgets used for the shipped models (kept high so they look the way they were made: the simplifier keeps
// every UV seam): hands and gloves 60k triangles / 2048 px, bodies 50k / 2048 px, the pack 40k / 2048 px,
// puzzle parts and props 20k / 1024 px.
import { NodeIO } from '@gltf-transform/core';
import { weld, simplify, prune, dedup, textureCompress } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [,, inp, out, target, texSize] = process.argv;
if (!inp || !out) { console.log('usage: node tools/shrink_models.mjs <in.glb> <out.glb> <triangles> <textureSize>'); process.exit(1); }
const io = new NodeIO();
const doc = await io.read(inp);
const root = doc.getRoot();
let tris = 0;
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
// the engine reads only the colour map and flat metal / rough factors
for (const mat of root.listMaterials()) {
  mat.setNormalTexture(null); mat.setMetallicRoughnessTexture(null); mat.setOcclusionTexture(null); mat.setEmissiveTexture(null);
  mat.setMetallicFactor(0.3); mat.setRoughnessFactor(0.6);
}
await MeshoptSimplifier.ready;
const ratio = Math.min(1, +(target || 9000) / tris);
await doc.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.004, lockBorder: true }), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'jpeg', resize: [+(texSize || 2048), +(texSize || 2048)], quality: 90 }));
let after = 0;
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) after += p.getIndices().getCount() / 3;
await io.write(out, doc);
console.log(out + ': ' + tris + ' -> ' + after + ' triangles');
