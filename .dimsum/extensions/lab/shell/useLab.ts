// What every lab's tab does, whichever lab it is: the dev server and the frame's place, the page bridge and its saves, the
// runs, the tab's own agent, and the tab's status. LabShell.tsx draws it; hub.ts carries on while the tab is off screen.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ExtensionContext, TaskRun, ViewComponentProps } from "@dimsum/sdk";
import {
  COMPOSER, LAB_EVENTS, LAB_FILE_GLOBS, LAB_METHODS, PAGE_METHODS, isLabPath, labStart, linesFileOf, soloPath, type LabHere, type LabTabId, type RunResult,
} from "../../../../src/world/labs/bridge/protocol";
import { labStatus, type LabEntry, type LabHub, type LastTurn } from "../hub";
import { labInfo, labOf } from "../labs";
import { labMethods, saveCast, saveColors, saveKnobs, saveLine, savePng } from "../methods";
import { MID_TURN, WRITES_TRACKED, followRun, isActive, planVoice, runState, runTask, type LabRun } from "../tasks";
import { AGENT_WIDTH } from "./AgentPane";

/** What a lab's component gets: its view's props, and the extension's own. */
export interface LabViewProps extends ViewComponentProps {
  ctx: ExtensionContext;
  hub: LabHub;
}

interface LabState {
  /** Where the frame opens: the last place inside this lab. Written by the page's `lab.here`; read when the frame mounts. */
  path?: string;
  /** The lab's agent session: a child view, made the first time it's needed. */
  agent?: string;
  /** The agent's pane is open. Folded until you press Agent, or Ask agent in the lab. */
  agentOpen?: boolean;
  agentWidth?: number;
  /** The run the drawer under the frame follows (a recording), kept so it comes back after a reload. */
  runId?: string;
  /** What the drawer under the frame shows: a run's output, or the agent's last changes (M4). */
  drawer?: boolean | "task" | "changes";
  /** The lab agent's last turn that changed files (M4). */
  lastTurn?: LastTurn;
}

