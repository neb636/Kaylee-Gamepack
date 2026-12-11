// The drawer's "Changes" side (M4): what the lab agent's last turn changed, each text file's diff, and Undo turn.
// DimSum keeps a turn's record (its checkpoints, so its diff and its Undo) only while the agent session runs (G1 isn't
// built): once the record is gone the drawer still lists the files, says so, and offers no Undo.
import { useEffect, useState, type CSSProperties } from "react";
import type { ExtensionContext } from "@dimsum/sdk";
import { isBinaryPath, lineDiff, type LineDiff } from "./diff";
import type { LastTurn } from "./hub";

type Shown = { path: string; diff: LineDiff } | { path: string; note: string } | { path: string; loading: true };
const KIND = { added: "A", modified: "M", deleted: "D" } as const;
const KIND_LABEL = { added: "added", modified: "changed", deleted: "deleted" } as const;

export function ChangesDrawer({ ctx, agent, last, busy, onClose, styles }: {
  ctx: ExtensionContext;
  agent: string | undefined;
  last: LastTurn;
  busy: boolean;
  onClose: () => void;
  styles: Record<string, CSSProperties>;
}) {
  const turns = ctx.agents.useTurns(agent);
  const turn = turns.find((t) => t.id === last.id);
  const textFiles = last.files.filter((f) => !isBinaryPath(f.path));
  const [open, setOpen] = useState<string | undefined>(textFiles[0]?.path);
  const [shown, setShown] = useState<Shown>();
  const [undo, setUndo] = useState<"idle" | "asking" | "no" | "failed">("idle");
  useEffect(() => {
    setOpen(last.files.find((f) => !isBinaryPath(f.path))?.path);
    setUndo("idle");
  }, [last.id]);

  useEffect(() => {
    if (!open) return setShown(undefined);
    if (isBinaryPath(open)) return setShown({ path: open, note: "A binary file: no text diff. Look at it in the lab." });
    if (!turn) return setShown({ path: open, note: "The diff went with the agent session." });
    let live = true;
    setShown({ path: open, loading: true });
    ctx.agents.diff(turn.id, open).then(
      ({ before, after }) => {
        if (!live) return;
        if (before === null && after === null) setShown({ path: open, note: "No text diff (a binary file, or over 2 MB)." });
        else setShown({ path: open, diff: lineDiff(before ?? "", after ?? "") });
      },
      (error: unknown) => live && setShown({ path: open, note: error instanceof Error ? error.message : String(error) }),
    );
    return () => { live = false; };
  }, [open, turn?.id, turn?.reverted]);

  const reverted = Boolean(turn?.reverted);
  const state = !turn
    ? "Undo is gone: DimSum keeps a turn only while its agent session runs. Git still has the change: ask the agent."
    : reverted ? "Undone: the files are back as they were before the turn."
    : busy ? "Undo when the agent is done."
    : undo === "no" ? "Not undone." : undo === "failed" ? "Undo failed." : "";

  return (
    <section style={styles.drawer} aria-label="Changes in the agent's last turn">
      <div style={styles.drawerHead}>
        <strong style={styles.runLabel}>Turn {last.index}: {last.files.length} file{last.files.length === 1 ? "" : "s"} changed</strong>
        <span style={{ ...styles.muted, ...styles.runState }} role="status" title={state}>{state}</span>
        {turn && !reverted ? (
          <button type="button" style={styles.button} disabled={busy || undo === "asking"} title="Put the files back as they were before this turn (DimSum asks first)"
            onClick={() => {
              setUndo("asking");
              ctx.agents.revert(turn.id).then((ok) => setUndo(ok ? "idle" : "no"), () => setUndo("failed"));
            }}>
            {undo === "asking" ? "Undoing…" : "Undo turn"}
          </button>
        ) : null}
        <button type="button" style={styles.button} aria-label="Close the changes" onClick={onClose}>Close</button>
      </div>
      <div style={changes.body}>
        <ul style={changes.files} aria-label="Files changed">
          {last.files.map((f) => (
            <li key={f.path}>
              <button type="button" style={{ ...changes.file, ...(open === f.path ? changes.fileOn : {}) }} aria-pressed={open === f.path}
                title={`${f.path} (${KIND_LABEL[f.kind]}${isBinaryPath(f.path) ? ", binary" : ""})`} onClick={() => setOpen(f.path)}>
                <span style={changes.kind}>{KIND[f.kind]}</span>
                <span style={changes.name}>{f.path.split("/").pop()}</span>
                <span style={changes.dir}>{f.path.split("/").slice(0, -1).join("/")}</span>
              </button>
            </li>
          ))}
        </ul>
        <div style={changes.diff} aria-label={shown ? `Diff of ${shown.path}` : "Diff"}>
          {!shown ? <p style={changes.note}>Pick a file.</p>
            : "loading" in shown ? <p style={changes.note}>Loading…</p>
            : "note" in shown ? <p style={changes.note}>{shown.note}</p>
            : <DiffView diff={shown.diff} />}
        </div>
      </div>
    </section>
  );
}

