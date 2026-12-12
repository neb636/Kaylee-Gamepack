// What every lab's tab looks like: one bar (where the lab is, and its buttons), the lab itself in the dev server's page,
// a drawer under it, and the tab's agent beside it when opened. The pieces are the labs' kit (src/world/labs/ui/) in
// DimSum's own colors. A lab's own component (views/) says what its bar holds and what it can run.
import { useState, type CSSProperties, type ReactNode } from "react";
import type { ServiceState } from "@dimsum/sdk";
import { Button, StatusDot, Toolbar } from "../../../../src/world/labs/ui";
import css from "../../../../src/world/labs/ui/ui.css" with { type: "text" };
import { ChangesDrawer } from "../changes";
import { previewLink } from "../ipad";
import { runState } from "../tasks";
import { AgentPane } from "./AgentPane";
import { IpadCard } from "./IpadCard";
import { RunCard, type RunId } from "./RunCard";
import { TaskDrawer } from "./TaskDrawer";
import type { Lab } from "./useLab";

const fill: CSSProperties = { flex: "1 1 0", minWidth: 0, minHeight: 0, display: "flex" };

/** `title`: what the bar says the lab shows. `runs`: what its Run menu offers. `children`: the lab's own buttons. */
export function LabShell({ lab, title, runs, children }: { lab: Lab; title: ReactNode; runs: RunId[]; children?: ReactNode }) {
  const { ctx, dev, workspace, saved, setState, path, drawer } = lab;
  const [open, setOpen] = useState<"run" | "ipad">();
  const toggle = (card: "run" | "ipad") => setOpen(open === card ? undefined : card);
  // The PR's preview of this view, while the branch has an open pull request (M6).
  const canIpad = Boolean(dev?.lanAllowed || previewLink(workspace.review, path));
  return (
    <div style={{ display: "flex", height: "100%", minHeight: 0, background: "var(--wb-bg-panel)" }}>
      <style>{css}</style>
      <div className="lab-ui in-dimsum" style={{ ...fill, flexDirection: "column" }}>
        <Toolbar label={`${lab.info.label} lab`} title={lab.away ? "Outside the lab" : title} hint={path} status={<Server dev={dev} />}>
          {lab.away ? <Button primary onClick={lab.back}>Back to the lab</Button> : null}
          {children}
          {saved.lastTurn && drawer !== "changes" ? (
            <Button title={`What the agent changed in turn ${saved.lastTurn.index}`} onClick={() => setState({ drawer: "changes" })}>Changes</Button>
          ) : null}
          {saved.runId && drawer !== "task" ? (
            <Button title={runState(lab.run)} onClick={() => setState({ drawer: "task" })}>
              {lab.running ? `${lab.run?.label ?? "Task"}${lab.percent !== undefined ? ` ${lab.percent}%` : "…"}` : "Last run"}
            </Button>
          ) : null}
          <Button aria-expanded={open === "run"} title="Film it, take its screenshots, or check the branch" onClick={() => toggle("run")}>Run…</Button>
          {canIpad ? (
            <Button aria-expanded={open === "ipad"} title="A QR code of this exact view for the iPad: from this Mac, or the PR's preview" onClick={() => toggle("ipad")}>Open on iPad</Button>
          ) : null}
          <Button aria-pressed={Boolean(saved.agentOpen)} title={saved.agentOpen ? "Fold this lab's agent away" : "Open this lab's agent beside it"} onClick={lab.toggleAgent}>Agent</Button>
        </Toolbar>
        {/* The frame keeps its place in the tree whatever opens around it: moved, it would reload. */}
        <div style={{ ...fill, position: "relative" }}>
          <ctx.ui.LocalPreview
            key={lab.frameKey}
            service="dev"
            path={lab.framePath}
            title={`${lab.info.label} lab`}
            allow={["autoplay", "fullscreen", "clipboard-write"]}
            bridge={lab.bridge}
            onFrame={(frame) => { lab.entry.frame = frame; }}
            onConnect={(connection) => { lab.entry.connection = connection; }}
            style={{ flex: 1, minWidth: 0, border: 0 }}
          />
          {open === "ipad" && canIpad ? <IpadCard ctx={ctx} dev={dev} review={workspace.review} path={path} onClose={() => setOpen(undefined)} /> : null}
          {open === "run" ? <RunCard ctx={ctx} runs={runs} here={lab.here} path={path} onRun={lab.startRun} onClose={() => setOpen(undefined)} /> : null}
        </div>
        {drawer === "changes" && saved.lastTurn ? (
          <ChangesDrawer ctx={ctx} agent={lab.agent} last={saved.lastTurn} busy={lab.agentBusy} onClose={() => setState({ drawer: false })} />
        ) : drawer && saved.runId ? (
          <TaskDrawer ctx={ctx} runId={saved.runId} onClose={() => setState({ drawer: false })} onUndo={lab.undoRun} onAttach={lab.attach} />
        ) : null}
      </div>
      {saved.agentOpen && lab.agent ? <AgentPane ctx={ctx} agent={lab.agent} width={lab.agentWidth} onWidth={(agentWidth) => setState({ agentWidth })} /> : null}
    </div>
  );
}

/** The dev server, only while there's something to say about it. */
function Server({ dev }: { dev: ServiceState | undefined }) {
  if (dev?.state === "ready") return null;
  const state = dev?.state ?? "stopped";
  return <StatusDot tone={state === "failed" ? "bad" : state === "starting" ? "warn" : "idle"} title={dev?.error}>{state === "failed" ? "Server failed" : state === "starting" ? "Starting…" : "Server stopped"}</StatusDot>;
}

/** Where the lab is, without the lab's own name (the tab says that): "Feel · poles/slide" → "poles / slide". */
export const placeOf = (lab: Lab) => lab.here?.label.replace(/^[^·]+· /, "").split("/").join(" / ") ?? "";
