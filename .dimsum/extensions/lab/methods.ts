// The lab page's calls into the extension (the page side is src/world/labs/bridge/). Every param is checked against a
// schema before its handler runs: the page is untrusted, like anything a frame sends.
import { bridgeMethod } from "@dimsum/sdk";
import { patchCast } from "../../../src/world/labs/bake/cast";
import { bakeKnobs, type KnobEdit, type KnobRefused } from "../../../src/world/labs/bake/knobs";
import { bakeLine, MAX_LINE } from "../../../src/world/labs/bake/lines";
import {
  CAST_PLACES, LAB_METHODS, LAB_TABS, LINE_PLACES, MAX_ASK, MAX_KNOB_EDITS, MAX_PATH, RUN_TASKS, VOICE_PLACES, castFileOf, isKnobFile, isKnobName,
  isLabPath, isLineKey, isSfxFolder, isSfxIds, isSpeakerId, linesFileOf, type AskParams, type LabHere, type LinePlace, type PlanResult, type Queued, type RunParams,
  type RunResult, type SaveCastParams, type SaveCastResult, type SaveKnobsResult, type SaveLineParams, type SaveLineResult,
  type VoicePlace,
} from "../../../src/world/labs/bridge/protocol";
import { array, literal, nullable, number, object, optional, range, string } from "./schema";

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

const lineText = (description: string) => string({ maxLength: MAX_LINE, description });
export const SaveLineParamsSchema = object({
  place: literal(...LINE_PLACES),
  key: string({ maxLength: 200, test: isLineKey, description: "The line's dotted key in that lines.ts (mall.barber.open)." }),
  from: lineText("The words the lab showed."),
  to: lineText("The new words."),
});

const Levers = object({
  name: optional(nullable(string({ maxLength: 40 }))),
  pitch: optional(nullable(range(-6, 6, { description: "Semitones." }))),
  speed: optional(nullable(range(0.7, 1.5))),
  instructions: optional(nullable(string({ maxLength: 1500 }))),
});
export const SaveCastParamsSchema = object({
  place: literal(...CAST_PLACES),
  speaker: string({ maxLength: 40, test: isSpeakerId, description: "A cast.json speaker id." }),
  patch: Levers,
  from: optional(Levers),
});

export const AskParamsSchema = object({
  text: string({ maxLength: MAX_ASK, description: "Words for the lab agent's prompt." }),
  here: optional(LabHereParams),
});

export const PlaceParams = object({ place: literal(...VOICE_PLACES) });
export const LinePlaceParams = object({ place: literal(...LINE_PLACES) });

export const RunParamsSchema = object({
  taskId: literal(...RUN_TASKS),
  args: object({
    place: optional(literal(...VOICE_PLACES)),
    folder: optional(string({ maxLength: 200, test: isSfxFolder, description: "A sound-effects folder under src/world/places/." })),
    ids: optional(string({ maxLength: 400, test: isSfxIds, description: "Sound ids, comma-separated." })),
  }),
});

/** The workspace's files, as `ctx.files` gives them: only `update` is needed. */
export interface LabFiles {
  update(path: string, change: (current: string | null) => string | undefined): Promise<{ changed: boolean }>;
}

/** The dialogue lab's Edit: one line's words into its lines.ts, or why not (bake/lines.ts). */
export async function saveLine(files: LabFiles, { place, key, from, to }: SaveLineParams): Promise<SaveLineResult> {
  let result: SaveLineResult = { saved: false, reason: "failed", message: "nothing happened" };
  try {
    await files.update(linesFileOf(place), (current) => {
      if (current === null) {
        result = { saved: false, reason: "no-file", message: `${linesFileOf(place)} doesn't exist` };
        return undefined;
      }
      const baked = bakeLine(current, { key, from, to });
      if (!baked.ok) {
        result = { saved: false, reason: baked.reason, message: baked.message, ...(baked.found !== undefined ? { found: baked.found } : {}) };
        return undefined;
      }
      result = { saved: true, changed: baked.changed };
      return baked.changed ? baked.text : undefined;
    });
  } catch (error) {
    result = { saved: false, reason: "failed", message: error instanceof Error ? error.message : String(error) };
  }
  return result;
}

