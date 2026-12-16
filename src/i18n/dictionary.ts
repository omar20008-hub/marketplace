import type { Dictionary } from "./core";
import { shell } from "./ar/shell";
import { connectors } from "./ar/connectors";
import { memory } from "./ar/memory";
import { tuning } from "./ar/tuning";
import { admin } from "./ar/admin";
import { creator } from "./ar/creator";
import { marketplace } from "./ar/marketplace";
import { home } from "./ar/home";
import { runs } from "./ar/runs";
import { format } from "./ar/format";
import { details } from "./ar/details";
import { constants } from "./ar/constants";
import { messages } from "./ar/messages";
import { lib } from "./ar/lib";

/**
 * Every Arabic string, merged from one file per area so that several people (or
 * several pull requests) can add to it without touching the same lines.
 */
export const ar: Dictionary = {
  ...shell,
  ...connectors,
  ...memory,
  ...tuning,
  ...admin,
  ...creator,
  ...marketplace,
  ...home,
  ...runs,
  ...format,
  ...details,
  ...constants,
  ...messages,
  ...lib,
};
