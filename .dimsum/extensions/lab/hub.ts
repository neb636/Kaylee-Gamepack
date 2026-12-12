// The lab tabs of this workspace (one per lab, labs.ts), as the extension sees them outside React (M4). DimSum draws only the view on screen,
// so a Lab tab the person left keeps going here: its agent's turns end, its queued saves go in, its tab says what
// finished while nobody looked (`unseen`), and an agent can still ask where the lab is. The commands agents run
// (`dimsum command call lab.capture` and the rest) live here too.
import type { AgentTurn, ExtensionContext, LocalPreviewConnection, LocalPreviewFrame, ServiceState, TaskRun, ViewStatus } from "@dimsum/sdk";
import {
  LAB_METHODS, LAB_TABS, PAGE_METHODS, isLabPath, labStart, pngName, type LabHere, type LabTabId, type PngParams, type Queued, type SavedNote, type TurnFile,
} from "../../../src/world/labs/bridge/protocol";
import { LABS, labInfo, labOf } from "./labs";
import { literal, object, optional, string } from "./schema";
import { isActive } from "./tasks";

/** The last turn of the lab's agent that changed files, kept in the view's state so the Changes drawer outlives a reload. */
export interface LastTurn {
  id: string;
  index: number;
  files: TurnFile[];
  /** When it ended (ms). */
  at: number;
}

export interface LabEntry {
  viewId: string;
  /** Which lab it is. */
  kind?: LabTabId;
  /** The lab's agent session (a child view), once something needed one; `makeAgent` makes it then. */
  agent?: string;
  makeAgent?: () => string;
  /** Drawn now: the view on screen. DimSum draws only that one, so mounted means seen. */
  mounted: boolean;
  setStatus?: (status: ViewStatus | undefined) => void;
  setState?: (patch: Record<string, unknown>) => void;
  frame?: LocalPreviewFrame;
  connection?: LocalPreviewConnection;
  /** Where the lab is (the page's last `lab.here`), or where it will open. */
  here?: LabHere;
  path?: string;
  devUrl?: string;
  /** The run the drawer follows. */
  runId?: string;
  /** What the agent session is doing, as the view last drew it. */
  activity?: string;
  /** Saves that wait for the agent's turn to end, oldest first; `drop` answers the page that one won't go in. */
  queue: { write: () => Promise<void>; drop: (why: string) => void }[];
  /** What finished while nobody looked. */
  unseen?: ViewStatus;
  /** The component's: open a path by reloading the frame there; show the agent pane. */
  reopen?: (path: string) => void;
  unfold?: () => boolean;
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const BUSY = new Set(["working", "waiting"]);

/** The tab's status from what's going on, for the view on screen and for one nobody is looking at. */
export function labStatus(s: { dev?: ServiceState; run?: TaskRun; turn?: AgentTurn; activity?: string; unseen?: ViewStatus; runLabel?: (run: TaskRun) => string }): ViewStatus | undefined {
  if (s.dev?.state === "starting") return { label: "Starting lab…", tone: "working" };
  if (s.dev?.state === "failed") return { label: "Lab server failed", tone: "error", detail: s.dev.error };
  if (s.run && isActive(s.run)) {
    const pct = s.run.progress?.value !== undefined ? ` ${Math.round(s.run.progress.value * 100)}%` : "…";
    return { label: `${s.run.label}${pct}`, tone: s.run.state === "awaiting-approval" ? "attention" : "working", ...(s.runLabel ? { detail: s.runLabel(s.run) } : {}) };
  }
  const running = s.turn && !s.turn.outcome;
  if (s.activity === "waiting" || (running && s.turn?.waiting)) return { label: "Agent needs you", tone: "attention", ...(s.turn?.waiting?.detail ? { detail: s.turn.waiting.detail } : {}) };
  if (s.activity === "working" || running) return { label: "Agent working", tone: "working" };
  return s.unseen;
}

export class LabHub {
  readonly entries = new Map<string, LabEntry>();

  /** Lab tabs not drawn yet (just opened, or from before a restart), by view id: they have no entry until they are. */
  private readonly opened = new Map<string, LabTabId>();
  /** Where such a tab should open, when a link asked for it. */
  private readonly starts = new Map<string, string>();

  /** An open lab tab, drawn or not (DimSum asks every one for its idle status). */
  saw(viewId: string, kind: LabTabId) {
    if (!this.entries.has(viewId)) this.opened.set(viewId, kind);
  }
  /** The link a tab drawn for the first time was asked to open at. */
  takeStart(viewId: string): string | undefined {
    const path = this.starts.get(viewId);
    this.starts.delete(viewId);
    return path;
  }

