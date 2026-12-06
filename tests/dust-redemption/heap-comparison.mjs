// Diagnostic only: node tests/dust-redemption/heap-comparison.mjs before.heapsnapshot after.heapsnapshot output.json
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const [beforePath, afterPath, output] = process.argv.slice(2);
assert.ok(beforePath && afterPath && output);
const constructors = {
  World: /^World$/,
  sceneGroups: /^(Scene|Group|Object3D)$/,
  MissionSystem: /^MissionSystem$/,
  WaterSystem: /^WaterSystem$/,
  SignalSystem: /^SignalSystem$/,
  LedgerSystem: /^LedgerSystem$/,
  NightSystem: /^NightSystem$/,
  PactSystem: /^PactSystem$/,
  FieldSystem: /^FieldSystem$/,
  OnwardSystem: /^OnwardSystem$/,
  actors: /^(AnimationMixer|AnimationAction|Skeleton|Bone)$/,
  meshes: /^(Mesh|InstancedMesh|SkinnedMesh|BufferGeometry|BufferAttribute)$/,
  materials: /Material$/,
  textures: /Texture$/,
  ArrayBuffers: /ArrayBuffer|JSArrayBufferData/,
};
function readGraph(raw) {
  const nf = raw.snapshot.meta.node_fields,
    ef = raw.snapshot.meta.edge_fields;
  const ns = nf.length,
    es = ef.length,
    ni = Object.fromEntries(nf.map((n, i) => [n, i])),
    ei = Object.fromEntries(ef.map((n, i) => [n, i]));
  const types = raw.snapshot.meta.node_types[ni.type],
    edgeTypes = raw.snapshot.meta.edge_types[ei.type];
  const rows = [],
    byId = new Map(),
    summary = {};
  let edge = 0;
  for (let offset = 0; offset < raw.nodes.length; offset += ns) {
    const row = {
      offset,
      id: raw.nodes[offset + ni.id],
      name: raw.strings[raw.nodes[offset + ni.name]],
      type: types[raw.nodes[offset + ni.type]],
      bytes: raw.nodes[offset + ni.self_size],
      edge,
      edges: raw.nodes[offset + ni.edge_count],
      detachedness: raw.nodes[offset + ni.detachedness],
    };
    rows.push(row);
    byId.set(row.id, row);
    edge += row.edges * es;
    const key = `${row.type}:${row.name}`,
      aggregate = (summary[key] ??= { count: 0, bytes: 0 });
    aggregate.count++;
    aggregate.bytes += row.bytes;
  }
  return { raw, rows, byId, summary, ns, es, ei, edgeTypes };
}
const before = readGraph(JSON.parse(await readFile(beforePath, "utf8"))),
  after = readGraph(JSON.parse(await readFile(afterPath, "utf8")));
// Breadth-first owning paths from the V8 synthetic root, excluding weak edges.
const parents = new Int32Array(after.rows.length).fill(-1),
  links = new Array(after.rows.length);
const queue = new Uint32Array(after.rows.length);
let head = 0,
  tail = 1;
queue[0] = 0;
parents[0] = 0;
while (head < tail) {
  const index = queue[head++],
    row = after.rows[index];
  for (
    let edge = row.edge;
    edge < row.edge + row.edges * after.es;
    edge += after.es
  ) {
    const type = after.edgeTypes[after.raw.edges[edge + after.ei.type]];
    if (type === "weak") continue;
    const child = after.raw.edges[edge + after.ei.to_node] / after.ns;
    if (parents[child] !== -1) continue;
    parents[child] = index;
    const name = after.raw.edges[edge + after.ei.name_or_index];
    links[child] =
      type === "element" || type === "hidden"
        ? String(name)
        : after.raw.strings[name];
    queue[tail++] = child;
  }
}
function pathTo(index) {
  const result = [];
  for (let n = 0; n < 80 && index > 0 && parents[index] >= 0; n++) {
    result.push({
      owner: after.rows[parents[index]].name,
      property: links[index],
      target: after.rows[index].name,
    });
    index = parents[index];
  }
  return result.reverse();
}
function actorRecord(graph, row) {
  if (row.type !== "object" || row.name !== "Object") return false;
  let mixer = false,
    visual = false,
    object = false;
  for (
    let edge = row.edge;
    edge < row.edge + row.edges * graph.es;
    edge += graph.es
  ) {
    if (graph.edgeTypes[graph.raw.edges[edge + graph.ei.type]] !== "property")
      continue;
    const name =
      graph.raw.strings[graph.raw.edges[edge + graph.ei.name_or_index]];
    const target =
      graph.rows[graph.raw.edges[edge + graph.ei.to_node] / graph.ns];
    if (name === "mixer" && target.name === "AnimationMixer") mixer = true;
    if (name === "visual") visual = true;
    if (name === "object") object = true;
  }
  return mixer && visual && object;
}

