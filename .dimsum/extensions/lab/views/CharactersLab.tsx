// The characters lab's tab: its bar says who is on the turntable; the contact sheet is this lab's alone.
import { LabShell, placeOf } from "../shell/LabShell";
import { useLab, type LabViewProps } from "../shell/useLab";

export function CharactersLab(props: LabViewProps) {
  const lab = useLab("characters", props);
  return <LabShell lab={lab} title={placeOf(lab)} runs={["sheet", "reel", "screens", "verify"]} />;
}