  /** Files with uncommitted changes when each run started (null: no git to ask), so its undo spares what came before. */
  private readonly dirtyBefore = new Map<string, Set<string> | null>();

  constructor(private readonly ctx: ExtensionContext) {}

  /** The files git has uncommitted changes in now (null when it can't say). */
  async dirtyNow(): Promise<Set<string> | null> {
    const status = await this.ctx.sourceControl?.status().catch(() => null);
    if (!status || status.truncated) return null;
    return new Set(status.changes.flatMap((c) => [c.path, ...(c.originalPath ? [c.originalPath] : [])]));
  }

  /** A run started: what was already changed before it. */
  ranFrom(runId: string, dirty: Set<string> | null) {
    this.dirtyBefore.set(runId, dirty);
  }

  entry(viewId: string): LabEntry {
    let e = this.entries.get(viewId);
    if (!e) this.entries.set(viewId, (e = { viewId, mounted: false, queue: [] }));
    return e;
  }

  /** A lab's tab: the one on screen, else the one opened last. */
  private tab(kind: LabTabId): string | undefined {
    const drawn = [...this.entries.values()].filter((e) => e.kind === kind);
    return (drawn.find((e) => e.mounted) ?? drawn.at(-1))?.viewId ?? [...this.opened].findLast(([, k]) => k === kind)?.[0];
  }

  /** Shows a lab's tab (a new one when there's none), at `path` when given. */
  async open(kind: LabTabId, path?: string): Promise<{ viewId: string; opened: boolean }> {
    const viewId = this.tab(kind);
    if (!viewId) {
      const { view, label } = labInfo(kind);
      return { viewId: this.ctx.views.create({ type: view, title: label, ...(path ? { state: { path } } : {}) }), opened: true };
    }
    const e = this.entries.get(viewId);
    if (path && e) await this.goTo(e, path);
    else if (path) this.starts.set(viewId, path);
    if (!e?.mounted) await this.ctx.commands.execute("view.activate", { workspaceId: this.ctx.extension.workspaceId, viewId });
    return { viewId, opened: false };
  }

  /** Moves a lab: the page goes there itself (no reload); an older page, or one not connected, opens there by reloading. */
  async goTo(e: LabEntry, path: string): Promise<void> {
    if (!e.mounted) return e.setState?.({ path });
    const asked = e.connection ? await e.connection.call<{ ok: boolean }>(PAGE_METHODS.navigate, { path }).then((r) => r?.ok === true, () => false) : false;
    if (!asked) e.reopen?.(path);
    // Kept now: shown another tab a moment later, this page never gets to say it moved.
    if (labOf(path) === e.kind) e.setState?.({ path });
  }

  /** The lab an agent's command means: the one on screen, else the one opened last. */
  current(): LabEntry | undefined {
    const all = [...this.entries.values()];
    return all.find((e) => e.mounted) ?? all.at(-1);
  }

  private turns(e: LabEntry): AgentTurn[] {
    if (!e.agent) return [];
    try {
      return this.ctx.agents.turns(e.agent);
    } catch {
      return [];
    }
  }

  /** The agent is mid-turn (working, or waiting for the person): a save now would become part of that turn's Undo. */
  busy(e: LabEntry): boolean {
    const last = this.turns(e).at(-1);
    return BUSY.has(e.activity ?? "") || Boolean(last && !last.outcome);
  }

  /**
   * A direct save from the page (`lab.saveKnobs`, `lab.saveLine`, `lab.saveCast`): now, or once the agent's turn ends.
   * A queued one answers `{ queued: true }`; when it goes in, the page hears `lab.saved` with its result.
   */
  async save<T>(
    e: LabEntry,
    write: () => Promise<T>,
    note: (result: T) => SavedNote,
    what: (result: T) => { saved: string[]; refused: string[] },
    failed: (message: string) => T,
  ): Promise<T | Queued> {
    if (!this.busy(e)) return write();
    const drop = (why: string) => e.connection?.notify(PAGE_METHODS.saved, note(failed(why)));
    e.queue.push({ drop, write: async () => {
      // A write that throws still answers the page (as refused), so it never stays "Waiting…".
      const result = await write().catch((error: unknown) => failed(message(error)));
      e.connection?.notify(PAGE_METHODS.saved, note(result));
      const { saved, refused } = what(result);
      if (refused.length) this.ctx.notifications.show({ title: "Lab: not saved", body: `${refused.join("; ")}. Ask the agent instead.`, tone: "warning", timeout: 8000 });
      // The page says so itself; a notification only when no page heard it (it reloaded, or the Lab is off screen).
      else if (saved.length && !e.connection) this.ctx.notifications.show({ title: "Lab: saved after the agent's turn", body: saved.join(", "), tone: "success", timeout: 5000 });
    } });
    return { queued: true };
  }

