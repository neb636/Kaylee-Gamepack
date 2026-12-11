// Kaylee's lab inside DimSum: the game's lab (#/world/lab and its tabs) on this worktree's own dev server, with the
// worktree and branch, the server's state and "Open on iPad" above it. The plan is reports/kaylee-lab-build-plan.md in
// the main checkout; M1 built the hosting and the page bridge handshake, M2 the Feel lab end to end.
//
// The page talks back over the page bridge (src/world/labs/bridge/): `lab.here` says where it is, and the view keeps
// that path in its state, so the next time the frame opens (a reload, a restart) it opens there. Beside the lab is its
// own agent session (a child view): the page's "Ask agent" fills in its prompt, a `lab` chip on that prompt says where
// the lab is, and the person presses Send. The feel lab's Save goes straight into the source (`lab.saveKnobs`); so do
// the dialogue lab's line Edit (`lab.saveLine`) and lever Save (`lab.saveCast`). Its Plan runs the free `voice.plan`
// task (`lab.plan`), and Record a paid one (`lab.run`): keys first, then DimSum's own confirm, then the run's output in a
// drawer under the frame, with Cancel (M3).
//
// M4, the agent loop: when the lab agent's turn ends the drawer shows what it changed (each text file's diff) with Undo
// turn; a direct save made while the agent works waits for its turn to end (so Undo never takes it too); the tab says
// what finished while nobody looked; and the agent can see the lab with `dimsum command call lab.capture`,
// `lab.consoleErrors`, `lab.show` and `lab.here` (hub.ts).
//
// M5, characters and camera: Ask attaches a picture (the studio's, or the frame as shown) and the `lab` chip names the
// character's source file; Export saves a PNG into qa-output/lab (`lab.savePng`) or attaches it; Dad's Colors save into
// dad-colors.json (`lab.saveColors`) and Regenerate runs `dad.texture` (`lab.run`), whose before/now sheet shows in the
// drawer; Contact sheet runs `qa.art-pass`. The header's Run menu films a reel of the view, takes every screen's
// screenshots, or runs `npm run verify` (never beside a task that builds dist/ too).
//
// M6, the iPad: Open on iPad shows a QR of this exact view, from this Mac (the dev server shared on the network, live)
// or, while the branch has an open PR, its preview on GitHub Pages (what was last pushed; ipad.ts).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { defineExtension, type ExtensionContext, type ServiceState, type TaskRun, type ViewComponentProps } from "@dimsum/sdk";
import { BUILDS, COMPOSER, LAB_EVENTS, LAB_FILE_GLOBS, LAB_METHODS, VERIFY, isLabPath, linesFileOf, type LabHere, type RunResult } from "../../../src/world/labs/bridge/protocol";
import { ChangesDrawer } from "./changes";
import { LabHub, labStatus, type LabEntry, type LastTurn } from "./hub";
import { labMethods, saveCast, saveColors, saveKnobs, saveLine, savePng } from "./methods";
import { lanLink, notInPreview, previewLink, type Review } from "./ipad";
import { object, optional, string } from "./schema";
import { MID_TURN, WRITES_TRACKED, distClash, followRun, isActive, planVoice, runState, runTask, type LabRun } from "./tasks";

const VIEW = "lab.view";
const DEFAULT_PATH = "/#/world/lab";

interface LabState {
  /** Where the frame opens. Written by the page's `lab.here`; read once, when the frame mounts. */
  path?: string;
  /** The lab's agent session: a child view, made once. */
  agent?: string;
  /** The lab's share of the width beside the agent, in percent. */
  split?: number;
  /** The agent pane folded away (the header's Agent button). */
  agentHidden?: boolean;
  /** The run the drawer under the frame follows (a recording), kept so it comes back after a reload. */
  runId?: string;
  /** What the drawer under the frame shows: a run's output, or the agent's last changes (M4). `true` is M3's "task". */
  drawer?: boolean | "task" | "changes";
  /** The lab agent's last turn that changed files (M4). */
  lastTurn?: LastTurn;
}

/**
 * The lab's share of the width until the person drags the handle: the game wants the room, the agent a terminal wide
 * enough to read (a permission prompt at about 55 columns), so the agent gets 420 px, between a third and a half.
 */
const defaultSplit = (width: number) => Math.round(100 - Math.min(50, Math.max(33, (420 / Math.max(1, width)) * 100)));

