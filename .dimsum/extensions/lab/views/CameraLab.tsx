// The camera lab's tab: its bar says the scene being framed.
import { LabShell, placeOf } from "../shell/LabShell";
import { useLab, type LabViewProps } from "../shell/useLab";

export function CameraLab(props: LabViewProps) {
  const lab = useLab("camera", props);
  return <LabShell lab={lab} title={placeOf(lab)} runs={["reel", "screens", "verify"]} />;
}
