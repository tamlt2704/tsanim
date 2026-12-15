/**
 * The demo scenes. Importing this module registers them, in this order: scenes docs gallery chess ds physics geo hanzi cloud algo tutorial movie
 * rubik story scripts. `ready` resolves when all of them (including the script scenes, which
 * are loaded from text files) are in.
 *
 * The modules are imported one after another: some have top-level await (stroke data, script
 * files), and plain `import` lines would not wait for them, so the registration order would vary.
 */
async function load()                {
  await import("./scenes.js");
  await import("./docs.js");
  await import("./structures.js");
  await import("./showcase-3d.js");
  await import("./transitions.js");
  await import("./video-edit.js");
  await import("./course/01-first-scene.js");
  await import("./course/02-shapes.js");
  await import("./course/03-animations.js");
  await import("./course/04-layout.js");
  await import("./course/05-text-and-math.js");
  await import("./course/06-graphs.js");
  await import("./course/07-updaters.js");
  await import("./course/08-3d.js");
  await import("./course/09-ready-made.js");
  await import("./course/10-narration.js");
  await import("./course/11-scripts.js");
  await import("./course/12-project.js");
  await import("./gallery.js");
  await import("./chess.js");
  await import("./ds.js");
  await import("./physics.js");
  await import("./geo.js");
  await import("./hanzi.js");
  await import("./cloud.js");
  await import("./algo.js");
  await import("./tutorial.js");
  await import("./movie.js");
  await import("./rubik.js");
  await import("./story.js");
  await import("./story-ts.js");
  await (await import("./scripts.js")).ready;
}

export const ready                = load();
await ready;
