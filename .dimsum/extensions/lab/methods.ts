// The lab page's calls into the extension (the page side is src/world/labs/bridge/). Every param is checked against a
// schema before its handler runs: the page is untrusted, like anything a frame sends.
import { bridgeMethod } from "@dimsum/sdk";
import { bakeKnobs, type KnobEdit, type KnobRefused } from "../../../src/world/labs/bake/knobs";
import {
  LAB_METHODS, LAB_TABS, MAX_KNOB_EDITS, MAX_PATH, isKnobFile, isKnobName, isLabPath, type LabHere, type SaveKnobsResult,
} from "../../../src/world/labs/bridge/protocol";
import { array, literal, number, object, optional, string } from "./schema";

export const LabHereParams = object({
  path: string({ maxLength: MAX_PATH, test: isLabPath, description: "A path on the dev server, such as /#/world/characters/kaylee." }),
  tab: optional(literal(...LAB_TABS)),
  label: string({ maxLength: 200 }),
});

const KnobEditParams = object({
  file: string({ maxLength: 300, test: isKnobFile, description: "The game source file that declares the knobs, such as src/world/places/poles/activities/slide/slide.ts." }),
  group: string({ maxLength: 100, test: isKnobName, description: "The knobs() group id." }),
  key: string({ maxLength: 100, test: isKnobName, description: "The knob's key in that group." }),
  from: number({ description: "The value the lab started from (the game's number)." }),
  to: number({ description: "The value to save." }),
});

export const SaveKnobsParams = object({ edits: array(KnobEditParams, { maxItems: MAX_KNOB_EDITS }) });

/** The workspace's files, as `ctx.files` gives them: only `update` is needed. */
export interface LabFiles {
  update(path: string, change: (current: string | null) => string | undefined): Promise<{ changed: boolean }>;
}

/**
 * Saves tuned knobs into their source files: one `files.update` per file, so an agent or a script writing the same
 * file in between makes the bake run again on their version (and refuse if they changed the number). An edit whose
 * literal moved, or that isn't a plain `value: <n>`, is refused and comes back with why.
 */
export async function saveKnobs(files: LabFiles, edits: KnobEdit[]): Promise<SaveKnobsResult> {
  const byFile = new Map<string, KnobEdit[]>();
  for (const edit of edits) byFile.set(edit.file, [...(byFile.get(edit.file) ?? []), edit]);
  const saved: KnobEdit[] = [];
  const refused: KnobRefused[] = [];
  for (const [file, list] of byFile) {
    let outcome: Pick<SaveKnobsResult, "saved" | "refused"> = { saved: [], refused: [] };
    try {
      await files.update(file, (current) => {
        if (current === null) {
          outcome = { saved: [], refused: list.map((e) => ({ ...e, reason: "no-file", message: `${file} doesn't exist` })) };
          return undefined;
        }
        const baked = bakeKnobs(current, list);
        outcome = baked;
        return baked.text;
      });
    } catch (error) {
      outcome = { saved: [], refused: list.map((e) => ({ ...e, reason: "failed", message: error instanceof Error ? error.message : String(error) })) };
    }
    saved.push(...outcome.saved);
    refused.push(...outcome.refused);
  }
  return { saved, refused };
}

export interface LabHandlers {
  /** The lab moved: keep its place for the next time the frame opens. */
  here(here: LabHere): void;
  /** The feel lab's Save. */
  saveKnobs(edits: KnobEdit[]): Promise<SaveKnobsResult>;
}

export function labMethods(handlers: LabHandlers) {
  return {
    [LAB_METHODS.here]: bridgeMethod(LabHereParams, (here) => {
      handlers.here(here);
      return { ok: true };
    }),
    [LAB_METHODS.saveKnobs]: bridgeMethod(SaveKnobsParams, ({ edits }) => handlers.saveKnobs(edits)),
  };
}
