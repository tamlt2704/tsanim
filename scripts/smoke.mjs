// Smoke test: the core loads in plain Node (no DOM, no three.js) and a scene can be built and sampled.
import assert from "node:assert/strict";
const dir = process.argv[2] ?? "../dist"; // run against dist after a build, or "../src" in development
const core = await import(new URL(`${dir}/core/index.js`, import.meta.url));
const { registry } = await import(new URL(`${dir}/core/registry.js`, import.meta.url));
const { stateAt } = await import(new URL(`${dir}/core/anim.js`, import.meta.url));

const sc = core.defscene("smoke", core.play(core.create("c", core.circle())), core.play(core.shift("c", [2, 0])));
assert.ok(sc.duration > 0, "scene has a duration");
assert.ok(registry.deref().some(([n]) => n === "smoke"), "defscene registers the scene");
assert.ok(stateAt(sc, sc.duration).mobs, "stateAt returns mobjects");
assert.equal(typeof core.show, "undefined", "player controls are not in core");
for (const p of ["algo", "chess", "cloud", "ds", "geo", "hanzi", "ide", "physics"])
  await import(new URL(`${dir}/plugins/${p}.js`, import.meta.url));

// --- tables, matrices, vector fields, networks
{
  const { table, cellIndex, matrix, entryIndex, vectorField, network, vertexIndex, edgeIndex, create, inPart, indicate, play } = core;
  const t = table([[1, 2], [3, 4]], { colLabels: ["a", "b"], rowLabels: ["x", "y"] });
  assert.equal(t.table.rows, 3); assert.equal(t.table.cols, 3);
  assert.equal(t.children.length, 9 + 8, "9 cells and 4 + 4 lines");
  assert.equal(cellIndex(t, 1, 1), 4);
  assert.equal(t.children[cellIndex(t, 2, 2)].text, "4", "the cell at [2, 2] holds the last value");
  assert.throws(() => cellIndex(t, 3, 0), /3 rows|no cell/);

  const m = matrix([[1, 2], [3, 4]]);
  assert.equal(m.children.length, 4 + 2, "4 entries and 2 brackets");
  assert.equal(m.children[entryIndex(m, 1, 0)].text, "3");
  assert.equal(matrix([1, 2, 3]).matrix.cols, 1, "a flat list is a column vector");
  assert.equal(matrix([[1]], { bracket: "none" }).children.length, 1);

  const vf = vectorField((x, y) => [-y, x], { x: [-1, 1], y: [-1, 1] });
  assert.equal(vf.children.length, 8, "9 grid points, the one at the origin has no direction");
  assert.equal(vectorField(() => [NaN, 1], { x: [0, 1], y: [0, 1] }).children.length, 0, "non-numbers are skipped");

  const net = network(["a", "b", "c", "d"], [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]]);
  assert.equal(net.children.length, 4 + 4);
  assert.equal(vertexIndex(net, "a"), 4); assert.equal(edgeIndex(net, "d", "a"), 3);
  assert.equal(edgeIndex(net, "a", "d"), 3, "an edge is found in either direction");
  assert.throws(() => vertexIndex(net, "z"), /no vertex/);
  assert.throws(() => network(["a"], [["a", "q"]]), /not in the list/);
  assert.throws(() => network(["a", "a"], []), /twice/);
  const s1 = network([1, 2, 3, 4, 5], [[1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [1, 3]], { layout: "spring" });
  const s2 = network([1, 2, 3, 4, 5], [[1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [1, 3]], { layout: "spring" });
  assert.deepEqual(s1.network.positions, s2.network.positions, "the spring layout is deterministic");

  const sc2 = core.scene(play(create("t", t)), play(inPart("t", cellIndex(t, 1, 1), (id) => indicate(id))));
  assert.ok(stateAt(sc2, sc2.duration).mobs.t, "a table can be animated, and one cell on its own");
}

// --- sections, transitions, editing
{
  const { scene, play, wait, add, create, shift, circle, square, section, sections, renderRanges, join, transition, brand,
    setCamera, deg, edit, clip, textAt, showAt, audioAt, arrow, script } = core;
  const sc = scene(section("a"), play(create("c", circle())), section("b", { skip: true }), wait(2), section("c"), wait(1));
  assert.deepEqual(sections(sc).map(s => [s.name, s.start, s.end, s.skip]), [["a", 0, 1, false], ["b", 1, 3, true], ["c", 3, 4, false]]);
  assert.deepEqual(renderRanges(sc), [[0, 1], [3, 4]], "skipped sections are left out");
  assert.deepEqual(renderRanges(sc, { includeSkipped: true }), [[0, 4]], "touching parts are merged");
  assert.deepEqual(renderRanges(sc, { sections: ["b"] }), [[1, 3]], "asking for a section renders it even if marked skip");
  assert.deepEqual(renderRanges(sc, { from: "b", to: 3.5, includeSkipped: true }), [[1, 3.5]]);
  assert.throws(() => renderRanges(sc, { sections: ["zz"] }), /no section "zz". Sections: a, b, c/);
  assert.throws(() => renderRanges(sc, { from: 9 }), /outside the scene/);
  assert.deepEqual(sections(scene(wait(1))), [], "no sections: none listed");
  assert.equal(sections(scene(wait(1), section("x"), wait(1)))[0].name, "start", "steps before the first section");

  const A = scene(add("c", circle({ at: [1, 0] })), wait(1)), B = scene(add("s", square()), wait(1));
  const j = join(A, transition("slide-left"), B);
  assert.equal(j.duration, 3, "a transition adds its length");
  const mid = stateAt(j, 1.25).mobs.c.pos;                    // halfway out
  assert.ok(mid[0] < 1 - 1 && Math.abs(mid[1]) < 1e-9, "slide-left moves things left on screen");
  assert.ok(stateAt(j, 1.75).mobs.s.pos[0] > 0, "the next scene comes in from the right");
  assert.deepEqual(stateAt(j, 3).mobs.s.pos, [0, 0, 0], "and ends where it belongs");
  assert.ok(stateAt(join(A, transition("fade"), B), 1.25).mobs.c.opacity < 1, "fade fades");
  assert.throws(() => transition("spin"), /no transition "spin"/);
  // in 3D the slide follows the camera: the move is across the view, not along it
  const C = scene(setCamera({ phi: deg(60), theta: deg(-30) }), add("c", circle()), wait(1));
  const p3 = stateAt(join(C, transition("slide-left"), B), 1.25).mobs.c.pos;
  const ph = deg(60), th = deg(-30), view = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)];
  const right = [-Math.sin(th), Math.cos(th), 0];
  assert.ok(Math.abs(p3[0] * view[0] + p3[1] * view[1] + p3[2] * view[2]) < 1e-9, "no movement towards the camera");
  assert.ok(p3[0] * right[0] + p3[1] * right[1] < 0, "moves to the camera's left");
  // brand keeps its watermark in every frame, including during a transition (regression)
  const branded = brand(B, { intro: A, transition: "slide-left", watermark: "Me" });
  for (const t of [0.5, 1.25, 1.75, 2.5]) assert.ok(stateAt(branded, t).mobs["clanim.brand/watermark"], `watermark at ${t}`);

  // editing: music fades reach the mix list, annotations show at their time
  const ed = scene(edit(clip("a.webm", { to: 4 }), audioAt(0, "m.wav", { fadeIn: 1, fadeOut: 2 }), showAt(1, null, arrow([0, 0], [1, 1]), { for: 2 })));
  const media = ed.steps.flatMap(st => st.media ?? []);
  assert.ok(media.some(m => m.src === "m.wav" && m.fadeIn === 1 && m.fadeOut === 2), "fades on music");
  const vis = (s, t) => Object.values(stateAt(s, t).mobs).filter(m => m.kind === "group" && m.arrow).length;
  assert.equal(vis(ed, 0.5), 0); assert.equal(vis(ed, 2), 1, "the arrow shows from 1 s for 2 s");
  const scr = script('video "a.webm" for 4\nannotate arrow from 0, 0 to 1, 1 start 1 for 2\nmusic "m.wav" fade in 1 fade out 2\nsound "d.wav" start 3');
  const sm = scr.steps.flatMap(st => st.media ?? []);
  assert.ok(sm.some(m => m.src === "m.wav" && m.fadeIn === 1 && m.fadeOut === 2), "script: music fades");
  assert.ok(sm.some(m => m.src === "d.wav" && m.at === 3), "script: a sound at 3 s");
  assert.equal(vis(scr, 2), 1, "script: annotate arrow");
  assert.throws(() => script('video "a.webm" for 4\nannotate star'), /annotate what/);
}
console.log("tsanim smoke test ok");