  /** The turn ended (or the session went): the saves that waited go in, one after another. */
  async flush(e: LabEntry): Promise<void> {
    const queued = e.queue.splice(0);
    for (const { write } of queued) {
      try {
        await write();
      } catch (error) {
        this.ctx.notifications.show({ title: "Lab: a waiting save failed", body: message(error), tone: "error", timeout: 8000 });
      }
    }
  }

  /**
   * The extension is stopping (DimSum rebuilds it when one of its files changes, which the agent may do mid-turn):
   * the queue lives only here, so every waiting save is answered as not saved rather than lost without a word.
   */
  dropQueued(why = "The lab reloaded before the agent's turn ended: press Save again.") {
    let dropped = 0;
    for (const e of this.entries.values()) {
      for (const { drop } of e.queue.splice(0)) {
        dropped += 1;
        try {
          drop(why);
        } catch {
          // the page is already gone; the notification below still says so
        }
      }
    }
    if (dropped) {
      try {
        this.ctx.notifications.show({ title: `Lab: ${plural(dropped, "waiting save")} not written`, body: why, tone: "warning", timeout: 10000 });
      } catch {
        // stopping: nothing more to tell
      }
    }
  }

  private publish(e: LabEntry) {
    if (e.mounted) return;
    const turn = this.turns(e).at(-1);
    const run = e.runId ? this.ctx.tasks?.get(e.runId) : undefined;
    e.setStatus?.(labStatus({ run, turn, unseen: e.unseen }));
  }

  /** The view went off screen: from now on the hub keeps its status. */
  unmounted(e: LabEntry) {
    e.mounted = false;
    e.frame = undefined;
    e.connection = undefined;
    this.publish(e);
  }

  /** The view is on screen: whatever finished has been seen. */
  mounted(e: LabEntry) {
    e.mounted = true;
    this.opened.delete(e.viewId);
    e.unseen = undefined;
  }

  /** The events that matter to a lab whether or not it's on screen. */
  listen(): { dispose(): void }[] {
    const { ctx } = this;
    const forAgent = (turn: AgentTurn) => [...this.entries.values()].filter((e) => e.agent && e.agent === turn.viewId);
    return [
      ctx.events.on("agent.turn.started", ({ turn }) => forAgent(turn).forEach((e) => this.publish(e))),
      ctx.events.on("agent.turn.waiting", ({ turn }) => forAgent(turn).forEach((e) => this.publish(e))),
      ctx.events.on("agent.turn.finished", ({ turn }) => {
        for (const e of forAgent(turn)) {
          const files = turn.changedFiles ?? [];
          if (files.length) {
            const last: LastTurn = { id: turn.id, index: turn.index, files, at: turn.endedAt ?? Date.now() };
            // The drawer shows the changes, unless a recording it follows is still going.
            const run = e.runId ? ctx.tasks?.get(e.runId) : undefined;
            e.setState?.({ lastTurn: last, ...(isActive(run) ? {} : { drawer: "changes" }) });
          }
          if (!e.mounted) {
            const failed = turn.outcome === "failed" ? "Agent stopped" : turn.outcome === "interrupted" ? "Agent interrupted" : "Agent finished";
            e.unseen = { label: files.length ? `${failed}: ${plural(files.length, "file")} changed` : failed, tone: turn.outcome === "failed" ? "error" : "ready", unseen: true };
          }
          this.publish(e);
          void this.flush(e);
        }
      }),
      ctx.events.on("task.progress", ({ run }) => { for (const e of this.entries.values()) if (e.runId === run.id) this.publish(e); }),
      ctx.events.on("task.finished", ({ run }) => {
        for (const e of this.entries.values()) {
          if (e.runId !== run.id || e.mounted) continue;
          e.unseen = { label: `${run.label}: ${run.state === "succeeded" ? "done" : run.state}`, tone: run.state === "succeeded" ? "ready" : run.state === "failed" ? "error" : "idle", unseen: true };
          this.publish(e);
        }
      }),
      ctx.events.on("view.opened", ({ viewId, type, workspaceId }) => {
        const lab = LABS.find((l) => l.view === type);
        if (lab && workspaceId === ctx.extension.workspaceId && !this.entries.has(viewId)) this.opened.set(viewId, lab.id);
      }),
      ctx.events.on("view.closed", ({ viewId }) => {
        this.opened.delete(viewId);
        this.starts.delete(viewId);
        this.entries.delete(viewId);
        // The agent session closed: nothing will end its turn now. Forget it here too, since the lab may be off screen
        // (its own listener unmounted), so the next Ask makes a new one.
        for (const e of this.entries.values()) {
          if (e.agent !== viewId) continue;
          e.agent = undefined;
          e.setState?.({ agent: undefined, agentOpen: false });
          void this.flush(e);
        }
      }),
    ];
  }

