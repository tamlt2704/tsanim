/**
 * The scene registry and playback clock, shared by the core API (`defscene` registers here) and
 * the browser player. No DOM: a Node script can define and look up scenes with this alone.
 */
import { atom } from "./util.js";

export const state = atom             ({ t: 0, playing: true });
/** [[name, scene], ...] in definition order. */
export const registry = atom                   ([]);
/** Name of the scene being shown. */
export const current = atom                    (undefined);
export function currentScene()                    {
  return registry.deref().find(([n]) => n === current.deref())?.[1];
}

export const duration = ()         => currentScene()?.duration ?? 0;

/**
 * Add or replace a named scene. `defscene` calls this, so saving a file
 * updates the scene in place. The first registered scene is shown first.
 */
export function register(name        , sc       )        {
  registry.swap(rg => rg.some(e => e[0] === name)
    ? rg.map(e => e[0] === name ? [name, sc]                    : e)
    : [...rg, [name, sc]]);
  if (current.deref() === undefined) current.reset(name);
  state.swap(s => ({ ...s, t: Math.min(s.t, duration()) }));
  hooks.onRegister();
  return sc;
}


/** Callbacks a front end (the browser player) installs to follow the registry. */
export const hooks = { onRegister: () => {} };