export function useLab(kind: LabTabId, props: LabViewProps) {
  const { ctx, hub, view, workspace, setState, setStatus } = props;
  const saved = (view.state ?? {}) as LabState;
  const start = isLabPath(saved.path) && labOf(saved.path) === kind ? saved.path : labStart(kind);
  // Read once: feeding the live URL back into LocalPreview's `path` would change the frame's src and reload it. Only
  // while the server is down (sharing on the network restarts it) does the frame's path move to where the lab is, so
  // it comes back there instead of where it first opened.
  const [framePath, setFramePath] = useState(() => hub.takeStart(view.id) ?? start);
  // A new key remounts the frame: `lab.show` on a page that can't go there itself.
  const [frameKey, setFrameKey] = useState(0);
  const [here, setHere] = useState<LabHere | undefined>();
  const dev = ctx.services?.use("dev");
  const { agent, makeAgent } = useLabAgent(kind, props);
  useEffect(() => {
    if (dev && dev.state !== "ready" && here) setFramePath(start);
  }, [dev?.state]);

  // The run the drawer follows (a recording): it outlives a reload of the window, so the drawer finds it again.
  const run = ctx.tasks?.useRun(saved.runId);
  const percent = run?.progress?.value !== undefined ? Math.round(run.progress.value * 100) : undefined;
  // The lab agent: what it's doing, and its turn now.
  const activity = ctx.agents.useActivity(agent);
  const turn = ctx.agents.useTurns(agent).at(-1);
  const agentBusy = activity === "working" || activity === "waiting" || Boolean(turn && !turn.outcome);

  // What the hub (hub.ts) needs while this view is off screen, and for the agents' commands.
  const entry: LabEntry = hub.entry(view.id);
  Object.assign(entry, { kind, agent, makeAgent, setStatus, setState, path: saved.path, devUrl: dev?.url, runId: saved.runId, activity, here: here ?? entry.here });
  entry.reopen = (p) => {
    setFramePath(p);
    setFrameKey((k) => k + 1);
  };
  entry.unfold = () => {
    if (saved.agentOpen && agent) return false;
    setState({ agentOpen: true });
    return true;
  };
  // A block body: an effect must return nothing or a clean-up function.
  useEffect(() => {
    hub.mounted(entry);
    return () => hub.unmounted(entry);
  }, [view.id]);

  // The tab's status: starting, a run going, the agent working or asking, failed; a ready lab needs no badge. On screen
  // nothing is unseen; off screen the hub keeps it (and marks what finished meanwhile).
  useEffect(() => {
    setStatus(labStatus({ dev, run, turn, activity, runLabel: runState }));
  }, [dev?.state, dev?.error, run?.state, run?.label, percent, activity, turn?.id, turn?.outcome, Boolean(turn?.waiting)]);

  // The `lab` chip on the agent's prompt: where the lab is, sent along with every prompt until removed. So "make this
  // slide floatier" needs no "in the feel lab, on the poles slide". It's put back when the lab goes somewhere else (a
  // new scene, not every knob in the address bar) and on every Ask.
  const chip = (h: LabHere | undefined) => {
    // The entry's: an Ask may have made the session a moment ago, before this view drew again.
    if (!entry.agent || !h) return Promise.resolve();
    return ctx.commands.execute("agent.composer.setContext", {
      workspaceId: workspace.id, viewId: entry.agent, key: "lab",
      label: clip(`Lab · ${h.label}`, 80),
      text: labContext(h, dev?.url),
    }).then(() => undefined, (error: unknown) => console.warn("Lab: the agent's lab chip failed:", error));
  };
  useEffect(() => void chip(here), [agent, here?.label, here?.file, dev?.url]);

  // The page moved. Out of this lab (the game's own Back button), the tab keeps the last place inside it.
  const moved = (h: LabHere) => {
    entry.here = h;
    setHere(h);
    if (labOf(h.path) === kind) setState({ path: h.path });
  };
  const away = Boolean(here && labOf(here.path) !== kind);

  // The page's calls. Handlers read the latest props through a ref, so the methods stay the same.
  const latest = useRef({ setState, moved, chip, run: (_: LabRun): Promise<RunResult> => Promise.resolve({ error: "not ready" }) });
  Object.assign(latest.current, { setState, moved, chip });
  const methods = useMemo(() => labMethods({
    here: (h) => {
      latest.current.moved(h);
    },
    // Direct saves: at once, or once the agent's turn ends (hub.save).
    saveKnobs: (edits) => hub.save(entry, () => saveKnobs(ctx.files!, edits), (result) => ({ method: LAB_METHODS.saveKnobs, result }), (r) => ({
      saved: r.saved.map((e) => `${e.group}.${e.key} = ${e.to}`),
      refused: r.refused.map((e) => `${e.group}.${e.key}: ${e.message}`),
    }), (message) => ({ saved: [], refused: edits.map((e) => ({ ...e, reason: "failed" as const, message })) })),
    saveLine: (params) => hub.save(entry, () => saveLine(ctx.files!, params), (result) => ({ method: LAB_METHODS.saveLine, params, result }), (r) => ({
      saved: r.saved ? [`${params.place} line ${params.key}`] : [],
      refused: r.saved ? [] : [`${params.place} line ${params.key}: ${r.message}`],
    }), (message) => ({ saved: false, reason: "failed", message })),
    saveCast: (params) => hub.save(entry, () => saveCast(ctx.files!, params), (result) => ({ method: LAB_METHODS.saveCast, params, result }), (r) => ({
      saved: r.saved ? [`${params.speaker}'s levers`] : [],
      refused: r.saved ? [] : [`${params.speaker}'s levers: ${r.message}`],
    }), (message) => ({ saved: false, reason: "failed", message })),
    saveColors: (params) => hub.save(entry, () => saveColors(ctx.files!, params), (result) => ({ method: LAB_METHODS.saveColors, params, result }), (r) => ({
      saved: r.saved ? ["Dad's colors"] : [],
      refused: r.saved ? [] : [`Dad's colors: ${r.message}`],
    }), (message) => ({ saved: false, reason: "failed", message })),
    // qa-output is gitignored: a turn never counts it, so a picture never waits for the agent.
    savePng: (params) => savePng(ctx.files!, params),
    ask: ({ text, here: h, capture, attach }) => {
      if (h) latest.current.moved(h);
      return hub.ask(entry, text, () => latest.current.chip(h ?? entry.here), { capture, attach });
    },
    baseLines: async (place) => ({ text: (await ctx.sourceControl?.original(linesFileOf(place), "default").catch(() => null)) ?? null }),
    plan: (place) => (hub.busy(entry) ? Promise.resolve({ error: MID_TURN }) : planVoice(ctx, place)),
    run: (params) => latest.current.run(params),
  }), []);
  // A run for the page or the header: the drawer follows it, and its undo spares what was changed before it.
  const startRun = async (params: LabRun) => {
    if (WRITES_TRACKED.has(params.taskId) && hub.busy(entry)) return { error: MID_TURN };
    const dirty = await hub.dirtyNow();
    return runTask(ctx, params, (started) => {
      hub.ranFrom(started.id, dirty);
      latest.current.setState({ runId: started.id, drawer: "task" });
      followRun(ctx, started);
    });
  };
  latest.current.run = startRun;
  // `agent` is read for each call and event, so a new session needs no reconnect.
  const bridge = useMemo(() => ({
    methods,
    agent,
    host: ["clipboard.writeText", "notify", COMPOSER.setDraft, COMPOSER.focus],
    events: ["service.state", LAB_EVENTS.taskStarted, LAB_EVENTS.taskProgress, LAB_EVENTS.taskFinished, LAB_EVENTS.turnFinished, ...LAB_FILE_GLOBS.map((glob) => `${LAB_EVENTS.files}:${glob}`)],
    context: () => ({ lab: 1 }),
  }), [methods, agent]);

  const goTo = (path: string) => hub.goTo(entry, path);

  return {
    ctx, hub, kind, entry, info: labInfo(kind), workspace, saved, setState, dev, here, away, agent, agentBusy, run, percent, bridge, frameKey,
    running: isActive(run),
    /** What the frame opens: this lab alone, without the web page's own lab bar. */
    framePath: soloPath(framePath),
    /** Where the lab is now, as a link anyone can open. */
    path: here?.path ?? framePath,
    drawer: saved.drawer === true ? ("task" as const) : saved.drawer || undefined,
    agentWidth: saved.agentWidth ?? AGENT_WIDTH,
    startRun,
    back: () => void goTo(start),
    toggleAgent: () => {
      const open = Boolean(saved.agentOpen && agent);
      if (!open) makeAgent();
      setState({ agentOpen: !open });
    },
    undoRun: (r: TaskRun) => void hub.askRestore(entry, r).catch((error: unknown) => console.warn("Lab: couldn't ask the agent:", error)),
    attach: (name: string, data: Uint8Array) =>
      void hub.ask(entry, "", () => latest.current.chip(entry.here), { attach: { name, data } }).catch((error: unknown) => console.warn("Lab: couldn't attach:", error)),
  };
}
export type Lab = ReturnType<typeof useLab>;

