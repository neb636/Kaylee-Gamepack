// Kaylee's lab inside DimSum: the game's lab (#/world/lab and its tabs) on this worktree's own dev server, with the
// worktree and branch, the server's state and "Open on iPad" above it. The plan is reports/kaylee-lab-build-plan.md in
// the main checkout; this is milestone M1 (hosting and the page bridge handshake).
//
// The page talks back over the page bridge (src/world/labs/bridge/): `lab.here` says where it is, and the view keeps
// that path in its state, so the next time the frame opens (a reload, a restart) it opens there.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { defineExtension, type ExtensionContext, type ServiceState, type ViewComponentProps } from "@dimsum/sdk";
import { isLabPath, type LabHere } from "../../../src/world/labs/bridge/protocol";
import { labMethods } from "./methods";
import { object, optional, string } from "./schema";

const VIEW = "lab.view";
const DEFAULT_PATH = "/#/world/lab";

interface LabState {
  /** Where the frame opens. Written by the page's `lab.here`; read once, when the frame mounts. */
  path?: string;
}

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
      component: (props) => <LabView ctx={ctx} props={props} onMount={(id) => open.add(id)} />,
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

function LabView({ ctx, props, onMount }: { ctx: ExtensionContext; props: ViewComponentProps; onMount: (viewId: string) => void }) {
  const { view, workspace, setState, setStatus } = props;
  const saved = (view.state ?? {}) as LabState;
  // Read once: feeding the live URL back into LocalPreview's `path` would change the frame's src and reload it. Only
  // while the server is down (sharing on the network restarts it) does the frame's path move to where the lab is, so
  // it comes back there instead of where it first opened.
  const [framePath, setFramePath] = useState(() => (isLabPath(saved.path) ? saved.path : DEFAULT_PATH));
  const [here, setHere] = useState<LabHere | undefined>();
  const [branch, setBranch] = useState<string>();
  const [ipad, setIpad] = useState(false);
  const dev = ctx.services?.use("dev");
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

  // The tab's status: starting and failed only; a ready lab needs no badge.
  useEffect(() => {
    if (dev?.state === "starting") setStatus({ label: "Starting lab…", tone: "working" });
    else if (dev?.state === "failed") setStatus({ label: "Lab server failed", tone: "error", detail: dev.error });
    else setStatus(undefined);
  }, [dev?.state, dev?.error]);
  useEffect(() => () => setStatus(undefined), []);

  // The page's calls. Handlers read the latest props through a ref, so the bridge object stays the same.
  const latest = useRef({ setState, setHere });
  latest.current = { setState, setHere };
  const bridge = useMemo(() => ({
    methods: labMethods({
      here: (h) => {
        latest.current.setHere(h);
        latest.current.setState({ path: h.path });
      },
    }),
    host: ["clipboard.writeText", "notify"],
    events: ["service.state"],
    context: () => ({ lab: 1 }),
  }), []);

  const path = here?.path ?? framePath;
  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <span style={styles.where} title={workspace.path}>
          <strong>{workspace.name}</strong>
          {branch && !sameName(branch, workspace.name) ? <span style={styles.muted}> · {branch}</span> : null}
        </span>
        <ServiceDot service={dev} />
        <span style={{ ...styles.muted, ...styles.label }} title={path}>{here?.label ?? ""}</span>
        <span style={{ flex: 1 }} />
        {dev?.lanAllowed ? (
          <button type="button" style={styles.button} aria-expanded={ipad} onClick={() => setIpad(!ipad)}>
            Open on iPad
          </button>
        ) : null}
      </header>
      <div style={styles.body}>
        <ctx.ui.LocalPreview
          service="dev"
          path={framePath}
          title="Kaylee's lab"
          allow={["autoplay", "fullscreen", "clipboard-write"]}
          bridge={bridge}
          style={styles.frame}
        />
        {ipad && dev ? <IpadCard ctx={ctx} dev={dev} path={path} onClose={() => setIpad(false)} /> : null}
      </div>
    </div>
  );
}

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

/** "Open on iPad": shares the dev server on the local network (DimSum asks first) and shows a QR of this exact view. */
function IpadCard({ ctx, dev, path, onClose }: { ctx: ExtensionContext; dev: ServiceState; path: string; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const share = async (on: boolean) => {
    setBusy(true);
    setError(undefined);
    try { await ctx.services?.setLan("dev", on); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };
  const link = dev.lan && dev.lanUrl ? new URL(path, dev.lanUrl).href : undefined;
  return (
    <div style={styles.card} role="dialog" aria-label="Open on iPad">
      {link ? (
        <>
          <ctx.ui.QrCode value={link} size={200} label="Scan with the iPad's camera" />
          <code style={styles.link}>{link}</code>
          <div style={styles.row}>
            <button type="button" style={styles.button} disabled={busy} onClick={() => void share(false)}>Stop sharing</button>
            <button type="button" style={styles.button} onClick={onClose}>Done</button>
          </div>
        </>
      ) : (
        <>
          <p style={styles.text}>Share this worktree's dev server on the local network, then scan the code with the iPad.</p>
          <div style={styles.row}>
            <button type="button" style={styles.button} disabled={busy || dev.state === "starting"} onClick={() => void share(true)}>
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
  body: { position: "relative", flex: 1, minHeight: 0, display: "flex" },
  frame: { flex: 1, minWidth: 0, border: 0 },
  card: {
    position: "absolute", top: "var(--wb-space-3)", right: "var(--wb-space-3)", width: 260, padding: "var(--wb-space-4)",
    display: "grid", gap: "var(--wb-space-3)", justifyItems: "center", background: "var(--wb-bg-raised)", border: "1px solid var(--wb-border)",
    borderRadius: "var(--wb-radius-lg)", boxShadow: "0 8px 24px rgba(0,0,0,.18)", fontSize: "var(--wb-font-size-sm)",
  },
  link: { fontSize: "var(--wb-font-size-xs)", wordBreak: "break-all", color: "var(--wb-text-secondary)", userSelect: "all" },
  row: { display: "flex", gap: "var(--wb-space-2)" },
  text: { margin: 0, color: "var(--wb-text-secondary)", whiteSpace: "normal" },
} satisfies Record<string, CSSProperties>;