/** The dialogue lab's lever Save: one speaker's levers into its cast.json (bake/cast.ts). */
export async function saveCast(files: LabFiles, { place, speaker, patch, from }: SaveCastParams): Promise<SaveCastResult> {
  let result: SaveCastResult = { saved: false, reason: "failed", message: "nothing happened" };
  try {
    await files.update(castFileOf(place), (current) => {
      if (current === null) {
        result = { saved: false, reason: "no-file", message: `${castFileOf(place)} doesn't exist` };
        return undefined;
      }
      const patched = patchCast(current, speaker, patch, from);
      if (!patched.ok) {
        result = { saved: false, reason: patched.reason, message: patched.message };
        return undefined;
      }
      result = { saved: true, changed: patched.changed };
      return patched.changed ? patched.text : undefined;
    });
  } catch (error) {
    result = { saved: false, reason: "failed", message: error instanceof Error ? error.message : String(error) };
  }
  return result;
}

/** A paid run's arguments, checked for its task (the schema lets each task's fields through). */
export function runArgs(params: { taskId: RunParams["taskId"]; args: { place?: string; folder?: string; ids?: string } }): RunParams | string {
  const { taskId, args } = params;
  if (taskId === "voice.record") return args.place && !args.folder && !args.ids ? { taskId, args: { place: args.place as VoicePlace } } : "voice.record takes a place, only";
  return args.folder && !args.place ? { taskId, args: { folder: args.folder, ...(args.ids ? { ids: args.ids } : {}) } } : "sfx.make takes a folder (and ids), only";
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
  /** The feel lab's Save (queued while the agent works). */
  saveKnobs(edits: KnobEdit[]): Promise<SaveKnobsResult | Queued>;
  /** The dialogue lab's Edit (queued while the agent works). */
  saveLine(params: SaveLineParams): Promise<SaveLineResult | Queued>;
  /** The dialogue lab's lever Save (queued while the agent works). */
  saveCast(params: SaveCastParams): Promise<SaveCastResult | Queued>;
  /** "Ask agent": the words into the agent's prompt, with the `lab` chip. */
  ask(params: AskParams): Promise<{ ok: true }>;
  /** A lines.ts where the branch left main (null: it didn't exist there, or no source control). */
  baseLines(place: LinePlace): Promise<{ text: string | null }>;
  /** Runs `voice.plan` and reads its plan. */
  plan(place: string): Promise<PlanResult>;
  /** A paid task, after the secrets check; DimSum asks the person to confirm. */
  run(params: RunParams): Promise<RunResult>;
}

export function labMethods(handlers: LabHandlers) {
  return {
    [LAB_METHODS.here]: bridgeMethod(LabHereParams, (here) => {
      handlers.here(here);
      return { ok: true };
    }),
    [LAB_METHODS.saveKnobs]: bridgeMethod(SaveKnobsParams, ({ edits }) => handlers.saveKnobs(edits)),
    [LAB_METHODS.saveLine]: bridgeMethod(SaveLineParamsSchema, (params) => handlers.saveLine(params)),
    [LAB_METHODS.saveCast]: bridgeMethod(SaveCastParamsSchema, (params) => handlers.saveCast(params as SaveCastParams)),
    [LAB_METHODS.ask]: bridgeMethod(AskParamsSchema, (params) => handlers.ask(params)),
    [LAB_METHODS.baseLines]: bridgeMethod(LinePlaceParams, ({ place }) => handlers.baseLines(place)),
    [LAB_METHODS.plan]: bridgeMethod(PlaceParams, ({ place }) => handlers.plan(place)),
    [LAB_METHODS.run]: bridgeMethod(RunParamsSchema, async (params): Promise<RunResult> => {
      const checked = runArgs(params);
      return typeof checked === "string" ? { error: checked } : handlers.run(checked);
    }),
  };
}