  /** The commands an agent in this workspace may run (`dimsum command call <id> '<json>'`). */
  registerCommands() {
    const { ctx } = this;
    const onScreen = () => {
      const e = this.current();
      if (!e?.mounted || !e.frame) throw new Error("No lab is on screen (another tab is shown). Ask the person to show one, or call lab.open, then try again.");
      return e as LabEntry & { frame: LocalPreviewFrame };
    };
    const link = (e: LabEntry | undefined, path: string) => (e?.devUrl ? new URL(path, e.devUrl).href : path);

    // `dimsum command call lab.here` with no JSON sends no arguments: the commands that need none take none too.
    ctx.commands.register("lab.capture", async (args) => {
      const name = args?.name;
      const e = onScreen();
      const files = ctx.files;
      if (!files) throw new Error("Only a workspace extension can save files.");
      const file = `qa-output/lab/${name ?? `lab-${new Date().toISOString().replace(/[:.]/g, "-")}`}.png`;
      const bytes = await e.frame.capture();
      await files.mkdir("qa-output/lab");
      const before = await files.stat(file);
      const written = await files.writeBytes(file, bytes, before?.hash ?? null);
      if (!written.ok) throw new Error(`${file} changed while it was being saved; try again.`);
      return { path: file, file: ctx.extension.root ? `${ctx.extension.root}/${file}` : file, bytes: bytes.length, where: e.here?.label };
    }, {
      title: "Picture of the lab",
      description: "Saves a PNG of the lab as it is on screen to qa-output/lab/<name>.png and answers its path. Read the file to see it.",
      args: optional(object({ name: optional(string({ maxLength: 80, test: isName, description: "A file name without .png: letters, digits, - and _." })) })),
      agents: true,
    });

    ctx.commands.register("lab.consoleErrors", async () => {
      const e = onScreen();
      return { where: e.here?.label, errors: await e.frame.consoleErrors() };
    }, {
      title: "The lab's console errors",
      description: "The lab page's recent console errors and uncaught exceptions (at most 100), oldest first.",
      args: optional(object({})),
      agents: true,
    });

    ctx.commands.register("lab.open", async (args) => {
      const { lab, path } = args ?? {};
      const kind = labOf(path) ?? lab;
      if (path && !labOf(path)) throw new Error(`${path} isn't a lab's link (they have cam= or feel=, or start with /#/world/characters or /#/world/dialogue).`);
      return this.open(kind ?? this.current()?.kind ?? "characters", path);
    }, {
      title: "Open a lab",
      description: "Shows a lab's tab in this worktree (characters, camera, feel or dialogue), or opens one; with a lab link, at that place.",
      args: optional(object({
        lab: optional(literal(...LAB_TABS)),
        path: optional(string({ maxLength: 4000, test: isLabPath, description: "A lab link, such as /#/world/poles/slide/top?feel=1." })),
      })),
      agents: true,
    });

    ctx.commands.register("lab.show", async ({ path }) => {
      // Another lab's link goes to that lab's tab; any other (a game's, with no lab) to the lab that's there.
      const kind = labOf(path);
      const e = this.current();
      if (kind && e?.kind !== kind) {
        const { viewId } = await this.open(kind, path);
        return { shown: true, lab: kind, path, link: link(this.entries.get(viewId) ?? e, path) };
      }
      if (!e) throw new Error("No lab is open in this workspace: give a lab's link (with ?feel=1 or ?cam=1, say), or call lab.open.");
      await this.goTo(e, path);
      if (!e.mounted) return { shown: false, lab: e.kind, path, link: link(e, path), note: "That lab's tab isn't on screen: it opens there next time it is shown." };
      return { shown: true, lab: e.kind, path, link: link(e, path) };
    }, {
      title: "Show a lab link",
      description: "Opens a lab deep link in that lab's tab, so the person sees what you changed (#/world/... paths, such as /#/world/poles/slide/top?feel=1).",
      args: object({ path: string({ maxLength: 4000, test: isLabPath, description: "A path on the lab's dev server starting with /, such as /#/world/dialogue/peru." }) }),
      agents: true,
    });

    ctx.commands.register("lab.here", async () => {
      const e = this.current();
      if (!e) return { open: false };
      const path = e.here?.path ?? e.path ?? labStart(e.kind ?? "characters");
      return { open: true, onScreen: e.mounted, path, link: link(e, path), ...(e.here ? { tab: e.here.tab, label: e.here.label } : {}) };
    }, {
      title: "Where the lab is",
      description: "The Lab's tab, label and deep link right now (the same as the `lab` chip on your prompt).",
      args: optional(object({})),
      agents: true,
    });
  }