/**
 * The tab's own agent session: a child view, made the first time it's needed (Agent, or Ask agent) and kept in the
 * view's state, so it comes back after a reload or a restart and closes with the tab. Closed on its own (its header, or
 * Open in tab and then closed), the next press makes a new one.
 */
function useLabAgent(kind: LabTabId, { ctx, view, setState }: LabViewProps) {
  const agent = ((view.state ?? {}) as LabState).agent;
  // view.state lags a render behind setState: don't make two.
  const made = useRef<string | undefined>(undefined);
  useEffect(() => {
    const closed = ctx.events.on("view.closed", (e) => {
      if (e.viewId !== (agent ?? made.current)) return;
      made.current = undefined;
      setState({ agent: undefined, agentOpen: false });
    });
    return () => closed.dispose();
  }, [agent]);
  const makeAgent = (): string => {
    const id = agent ?? made.current ?? ctx.views.create({ type: "agent", title: `${labInfo(kind).label} agent`, parentViewId: view.id });
    if (id !== agent) {
      made.current = id;
      setState({ agent: id });
    }
    return id;
  };
  return { agent: agent ?? made.current, makeAgent };
}

/** What the `lab` chip tells the agent. */
function labContext(here: LabHere, url: string | undefined) {
  return [
    "The person is looking at Kaylee's lab in DimSum (the lab beside this session), on this worktree's own dev server.",
    `Where: ${here.label}`,
    `Link: ${url ? new URL(here.path, url).href : here.path}`,
    ...(here.file ? [`Source: ${here.file}`] : []),
    "To see it: `dimsum command call lab.capture '{\"name\":\"x\"}'` (a PNG in qa-output/lab), `lab.consoleErrors`, `lab.here`, and `lab.show '{\"path\":\"/#/world/...\"}'` to show the person a link.",
  ].join("\n");
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
