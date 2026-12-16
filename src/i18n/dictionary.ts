import type { Dictionary } from "./core";
import { shell } from "./ar/shell";

/**
 * Every Arabic string, merged from one file per area so that several people (or
 * several pull requests) can add to it without touching the same lines.
 */
export const ar: Dictionary = {
  ...shell,
};