function DiffView({ diff }: { diff: LineDiff }) {
  if (!diff.hunks.length) return <p style={changes.note}>No change in the text.</p>;
  return (
    <div>
      <p style={changes.note}>+{diff.added} −{diff.removed}</p>
      {diff.hunks.map((hunk, h) => (
        <pre key={h} style={changes.hunk}>
          {hunk.map((line, i) => (
            <div key={i} style={line.kind === "+" ? changes.add : line.kind === "-" ? changes.del : undefined}>
              <span style={changes.num}>{line.kind === "+" ? "" : line.a}</span>
              <span style={changes.num}>{line.kind === "-" ? "" : line.b}</span>
              {line.kind} {line.text}
            </div>
          ))}
        </pre>
      ))}
    </div>
  );
}

const changes = {
  body: { flex: 1, minHeight: 0, display: "flex", gap: 0 },
  files: { listStyle: "none", margin: 0, padding: "var(--wb-space-1)", flex: "0 0 min(220px, 34%)", overflow: "auto", borderRight: "1px solid var(--wb-border)" },
  file: {
    display: "flex", alignItems: "baseline", gap: "var(--wb-space-2)", width: "100%", padding: "2px var(--wb-space-2)", border: 0, borderRadius: "var(--wb-radius-sm)",
    background: "transparent", color: "var(--wb-text-primary)", font: "inherit", fontSize: "var(--wb-font-size-sm)", textAlign: "left", cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden",
  },
  fileOn: { background: "var(--wb-bg-raised)" },
  kind: { fontFamily: "var(--wb-font-mono, monospace)", color: "var(--wb-text-secondary)" },
  name: { flex: "0 0 auto" },
  dir: { color: "var(--wb-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", fontSize: "var(--wb-font-size-xs)" },
  diff: { flex: 1, minWidth: 0, overflow: "auto", padding: "var(--wb-space-2) var(--wb-space-3)" },
  note: { margin: "0 0 var(--wb-space-2)", color: "var(--wb-text-secondary)", fontSize: "var(--wb-font-size-sm)", whiteSpace: "normal" },
  hunk: { margin: "0 0 var(--wb-space-3)", fontFamily: "var(--wb-font-mono, monospace)", fontSize: "var(--wb-font-size-xs)", lineHeight: 1.5, whiteSpace: "pre" },
  num: { display: "inline-block", width: "4ch", textAlign: "right", marginRight: "1ch", color: "var(--wb-text-secondary)", opacity: 0.7 },
  add: { background: "color-mix(in srgb, var(--wb-status-success, #3fb950) 16%, transparent)" },
  del: { background: "color-mix(in srgb, var(--wb-status-error, #f85149) 16%, transparent)" },
} satisfies Record<string, CSSProperties>;