function matches(name, graph, row) {
  if (name === "compiledCode") return row.type === "code";
  if (name === "detachedDOM")
    return (
      (row.type === "native" || row.type === "object") &&
      (row.detachedness === 2 || row.name.startsWith("Detached ")) &&
      /^(Detached )?(<|HTML|SVG|Text|Comment|Document|Node|ShadowRoot)/.test(
        row.name,
      )
    );
  return (
    (["object", "native"].includes(row.type) &&
      constructors[name].test(row.name)) ||
    (name === "actors" && actorRecord(graph, row))
  );
}

function owners(rows) {
  return rows
    .map((row) => ({
      row,
      byteDelta: row.bytes - (before.byId.get(row.id)?.bytes ?? 0),
    }))
    .sort((a, b) => b.byteDelta - a.byteDelta || b.row.bytes - a.row.bytes)
    .slice(0, 3)
    .map(({ row, byteDelta }) => {
      const retainingPath = pathTo(row.offset / after.ns);
      return {
        id: row.id,
        name: row.name,
        bytes: row.bytes,
        byteDelta,
        newNode: !before.byId.has(row.id),
        owner: retainingPath.at(-1)?.owner ?? null,
        retainingPath,
      };
    });
}

const byGrowth = (a, b) =>
  b.byteDelta - a.byteDelta || b.countDelta - a.countDelta;
const positive = ({ countDelta, byteDelta }) => byteDelta > 0 || countDelta > 0;
const measure = (rows) => ({
  count: rows.length,
  bytes: rows.reduce((n, row) => n + row.bytes, 0),
});
const categories = Object.fromEntries(
  [...Object.keys(constructors), "detachedDOM", "compiledCode"]
    .map((name) => {
      const a = measure(
        before.rows.filter((row) => matches(name, before, row)),
      );
      const nodes = after.rows.filter((row) => matches(name, after, row));
      const b = measure(nodes);
      return [
        name,
        {
          before: a,
          after: b,
          countDelta: b.count - a.count,
          byteDelta: b.bytes - a.bytes,
          owners: owners(nodes),
        },
      ];
    })
    .sort(([, a], [, b]) => byGrowth(a, b)),
);
const keyFor = (row) => `${row.type}:${row.name}`;
const largestDeltas = [];
for (const [key, b] of Object.entries(after.summary)) {
  const a = before.summary[key] || { count: 0, bytes: 0 };
  const delta = {
    name: key,
    countDelta: b.count - a.count,
    byteDelta: b.bytes - a.bytes,
  };
  if (positive(delta)) largestDeltas.push(delta);
}
largestDeltas.sort(byGrowth);
largestDeltas.length = Math.min(80, largestDeltas.length);
const examples = new Map(largestDeltas.map(({ name }) => [name, []]));
for (const row of after.rows) examples.get(keyFor(row))?.push(row);
for (const delta of largestDeltas)
  delta.owners = owners(examples.get(delta.name));
const report = {
  before: beforePath,
  after: afterPath,
  byteMetric: "sum of live node self_size after GC; categories may overlap",
  pathMetric:
    "shortest strong path from the snapshot root; owners are representative",
  categories,
  largestDeltas,
};
await writeFile(output, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.categories, null, 2));
