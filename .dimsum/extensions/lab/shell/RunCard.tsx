// The Run menu: what a lab's tab can run about what it shows. They run in DimSum, and the drawer follows them. `verify`
// builds dist/ like the others build it first, so it waits for them and they for it.
import { useState } from "react";
import type { ExtensionContext } from "@dimsum/sdk";
import { VERIFY, type LabHere, type RunResult } from "../../../../src/world/labs/bridge/protocol";
import { MenuItem, Popover } from "../../../../src/world/labs/ui";
import { distClash, type LabRun } from "../tasks";

/** A contact sheet of the character, a reel of the view, every screen's screenshots, `npm run verify`. */
export type RunId = "sheet" | "reel" | "screens" | "verify";

export function RunCard({ ctx, runs, here, path, onRun, onClose }: {
  ctx: ExtensionContext; runs: RunId[]; here: LabHere | undefined; path: string; onRun: (params: LabRun) => Promise<RunResult>; onClose: () => void;
}) {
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
  const items: Record<RunId, { title: string; detail: string; params?: LabRun; why?: string }> = {
    sheet: {
      title: cast ? `Contact sheet: ${cast.id}` : "Contact sheet",
      detail: `Every side, the face${cast?.lineup ? " and the lineup" : ""}, after a build.`,
      params: cast && { taskId: "qa.art-pass", args: { id: cast.id, ...(cast.lineup ? { lineup: cast.lineup } : {}) } },
      why: "Pick a character first.",
    },
    reel: {
      title: "Reel of this view",
      detail: "Films it for six seconds on an iPad.",
      params: reel && { taskId: "reel", args: { name: reel.name, moments: reel.moments, viewport: "ipad-landscape" } },
      why: "This link has characters a reel can't take.",
    },
    screens: { title: "Screenshots on every screen", detail: "iPads and iPhones, after a build (up to 20 minutes).", params: { taskId: "qa.screens", args: {} } },
    verify: { title: "npm run verify", detail: "Every check a PR needs, then a build.", params: { taskId: VERIFY, args: {} } },
  };
  return (
    <Popover label="Run" width={290} onClose={onClose}>
      {runs.map((id) => {
        const { title, detail, params, why } = items[id];
        const clash = params ? distClash(ctx, params.taskId) : undefined;
        return <MenuItem key={id} title={title} detail={clash ?? (params ? detail : why)} disabled={!params || Boolean(clash)} onClick={() => params && void go(params)} />;
      })}
      {error ? <p style={{ margin: "4px 10px", color: "var(--lab-bad)" }}>{error}</p> : null}
    </Popover>
  );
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
