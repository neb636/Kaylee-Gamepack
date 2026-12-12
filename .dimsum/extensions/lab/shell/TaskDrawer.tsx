// The drawer under a lab while a task runs (a recording, a reel, a contact sheet): its output as it happens, its
// progress, and Cancel. After a run that changed files, "Ask agent to undo it": DimSum can't undo a task run (G3), so the
// agent's prompt asks it to put them back.
import { useEffect, useState } from "react";
import type { ExtensionContext, TaskRun } from "@dimsum/sdk";
import { Button, Drawer, ProgressBar } from "../../../../src/world/labs/ui";
import { isActive, runState } from "../tasks";

export function TaskDrawer({ ctx, runId, onClose, onUndo, onAttach }: {
  ctx: ExtensionContext; runId: string; onClose: () => void; onUndo: (run: TaskRun) => void; onAttach: (name: string, bytes: Uint8Array) => void;
}) {
  const run = ctx.tasks?.useRun(runId);
  const picture = useRunPicture(ctx, run);
  const active = isActive(run);
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => { if (!active) setCancelling(false); }, [active]);
  return (
    <Drawer label="Task output" title={run?.label ?? "Task"} state={runState(run)} hint={run?.error} actions={
      <>
        {active ? <ProgressBar value={run?.progress?.value} /> : null}
        {active ? (
          <Button disabled={cancelling} onClick={() => {
            setCancelling(true);
            void ctx.tasks?.cancel(runId).catch(() => setCancelling(false));
          }}>
            {cancelling ? "Cancelling…" : "Cancel"}
          </Button>
        ) : null}
        {run?.state === "succeeded" && run.changedFiles?.length ? (
          <Button title={`Fills in the agent's prompt: put back the ${run.changedFiles.length} files this run changed (you press Send)`} onClick={() => onUndo(run)}>
            Ask agent to undo it
          </Button>
        ) : null}
        {run ? <Button onClick={() => ctx.tasks?.open(runId)}>Open in tab</Button> : null}
        <Button aria-label="Close the task output" onClick={onClose}>Close</Button>
      </>
    }>
      <div style={{ flex: 1, minHeight: 0, minWidth: 0, position: "relative" }}>{run ? <ctx.ui.TaskOutput runId={runId} /> : null}</div>
      {picture ? (
        <figure style={{ flex: "0 1 45%", minWidth: 0, margin: 0, display: "flex", flexDirection: "column", borderLeft: "1px solid var(--lab-line)" }}>
          <img src={picture.url} alt={picture.file} title={picture.file} style={{ flex: 1, minHeight: 0, width: "100%", objectFit: "contain" }} />
          <figcaption style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px" }}>
            <span className="cl-drawer-state" title={picture.file}>{picture.file}</span>
            <Button title="Adds this picture to the agent's prompt" onClick={() => onAttach(picture.name, picture.bytes)}>Attach to agent</Button>
          </figcaption>
        </figure>
      ) : null}
    </Drawer>
  );
}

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