const Icon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 1.75h4M6.75 1.75v4.1L2.6 12.6a1.1 1.1 0 0 0 .95 1.65h8.9a1.1 1.1 0 0 0 .95-1.65L9.25 5.85v-4.1" />
    <path d="M4.4 9.75h7.2" />
  </svg>
);

const OpenArgs = object({
  workspaceId: optional(string({ maxLength: 200 })),
  path: optional(string({ maxLength: 4000, test: isLabPath, description: "A path on the dev server, such as /#/world/feel." })),
});

export default defineExtension({
  name: "Kaylee's lab",
  description: "The game's lab (characters, camera, feel, dialogue) on this worktree's own dev server.",
  activate(ctx) {
    // Each lab view, also while it's off screen: its queued saves, its status, and the agents' commands (M4).
    const hub = new LabHub(ctx);
    hub.listen();
    ctx.subscriptions.push({ dispose: () => hub.dropQueued() });
    hub.registerCommands();
    // The lab views open in this workspace, so `lab.open` focuses one instead of opening another.
    const open = new Set<string>();
    ctx.events.on("view.opened", (e) => { if (e.type === VIEW && e.workspaceId === ctx.extension.workspaceId) open.add(e.viewId); });
    ctx.events.on("view.closed", (e) => { if (e.type === VIEW) open.delete(e.viewId); });

    ctx.views.register({
      id: VIEW,
      label: "Lab",
      description: "The game's lab on this worktree's dev server: characters, camera, feel and dialogue.",
      icon: Icon,
      creatable: true,
      listInSidebar: true,
      defaultTitle: "Lab",
      component: (props) => <LabView ctx={ctx} hub={hub} props={props} onMount={(id) => open.add(id)} />,
    });

    ctx.commands.register("lab.open", async ({ workspaceId, path }) => {
      const existing = [...open][0];
      const ws = workspaceId ?? ctx.extension.workspaceId;
      if (existing && ws) {
        // An open lab keeps its own place; `path` only picks where a new one starts.
        await ctx.commands.execute("view.activate", { workspaceId: ws, viewId: existing });
        return { viewId: existing, opened: false };
      }
      const viewId = ctx.views.create({ type: VIEW, title: "Lab", ...(path ? { state: { path } } : {}) });
      open.add(viewId);
      return { viewId, opened: true };
    }, { title: "Open the lab", description: "Opens (or shows) the game's lab for this worktree.", args: OpenArgs });
  },
});

