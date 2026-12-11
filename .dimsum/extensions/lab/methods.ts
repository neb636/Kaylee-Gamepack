// The lab page's calls into the extension (the page side is src/world/labs/bridge/). Every param is checked against a
// schema before its handler runs: the page is untrusted, like anything a frame sends.
import { bridgeMethod } from "@dimsum/sdk";
import { LAB_METHODS, LAB_TABS, MAX_PATH, isLabPath, type LabHere } from "../../../src/world/labs/bridge/protocol";
import { literal, object, optional, string } from "./schema";

export const LabHereParams = object({
  path: string({ maxLength: MAX_PATH, test: isLabPath, description: "A path on the dev server, such as /#/world/characters/kaylee." }),
  tab: optional(literal(...LAB_TABS)),
  label: string({ maxLength: 200 }),
});

export interface LabHandlers {
  /** The lab moved: keep its place for the next time the frame opens. */
  here(here: LabHere): void;
}

export function labMethods(handlers: LabHandlers) {
  return {
    [LAB_METHODS.here]: bridgeMethod(LabHereParams, (here) => {
      handlers.here(here);
      return { ok: true };
    }),
  };
}
