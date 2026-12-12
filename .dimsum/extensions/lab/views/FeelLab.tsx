// The feel lab's tab: its bar says the game being tuned.
import { LabShell, placeOf } from "../shell/LabShell";
import { useLab, type LabViewProps } from "../shell/useLab";

export function FeelLab(props: LabViewProps) {
  const lab = useLab("feel", props);
  return <LabShell lab={lab} title={placeOf(lab)} runs={["reel", "screens", "verify"]} />;
}
