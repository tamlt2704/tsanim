/**
 * The browser API: everything in the core API, plus the player controls and the page entry.
 *
 *     import { defscene, play, create, circle, show, init } from "tsanim/browser";
 */
import type { Scene } from "../core/types.js";
import * as player_ from "./player.js";
import * as boot_ from "./boot.js";

export * from "../core/index.js";
export type * from "../core/types.js";

/** Show a registered scene by name, or a scene value (it is registered as "repl"). */
export const show: (scene: string | Scene) => void = player_.show as any;
/** Jump to time `t` (seconds) and pause. */
export const seek: (t: number) => void = player_.seek as any;
/** Play the scene from the start. */
export const restart: () => void = player_.restart as any;
/** Pause or resume. */
export const toggle: () => void = player_.toggle as any;
/** Render the current scene to an mp4 (with sound) and download it. */
export const exportVideo: (opts?: Record<string, unknown>) => Promise<unknown> = player_.exportVideo as any;
/** Time the scene's frames (all registered scenes with `true`). */
export const bench: (all?: boolean) => unknown = player_.bench as any;
/** One frame as a PNG image: the last frame by default, or `{ t: seconds }` (Manim's -s). */
export const snapshot: (opts?: { t?: number; width?: number; height?: number; save?: boolean }) => Promise<Blob> = player_.snapshot as any;
/** Start the page: the playground when the path contains "playground", the player otherwise. */
export const init: () => Promise<void> = boot_.init as any;
