// The dialogue lab's tab: its bar says the scene, character or voice being read.
import { LabShell, placeOf } from "../shell/LabShell";
import { useLab, type LabViewProps } from "../shell/useLab";

export function DialogueLab(props: LabViewProps) {
  const lab = useLab("dialogue", props);
  return <LabShell lab={lab} title={placeOf(lab)} runs={["reel", "screens", "verify"]} />;
}
