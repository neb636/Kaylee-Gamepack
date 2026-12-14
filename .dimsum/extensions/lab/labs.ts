// The labs, each a tab of its own in DimSum: its view type, what the + menu says, and which lab a link belongs to.
import { LAB_TABS, tabOf, type LabTabId } from "../../../src/world/labs/bridge/protocol";
import type { IconName } from "../../../src/world/labs/ui";

export interface LabInfo {
  id: LabTabId;
  /** Its DimSum view type. */
  view: string;
  label: string;
  description: string;
  icon: IconName;
}

export const LABS: LabInfo[] = [
  { id: "characters", view: "lab.characters", label: "Characters", description: "Every 3D character on a turntable: pose, dress, light and film them.", icon: "characters" },
  { id: "camera", view: "lab.camera", label: "Camera", description: "Find the best camera for a scene of the running game.", icon: "shot" },
  { id: "feel", view: "lab.feel", label: "Feel", description: "Tune how a game feels while you play it.", icon: "knobs" },
  { id: "dialogue", view: "lab.dialogue", label: "Dialogue", description: "Read a game's script, hear it, change and record lines.", icon: "dialogue" },
];
export const labInfo = (id: LabTabId) => LABS.find((l) => l.id === id)!;

/** The one Lab tab there was before each lab had its own. An open one still works (index.tsx). */
export const OLD_VIEW = "lab.view";

/** The lab a path opens: one of its links, or its start (`/#/world/lab/feel`). */
export function labOf(path: string | undefined): LabTabId | undefined {
  const at = path?.indexOf("#") ?? -1;
  if (!path || at < 0) return undefined;
  const hash = path.slice(at);
  const start = /^#\/world\/lab\/([a-z]+)$/.exec(hash)?.[1];
  return LAB_TABS.find((t) => t === start) ?? tabOf(hash);
}
