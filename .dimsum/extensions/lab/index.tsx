// Kaylee's labs inside DimSum. Characters, Camera, Feel and Dialogue are each a tab of their own (views/), all built the
// same way (shell/): one bar, the lab, a drawer, and the tab's own agent. The lab itself runs in this worktree's dev
// server's page (only there can it load the game, the models and the voices), shown alone with `?lab=solo`. The bars,
// menus and drawers around it are the web labs' own kit (src/world/labs/ui/) in DimSum's colors.
//
// The page talks back over the page bridge (src/world/labs/bridge/): `lab.here` says where it is, and the tab keeps that
// path, so it opens there next time. "Ask agent" fills in the prompt of the tab's agent, a `lab` chip on that prompt says
// where the lab is, and the person presses Send. Saves go straight into the source (methods.ts), or wait for the agent's
// turn to end (hub.ts). Runs (tasks.ts) show in the drawer with Cancel; a paid one asks in DimSum's own dialog first.
// Open on iPad shows a QR of this exact view (ipad.ts). Agents see a lab with `dimsum command call lab.capture`,
// `lab.consoleErrors`, `lab.show`, `lab.open` and `lab.here` (hub.ts).
import { useEffect, useState, type ComponentType } from "react";
import { defineExtension } from "@dimsum/sdk";
import type { LabTabId } from "../../../src/world/labs/bridge/protocol";
import { Icon } from "../../../src/world/labs/ui";
import { LabHub } from "./hub";
import { LABS, OLD_VIEW, labInfo, labOf } from "./labs";
import type { LabViewProps } from "./shell/useLab";
import { CameraLab } from "./views/CameraLab";
import { CharactersLab } from "./views/CharactersLab";
import { DialogueLab } from "./views/DialogueLab";
import { FeelLab } from "./views/FeelLab";

const VIEWS: Record<LabTabId, ComponentType<LabViewProps>> = { characters: CharactersLab, camera: CameraLab, feel: FeelLab, dialogue: DialogueLab };

export default defineExtension({
  name: "Kaylee's labs",
  description: "The game's labs (characters, camera, feel, dialogue), a tab each, on this worktree's own dev server.",
  activate(ctx) {
    // Each lab's tab, also while it's off screen: its queued saves, its status, and the agents' commands (M4).
    const hub = new LabHub(ctx);
    hub.listen();
    ctx.subscriptions.push({ dispose: () => hub.dropQueued() });
    hub.registerCommands();

    for (const { id, view, label, description, icon } of LABS) {
      const Lab = VIEWS[id];
      ctx.views.register({
        id: view, label, description, defaultTitle: label, creatable: true, listInSidebar: true,
        // Asked for every open tab, so `lab.open` finds one that hasn't been shown since a restart.
        idleStatus: (open) => { hub.saw(open.id, id); return undefined; },
        icon: ({ size = 16 }) => <Icon name={icon} size={size} />,
        component: (props) => <Lab ctx={ctx} hub={hub} {...props} />,
      });
    }
    // A Lab tab from before each lab had its own: it becomes the lab it was left on.
    ctx.views.register({
      id: OLD_VIEW, label: "Lab", description: "The labs in one tab, from before.", creatable: false, listInSidebar: true,
      icon: ({ size = 16 }) => <Icon name="knobs" size={size} />,
      component: (props) => <OldLab ctx={ctx} hub={hub} {...props} />,
    });
  },
});

function OldLab(props: LabViewProps) {
  const [id] = useState(() => labOf((props.view.state as { path?: string } | undefined)?.path) ?? "characters");
  const { label } = labInfo(id);
  useEffect(() => { if (props.view.title === "Lab") props.setTitle(label); }, []);
  const Lab = VIEWS[id];
  return <Lab {...props} />;
}