  /**
   * "Ask agent" from the page: the words go below what's in the lab agent's prompt, the `lab` chip says where the lab is
   * now, and the cursor goes there. The session is made if this is the first Ask, and a folded agent pane opens.
   * A picture goes along when asked (M5): the page's own (`attach`, the character lab's studio), or the frame as it's
   * shown (`capture`, taken first, before the pane opens over part of it). No words: only the picture (Attach).
   */
  async ask(e: LabEntry, text: string, chip: () => Promise<void>, picture: { capture?: boolean; attach?: PngParams } = {}): Promise<{ ok: true }> {
    const workspaceId = this.ctx.extension.workspaceId;
    if (!workspaceId) throw new Error("Only a workspace extension has an agent.");
    const shot = picture.capture ? await e.frame?.capture().catch(() => undefined) : undefined;
    if (picture.capture && !shot) throw new Error("Couldn't take a picture of the lab: show its tab and try again.");
    const agent = e.agent ?? e.makeAgent?.();
    if (!agent) throw new Error("The lab has no agent session: show its tab and try again.");
    e.agent = agent;
    // Opened before the prompt is filled in: if that fails, the person still sees the agent they asked for.
    const unfolded = e.unfold?.() ?? false;
    await chip();
    const attach = (name: string, bytes: Uint8Array) => this.ctx.commands.execute("agent.composer.attachBytes", { workspaceId, viewId: agent, name, bytes });
    if (shot) await attach(`${pngName(`lab-${e.here?.label ?? "view"}`.toLowerCase())}.png`, shot);
    if (picture.attach) await attach(`${picture.attach.name}.png`, picture.attach.data);
    if (text) await this.ctx.commands.execute("agent.composer.setDraft", { workspaceId, viewId: agent, text, mode: "append" });
    const focus = () => void this.ctx.commands.execute("agent.composer.focus", { workspaceId, viewId: agent }).catch(() => undefined);
    if (unfolded) setTimeout(focus, 400);
    else focus();
    return { ok: true };
  }

  /** "Undo this run" for a recording: DimSum can't undo a task run itself (G3), so the agent is asked to put the files back. */
  async askRestore(e: LabEntry, run: TaskRun): Promise<void> {
    const files = run.changedFiles ?? [];
    if (!files.length) return;
    // git restore goes back to the last commit, not to before this run: a file that already had changes (an earlier
    // recording not yet committed, the shared voice map) would lose them too. Those get undone by hand, or asked about.
    const dirty = this.dirtyBefore.get(run.id);
    const spare = dirty ? files.filter((f) => dirty.has(f)) : [];
    const clean = dirty ? files.filter((f) => !dirty.has(f)) : files;
    const text = dirty
      ? [
          `Undo the "${run.label}" run (${run.id}). Then tell me what you put back.`,
          ...(clean.length ? [`These had no uncommitted changes before the run: put them back with git (\`git restore\` the tracked ones, delete the new files git doesn't track):`, ...clean.map((f) => `- ${f}`)] : []),
          ...(spare.length ? [`These already had uncommitted changes before the run, so don't \`git restore\` them (that would lose the earlier changes too). Take out only what this run added (for example the new clips' entries), or ask me if you can't tell:`, ...spare.map((f) => `- ${f}`)] : []),
        ].join("\n")
      : [
          `Undo the "${run.label}" run (${run.id}): put these files back as they were before it, then tell me what you put back. First check \`git diff\`: \`git restore\` only a file whose changes are all from this run. A file that also has earlier uncommitted changes (an earlier recording) keeps them: take out only this run's part, or ask me.`,
          ...files.map((f) => `- ${f}`),
        ].join("\n");
    await this.ask(e, text, async () => undefined);
  }
}

/** A capture's name: one file in qa-output/lab, nothing that climbs out. */
const isName = (name: string) => /^[A-Za-z0-9][\w-]{0,79}$/.test(name);

export const LAB_SAVES = [LAB_METHODS.saveKnobs, LAB_METHODS.saveLine, LAB_METHODS.saveCast, LAB_METHODS.saveColors] as const;
