import { useEffect, useState, type CSSProperties } from "react";
import type { ExtensionContext, ServiceState } from "@dimsum/sdk";
import { Button, Popover, Segmented } from "../../../../src/world/labs/ui";
import { lanLink, notInPreview, previewLink, type Review } from "../ipad";

const text: CSSProperties = { margin: 0, color: "var(--lab-muted)", whiteSpace: "normal" };
const link: CSSProperties = { fontSize: "var(--wb-font-size-xs)", wordBreak: "break-all", color: "var(--lab-muted)", userSelect: "all" };
const row: CSSProperties = { display: "flex", gap: 8 };

/**
 * "Open on iPad" (M1, M6): a QR of this exact view (the lab's live path, every bit of its state included) two ways. On
 * this Mac: the dev server shared on the local network (DimSum asks first), live. The PR's preview: what was last
 * pushed, on GitHub Pages, offered while the branch has an open pull request (DimSum's `workspace.review`).
 */
export function IpadCard({ ctx, dev, review, path, onClose }: { ctx: ExtensionContext; dev: ServiceState | undefined; review: Review | undefined; path: string; onClose: () => void }) {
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
    <Popover label="Open on iPad" width={280} className="center" onClose={onClose}>
      {preview && lanOk ? (
        <Segmented value={shown} onChange={setVia} options={[{ id: "lan", label: "This Mac" }, { id: "preview", label: `PR #${review!.number}` }]} />
      ) : null}
      {shown === "preview" && preview ? (
        <>
          <ctx.ui.QrCode value={preview} size={200} label="Scan with the iPad's camera" />
          <code style={link}>{preview}</code>
          <p style={text}>The PR's preview: what was last pushed, a few minutes after each push. No Mac needed.</p>
          {missing ? <p style={{ ...text, color: "var(--lab-warn)" }}>{missing}</p> : null}
          <div style={row}>
            <Button onClick={onClose}>Done</Button>
          </div>
        </>
      ) : lan ? (
        <>
          <ctx.ui.QrCode value={lan} size={200} label="Scan with the iPad's camera" />
          <code style={link}>{lan}</code>
          <div style={row}>
            <Button disabled={busy} onClick={() => void share(false)}>Stop sharing</Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </>
      ) : (
        <>
          <p style={text}>Share this worktree's dev server on the local network, then scan the code with the iPad.</p>
          <div style={row}>
            <Button disabled={busy || !dev || dev.state === "starting"} onClick={() => void share(true)}>
              {busy ? "Sharing…" : "Share on the network"}
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </div>
        </>
      )}
      {error ? <p style={{ ...text, color: "var(--lab-bad)" }}>{error}</p> : null}
    </Popover>
  );
}