function LabView({ ctx, hub, props, onMount }: { ctx: ExtensionContext; hub: LabHub; props: ViewComponentProps; onMount: (viewId: string) => void }) {
  const { view, workspace, setState, setStatus } = props;
  const saved = (view.state ?? {}) as LabState;
  // Read once: feeding the live URL back into LocalPreview's `path` would change the frame's src and reload it. Only
  // while the server is down (sharing on the network restarts it) does the frame's path move to where the lab is, so
  // it comes back there instead of where it first opened.
  const [framePath, setFramePath] = useState(() => (isLabPath(saved.path) ? saved.path : DEFAULT_PATH));
  // A new key remounts the frame: `lab.show` on a page that can't go there itself.
  const [frameKey, setFrameKey] = useState(0);
  const [here, setHere] = useState<LabHere | undefined>();
  const [branch, setBranch] = useState<string>();
  const [ipad, setIpad] = useState(false);
  const [menu, setMenu] = useState(false);
  const dev = ctx.services?.use("dev");
  const agent = useLabAgent(ctx, props);
  // The view's width, read before the first paint, for the split's first size (Split reads its size once).
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => { setWidth(rootRef.current?.clientWidth ?? 1000); }, []);
  useEffect(() => {
    if (dev && dev.state !== "ready" && here && here.path !== framePath) setFramePath(here.path);
  }, [dev?.state]);

  // A block body: `open.add` returns the Set, and an effect must return nothing or a clean-up function.
  useEffect(() => { onMount(view.id); }, [view.id]);
  useEffect(() => {
    let live = true;
    void ctx.sourceControl?.status().then((s) => { if (live) setBranch(s?.branch); }, () => undefined);
    return () => { live = false; };
  }, [workspace.id]);

  // The run the drawer follows (a recording): it outlives a reload of the window, so the drawer finds it again.
  const run = ctx.tasks?.useRun(saved.runId);
  const running = isActive(run);
  const percent = run?.progress?.value !== undefined ? Math.round(run.progress.value * 100) : undefined;
  // The lab agent: what it's doing, and its turn now.
  const activity = ctx.agents.useActivity(agent);
  const turn = ctx.agents.useTurns(agent).at(-1);
  const agentBusy = activity === "working" || activity === "waiting" || Boolean(turn && !turn.outcome);

  // What the hub (hub.ts) needs while this view is off screen, and for the agents' commands.
  const entry: LabEntry = hub.entry(view.id);
  Object.assign(entry, { agent, setStatus, setState, path: saved.path, devUrl: dev?.url, runId: saved.runId, activity, here: here ?? entry.here });
  entry.reopen = (p) => {
    setFramePath(p);
    setFrameKey((k) => k + 1);
  };
  // "Ask agent" with the pane folded away opens it (a moment after the page's answer: the frame moves, so it reloads).
  entry.unfold = () => {
    if (!saved.agentHidden) return false;
    setTimeout(() => {
      const h = hub.entry(view.id).here;
      if (h) setFramePath(h.path);
      setState({ agentHidden: false });
    }, 50);
    return true;
  };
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
  // new tab or scene, not every knob in the address bar) and on every Ask.
  const chip = (h: LabHere | undefined) => {
    if (!agent || !h) return Promise.resolve();
    return ctx.commands.execute("agent.composer.setContext", {
      workspaceId: workspace.id, viewId: agent, key: "lab",
      label: clip(`Lab · ${h.label}`, 80),
      text: labContext(h, dev?.url),
    }).then(() => undefined, (error: unknown) => console.warn("Lab: the agent's lab chip failed:", error));
  };
  useEffect(() => void chip(here), [agent, here?.label, here?.file, dev?.url]);

  // The page's calls. Handlers read the latest props through a ref, so the methods stay the same.
  const latest = useRef({ setState, setHere, chip, run: (_: LabRun): Promise<RunResult> => Promise.resolve({ error: "not ready" }) });
  Object.assign(latest.current, { setState, setHere, chip });
  const methods = useMemo(() => labMethods({
    here: (h) => {
      latest.current.setHere(h);
      latest.current.setState({ path: h.path });
      entry.here = h;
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
      if (h) {
        latest.current.setHere(h);
        latest.current.setState({ path: h.path });
        entry.here = h;
      }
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

  const path = here?.path ?? framePath;
  // The PR's preview of this view, while the branch has an open pull request (M6).
  const preview = previewLink(workspace.review, path);
  const drawer = saved.drawer === true ? "task" : saved.drawer || undefined;
  // The drawer is a sibling under the frame, never a Split around it: wrapping the frame in one when the drawer opens
  // would remount it, and the page would reload in the middle of a recording.
  const lab = (
    <div style={styles.body}>
      <div style={styles.stage}>
        <ctx.ui.LocalPreview
          key={frameKey}
          service="dev"
          path={framePath}
          title="Kaylee's lab"
          allow={["autoplay", "fullscreen", "clipboard-write"]}
          bridge={bridge}
          onFrame={(frame) => { entry.frame = frame; }}
          onConnect={(connection) => { entry.connection = connection; }}
          style={styles.frame}
        />
        {ipad && (dev?.lanAllowed || preview) ? <IpadCard ctx={ctx} dev={dev} review={workspace.review} path={path} onClose={() => setIpad(false)} /> : null}
        {menu ? <RunCard ctx={ctx} here={here} path={path} onRun={startRun} onClose={() => setMenu(false)} /> : null}
      </div>
      {drawer === "changes" && saved.lastTurn ? (
        <ChangesDrawer ctx={ctx} agent={agent} last={saved.lastTurn} busy={agentBusy} styles={styles} onClose={() => setState({ drawer: false })} />
      ) : drawer && saved.runId ? (
        <TaskDrawer ctx={ctx} runId={saved.runId} onClose={() => setState({ drawer: false })}
          onUndo={agent ? (r) => void hub.askRestore(entry, r).catch((error: unknown) => console.warn("Lab: couldn't ask the agent:", error)) : undefined}
          onAttach={agent ? (name, bytes) => void hub.ask(entry, "", () => latest.current.chip(entry.here), { attach: { name, data: bytes } }).catch((error: unknown) => console.warn("Lab: couldn't attach:", error)) : undefined} />
      ) : null}
    </div>
  );

  return (
    <div ref={rootRef} style={styles.root}>
      <header style={styles.header}>
        <span style={styles.where} title={workspace.path}>
          <strong>{workspace.name}</strong>
          {branch && !sameName(branch, workspace.name) ? <span style={styles.muted}> · {branch}</span> : null}
        </span>
        <ServiceDot service={dev} />
        <span style={{ ...styles.muted, ...styles.label }} title={path}>{here?.label ?? ""}</span>
        <span style={{ flex: 1 }} />
        {saved.lastTurn && drawer !== "changes" ? (
          <button type="button" style={styles.button} title={`What the agent changed in turn ${saved.lastTurn.index}`} onClick={() => setState({ drawer: "changes" })}>
            Changes
          </button>
        ) : null}
        {saved.runId && drawer !== "task" ? (
          <button type="button" style={styles.button} title={runState(run)} onClick={() => setState({ drawer: "task" })}>
            {running ? `${run?.label ?? "Task"}${percent !== undefined ? ` ${percent}%` : "…"}` : "Last run"}
          </button>
        ) : null}
        <button type="button" style={styles.button} aria-expanded={menu} title="A reel of this view, a character's contact sheet, every screen's screenshots, npm run verify" onClick={() => { setMenu(!menu); setIpad(false); }}>
          Run…
        </button>
        {dev?.lanAllowed || preview ? (
          <button type="button" style={styles.button} aria-expanded={ipad} title="A QR code of this exact view for the iPad: from this Mac, or the PR's preview" onClick={() => { setIpad(!ipad); setMenu(false); }}>
            Open on iPad
          </button>
        ) : null}
        <button type="button" style={styles.button} aria-pressed={!saved.agentHidden} title={saved.agentHidden ? "Show the lab's agent" : "Hide the lab's agent"}
          onClick={() => {
            // Folding the pane moves the frame in the tree, so it opens again: where the lab is now, not where it began.
            if (here) setFramePath(here.path);
            setState({ agentHidden: !saved.agentHidden });
          }}>
          Agent
        </button>
      </header>
      {width === undefined ? null : !saved.agentHidden ? (
        <ctx.ui.Split size={saved.split ?? defaultSplit(width)} minSize={25} onResize={(split) => setState({ split: Math.round(split * 10) / 10 })} label="The lab and its agent" style={styles.split}>
          {lab}
          {agent ? <ctx.ui.EmbeddedView viewId={agent} style={styles.agent} /> : <div style={styles.agent} />}
        </ctx.ui.Split>
      ) : lab}
    </div>
  );
}

/**
 * The lab's own agent session: a child view made once and kept in the view's state, so it comes back after a reload or
 * a restart and closes with the lab. Closed on its own (its header, or Open in tab and then closed), a new one takes
 * its place.
 */
function useLabAgent(ctx: ExtensionContext, { view, setState }: ViewComponentProps): string | undefined {
  const agent = ((view.state ?? {}) as LabState).agent;
  // view.state lags a render behind setState: don't make two.
  const made = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (agent || made.current) return;
    try {
      made.current = ctx.views.create({ type: "agent", title: "Lab agent", parentViewId: view.id });
      setState({ agent: made.current });
    } catch (error) {
      // The lab itself is closing (its children close with it).
      console.warn("Lab: no agent session:", error);
    }
  }, [agent]);
  useEffect(() => {
    const closed = ctx.events.on("view.closed", (e) => {
      if (e.viewId !== agent) return;
      made.current = undefined;
      setState({ agent: undefined });
    });
    return () => closed.dispose();
  }, [agent]);
  return agent ?? made.current;
}

/** What the `lab` chip tells the agent. */
function labContext(here: LabHere, url: string | undefined) {
  return [
    "The person is looking at Kaylee's lab in DimSum (the Lab view beside this session), on this worktree's own dev server.",
    `Where: ${here.label}`,
    `Link: ${url ? new URL(here.path, url).href : here.path}`,
    ...(here.file ? [`Source: ${here.file}`] : []),
    "To see it: `dimsum command call lab.capture '{\"name\":\"x\"}'` (a PNG in qa-output/lab), `lab.consoleErrors`, `lab.here`, and `lab.show '{\"path\":\"/#/world/...\"}'` to show the person a link.",
  ].join("\n");
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/** A worktree named after its branch (wb/session-1 → wb-session-1) needs the name only once. */
const sameName = (branch: string, name: string) => branch.replace(/[/\\]/g, "-") === name;

function ServiceDot({ service }: { service: ServiceState | undefined }) {
  const state = service?.state ?? "stopped";
  const color = state === "ready" ? "var(--wb-status-success, #3fb950)" : state === "failed" ? "var(--wb-status-error)" : "var(--wb-text-secondary)";
  return (
    <span style={styles.muted} title={service?.error ?? service?.url ?? ""}>
      <span aria-hidden="true" style={{ ...styles.dot, background: color }} /> dev {state}
      {service?.port ? ` :${service.port}` : ""}
    </span>
  );
}

/**
 * The drawer under the frame: a run's output as it happens, its progress, and Cancel. After a run that changed files
 * (a recording), "Ask agent to undo it": DimSum can't undo a task run (G3), so the agent's prompt asks it to put them back.
 */
function TaskDrawer({ ctx, runId, onClose, onUndo, onAttach }: {
  ctx: ExtensionContext; runId: string; onClose: () => void; onUndo?: (run: TaskRun) => void; onAttach?: (name: string, bytes: Uint8Array) => void;
}) {
  const run = ctx.tasks?.useRun(runId);
  const picture = useRunPicture(ctx, run);
  const active = isActive(run);
  const value = run?.progress?.value;
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => { if (!active) setCancelling(false); }, [active]);
  return (
    <section style={styles.drawer} aria-label="Task output">
      <div style={styles.drawerHead}>
        <strong style={styles.runLabel}>{run?.label ?? "Task"}</strong>
        <span style={{ ...styles.muted, ...styles.runState }} role="status" title={run?.error ?? ""}>{runState(run)}</span>
        {active ? (
          <span style={styles.bar} role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} {...(value !== undefined ? { "aria-valuenow": Math.round(value * 100) } : {})}>
            <span style={{ ...styles.fill, width: value !== undefined ? `${Math.round(value * 100)}%` : "35%", opacity: value !== undefined ? 1 : 0.5 }} />
          </span>
        ) : null}
        {active ? (
          <button type="button" style={styles.button} disabled={cancelling} onClick={() => {
            setCancelling(true);
            void ctx.tasks?.cancel(runId).catch(() => setCancelling(false));
          }}>
            {cancelling ? "Cancelling…" : "Cancel"}
          </button>
        ) : null}
        {run && onUndo && run.state === "succeeded" && run.changedFiles?.length ? (
          <button type="button" style={styles.button} title={`Fills in the agent's prompt: put back the ${run.changedFiles.length} files this run changed (you press Send)`} onClick={() => onUndo(run)}>
            Ask agent to undo it
          </button>
        ) : null}
        {run ? <button type="button" style={styles.button} onClick={() => ctx.tasks?.open(runId)}>Open in tab</button> : null}
        <button type="button" style={styles.button} aria-label="Close the task output" onClick={onClose}>Close</button>
      </div>
      <div style={styles.drawerBody}>
        <div style={styles.output}>{run ? <ctx.ui.TaskOutput runId={runId} /> : null}</div>
        {picture ? (
          <figure style={styles.picture}>
            <img src={picture.url} alt={picture.file} title={picture.file} style={styles.pictureImg} />
            <figcaption style={styles.pictureCaption}>
              <span style={{ ...styles.muted, ...styles.runState }} title={picture.file}>{picture.file}</span>
              {onAttach ? <button type="button" style={styles.button} title="Adds this picture to the agent's prompt" onClick={() => onAttach(picture.name, picture.bytes)}>Attach to agent</button> : null}
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}

/**
 * "Open on iPad" (M1, M6): a QR of this exact view (the lab's live path, every bit of its state included) two ways. On
 * this Mac: the dev server shared on the local network (DimSum asks first), live. The PR's preview: what was last
 * pushed, on GitHub Pages, offered while the branch has an open pull request (DimSum's `workspace.review`).
 */
function IpadCard({ ctx, dev, review, path, onClose }: { ctx: ExtensionContext; dev: ServiceState | undefined; review: Review | undefined; path: string; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const preview = previewLink(review, path);
  const lanOk = Boolean(dev?.lanAllowed);
  const [via, setVia] = useState<"lan" | "preview">(() => (lanOk && (dev?.lan || !preview) ? "lan" : "preview"));
  const shown = !preview ? "lan" : !lanOk ? "preview" : via;
  // What the preview lacks: asked when it's shown (a push or a commit since then shows on the next open).
  const [missing, setMissing] = useState<string>();
  useEffect(() => {
    if (shown !== "preview") return;
    let live = true;
    void ctx.sourceControl?.status().then((s) => { if (live) setMissing(notInPreview(s)); }, () => undefined);
    return () => { live = false; };
  }, [shown]);
  const share = async (on: boolean) => {
    setBusy(true);
    setError(undefined);
    try { await ctx.services?.setLan("dev", on); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };
  const lan = dev?.lan ? lanLink(dev.lanUrl, path) : undefined;
  return (
    <div style={styles.card} role="dialog" aria-label="Open on iPad">
      {preview && lanOk ? (
        <div style={styles.row} role="tablist" aria-label="Where the iPad opens it">
          <button type="button" role="tab" aria-selected={shown === "lan"} style={{ ...styles.button, ...(shown === "lan" ? styles.chosen : {}) }}
            title="Live from this Mac: every change shows at once" onClick={() => setVia("lan")}>This Mac</button>
          <button type="button" role="tab" aria-selected={shown === "preview"} style={{ ...styles.button, ...(shown === "preview" ? styles.chosen : {}) }}
            title="The PR's preview on GitHub Pages: what was last pushed" onClick={() => setVia("preview")}>PR #{review!.number}</button>
        </div>
      ) : null}
      {shown === "preview" && preview ? (
        <>
          <ctx.ui.QrCode value={preview} size={200} label="Scan with the iPad's camera" />
          <code style={styles.link}>{preview}</code>
          <p style={styles.text}>The PR's preview: what was last pushed, a few minutes after each push. No Mac needed.</p>
          {missing ? <p style={{ ...styles.text, color: "var(--wb-status-warning)" }}>{missing}</p> : null}
          <div style={styles.row}>
            <button type="button" style={styles.button} onClick={onClose}>Done</button>
          </div>
        </>
      ) : lan ? (
        <>
          <ctx.ui.QrCode value={lan} size={200} label="Scan with the iPad's camera" />
          <code style={styles.link}>{lan}</code>
          <div style={styles.row}>
            <button type="button" style={styles.button} disabled={busy} onClick={() => void share(false)}>Stop sharing</button>
            <button type="button" style={styles.button} onClick={onClose}>Done</button>
          </div>
        </>
      ) : (
        <>
          <p style={styles.text}>Share this worktree's dev server on the local network, then scan the code with the iPad.</p>
          <div style={styles.row}>
            <button type="button" style={styles.button} disabled={busy || !dev || dev.state === "starting"} onClick={() => void share(true)}>
              {busy ? "Sharing…" : "Share on the network"}
            </button>
            <button type="button" style={styles.button} onClick={onClose}>Cancel</button>
          </div>
        </>
      )}
      {error ? <p style={{ ...styles.text, color: "var(--wb-status-error)" }}>{error}</p> : null}
    </div>
  );
}

const styles = {
  root: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0, background: "var(--wb-bg-panel)", color: "var(--wb-text-primary)" },
  header: {
    display: "flex", alignItems: "center", gap: "var(--wb-space-3)", minHeight: "var(--wb-control-lg)", padding: "0 var(--wb-space-3)",
    borderBottom: "1px solid var(--wb-border)", fontSize: "var(--wb-font-size-sm)", whiteSpace: "nowrap",
  },
  where: { overflow: "hidden", textOverflow: "ellipsis", flex: "0 1 auto", minWidth: 0 },
  label: { overflow: "hidden", textOverflow: "ellipsis", minWidth: 0, flex: "0 1 auto" },
  muted: { color: "var(--wb-text-secondary)" },
  dot: { display: "inline-block", width: 8, height: 8, borderRadius: 4, marginRight: 4, verticalAlign: "middle" },
  button: {
    height: "var(--wb-control-sm)", padding: "0 var(--wb-space-3)", borderRadius: "var(--wb-radius-sm)", border: "1px solid var(--wb-border)",
    background: "var(--wb-bg-raised)", color: "var(--wb-text-primary)", font: "inherit", cursor: "pointer",
  },
  body: { flex: 1, minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column" },
  stage: { position: "relative", flex: 1, minHeight: 0, display: "flex" },
  frame: { flex: 1, minWidth: 0, border: 0 },
  drawer: { flex: "0 0 min(220px, 36%)", minHeight: 0, display: "flex", flexDirection: "column", borderTop: "1px solid var(--wb-border)" },
  // A narrow lab column wraps the head: what runs and how it's going first, then the bar and the buttons.
  drawerHead: {
    display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--wb-space-2) var(--wb-space-3)", padding: "var(--wb-space-2) var(--wb-space-3)",
    fontSize: "var(--wb-font-size-sm)", whiteSpace: "nowrap", borderBottom: "1px solid var(--wb-border)",
  },
  runLabel: { flex: "0 0 auto" },
  runState: { flex: "1 1 120px", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" },
  bar: { position: "relative", flex: "1 1 80px", maxWidth: 220, height: 6, borderRadius: 3, background: "var(--wb-border)", overflow: "hidden" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 3, background: "var(--wb-accent)" },
  output: { flex: 1, minHeight: 0, minWidth: 0, position: "relative" },
  drawerBody: { flex: 1, minHeight: 0, display: "flex" },
  picture: { flex: "0 1 45%", minWidth: 0, margin: 0, display: "flex", flexDirection: "column", borderLeft: "1px solid var(--wb-border)", background: "var(--wb-bg-raised)" },
  pictureImg: { flex: 1, minHeight: 0, width: "100%", objectFit: "contain" },
  pictureCaption: { display: "flex", alignItems: "center", gap: "var(--wb-space-2)", padding: "var(--wb-space-1) var(--wb-space-2)", fontSize: "var(--wb-font-size-xs)" },
  menuItem: {
    display: "grid", gap: 2, width: "100%", textAlign: "left", padding: "var(--wb-space-2) var(--wb-space-3)", borderRadius: "var(--wb-radius-sm)",
    border: "1px solid var(--wb-border)", background: "var(--wb-bg-panel)", color: "var(--wb-text-primary)", font: "inherit", cursor: "pointer",
  },
  split: { flex: 1, minHeight: 0 },
  agent: { height: "100%", minWidth: 0 },
  card: {
    position: "absolute", top: "var(--wb-space-3)", right: "var(--wb-space-3)", width: 260, padding: "var(--wb-space-4)",
    display: "grid", gap: "var(--wb-space-3)", justifyItems: "center", background: "var(--wb-bg-raised)", border: "1px solid var(--wb-border)",
    borderRadius: "var(--wb-radius-lg)", boxShadow: "0 8px 24px rgba(0,0,0,.18)", fontSize: "var(--wb-font-size-sm)",
  },
  link: { fontSize: "var(--wb-font-size-xs)", wordBreak: "break-all", color: "var(--wb-text-secondary)", userSelect: "all" },
  row: { display: "flex", gap: "var(--wb-space-2)" },
  chosen: { background: "var(--wb-accent)", borderColor: "var(--wb-accent)", color: "var(--wb-accent-text)" },
  text: { margin: 0, color: "var(--wb-text-secondary)", whiteSpace: "normal" },
} satisfies Record<string, CSSProperties>;

/** The picture a finished run made, shown beside its output: Dad's before/now sheet, a character's contact sheet. */
const RUN_PICTURES: Record<string, (run: TaskRun) => string | undefined> = {
  "dad.texture": () => "qa-output/lab/dad-colors.png",
  "qa.art-pass": (run) => (typeof run.args?.id === "string" && /^[a-z0-9-]+$/.test(run.args.id) ? `qa-output/art-pass/${run.args.id}.jpg` : undefined),
};

function useRunPicture(ctx: ExtensionContext, run: TaskRun | undefined) {
  const file = run?.state === "succeeded" ? RUN_PICTURES[run.taskId]?.(run) : undefined;
  const [picture, setPicture] = useState<{ file: string; name: string; url: string; bytes: Uint8Array }>();
  useEffect(() => {
    setPicture(undefined);
    if (!file || !ctx.files) return;
    let live = true;
    // DimSum's window allows data: pictures (not blob:).
    ctx.files.readBytes(file).then(({ bytes }) => {
      if (!live) return;
      const type = file.endsWith(".jpg") ? "image/jpeg" : "image/png";
      setPicture({ file, name: file.split("/").pop()!.replace(/\.\w+$/, ""), bytes, url: `data:${type};base64,${base64(bytes)}` });
    }, () => undefined);
    return () => { live = false; };
  }, [file, run?.id, run?.endedAt]);
  return picture;
}

function base64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** The cast id (and the rest of the lineup) a character lab link shows: `/#/world/characters/<id>?lineup=a,b`. */
function castOf(path: string): { id: string; lineup?: string } | undefined {
  const m = /^\/#\/world\/characters\/([a-z0-9-]+)(?:\?(.*))?$/.exec(path);
  if (!m) return undefined;
  const lineup = new URLSearchParams(m[2] ?? "").get("lineup")?.split(",").filter((x) => /^[a-z0-9-]+$/.test(x) && x !== m[1]) ?? [];
  return { id: m[1], ...(lineup.length ? { lineup: lineup.join(",") } : {}) };
}

/** A reel's name and its one moment from where the lab is: the view as a link, watched for six seconds. */
function reelOf(here: LabHere | undefined, path: string) {
  const moment = `${path.replace(/^\//, "")}~6`;
  const name = `lab-${(here?.label ?? "view").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`.slice(0, 80).replace(/-+$/, "");
  return /^#\/[A-Za-z0-9#/?=&.,~_%:+@-]+$/.test(moment) ? { name, moments: [moment] } : undefined;
}

/**
 * The header's Run menu: a reel of the view, a character's contact sheet, every screen's screenshots, `npm run verify`.
 * They run in DimSum (the drawer follows them). `verify` builds dist/ like the others build it first, so it waits
 * for them and they for it.
 */
function RunCard({ ctx, here, path, onRun, onClose }: { ctx: ExtensionContext; here: LabHere | undefined; path: string; onRun: (params: LabRun) => Promise<RunResult>; onClose: () => void }) {
  ctx.tasks?.useRuns();
  const [error, setError] = useState<string>();
  const cast = castOf(path);
  const reel = reelOf(here, path);
  const go = async (params: LabRun) => {
    setError(undefined);
    const result = await onRun(params);
    if ("error" in result) setError(result.error);
    else if ("refused" in result) setError(`Missing ${result.missing.join(", ")}`);
    else onClose();
  };
  const item = (label: string, detail: string, params: LabRun | undefined, why?: string) => {
    const clash = params ? distClash(ctx, params.taskId) : undefined;
    const off = !params || Boolean(clash);
    return (
      <button key={label} type="button" style={{ ...styles.menuItem, ...(off ? { opacity: 0.55, cursor: "default" } : {}) }} disabled={off} title={clash ?? why ?? detail} onClick={() => params && void go(params)}>
        <strong>{label}</strong>
        <span style={styles.muted}>{clash ?? (params ? detail : why)}</span>
      </button>
    );
  };
  return (
    <div style={{ ...styles.card, width: 300, justifyItems: "stretch" }} role="dialog" aria-label="Run">
      {item(cast ? `Contact sheet: ${cast.id}` : "Contact sheet", `Every side, the face${cast?.lineup ? " and the lineup" : ""}, after a build (qa-output/art-pass/${cast?.id ?? "<id>"}.jpg).`,
        cast ? { taskId: "qa.art-pass", args: { id: cast.id, ...(cast.lineup ? { lineup: cast.lineup } : {}) } } : undefined, "Open a character in the Characters tab first.")}
      {item("Reel of this view", `Films this view for six seconds on an iPad (review/reel/${reel?.name ?? "lab"}.mp4).`,
        reel ? { taskId: "reel", args: { name: reel.name, moments: reel.moments, viewport: "ipad-landscape" } } : undefined, "This link has characters a reel can't take.")}
      {item("Screenshots on every screen", "Every Around the World screen on iPads and iPhones, after a build (up to 20 minutes).", { taskId: "qa.screens", args: {} })}
      {item("npm run verify", "Every check a PR needs, then a build.", { taskId: VERIFY, args: {} })}
      {error ? <p style={{ ...styles.text, color: "var(--wb-status-error)" }}>{error}</p> : null}
      <button type="button" style={styles.button} onClick={onClose}>Close</button>
    </div>
  );
}
