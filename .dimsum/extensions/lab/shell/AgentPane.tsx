// The lab's agent beside it, with a handle to size it. Not DimSum's Split: that wraps the lab, so opening or folding the
// pane would move the frame in the tree, and a moved frame reloads (the game would start over as you ask about it).
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ExtensionContext } from "@dimsum/sdk";

/** Wide enough to read a permission prompt in its terminal (about 55 columns). */
export const AGENT_WIDTH = 420;
const MIN = 300;

export function AgentPane({ ctx, agent, width, onWidth }: { ctx: ExtensionContext; agent: string; width: number; onWidth: (width: number) => void }) {
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; width: number } | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const fit = (w: number) => Math.round(Math.max(MIN, Math.min(w, (pane.current?.parentElement?.clientWidth ?? 1200) * 0.6)));
  // The pane follows the pointer by itself; the view's state hears the width once, at the end.
  const move = (e: PointerEvent) => {
    if (drag.current && pane.current) pane.current.style.flexBasis = `${fit(drag.current.width + drag.current.x - e.clientX)}px`;
  };
  const end = (e: PointerEvent) => {
    if (!drag.current) return;
    const next = fit(drag.current.width + drag.current.x - e.clientX);
    drag.current = undefined;
    setDragging(false);
    onWidth(next);
  };
  const key = (e: KeyboardEvent) => {
    const step = e.key === "ArrowLeft" ? 24 : e.key === "ArrowRight" ? -24 : 0;
    if (!step) return;
    e.preventDefault();
    onWidth(fit(width + step));
  };
  return (
    <>
      <div
        role="separator" aria-orientation="vertical" aria-label="Resize the agent" aria-valuenow={width} tabIndex={0}
        style={{ flex: "0 0 7px", margin: "0 -3px", zIndex: 2, cursor: "col-resize", touchAction: "none" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, width: pane.current?.offsetWidth ?? width };
          setDragging(true);
        }}
        onPointerMove={move} onPointerUp={end} onPointerCancel={end} onKeyDown={key}
      >
        {/* The lab's frame would take the pointer as it passes over (capture alone doesn't stop it): cover the window. */}
        {dragging ? <div style={{ position: "fixed", inset: 0, zIndex: 1000, cursor: "col-resize" }} /> : null}
      </div>
      <div ref={pane} style={{ flex: `0 1 ${width}px`, minWidth: 0, maxWidth: "60%", borderLeft: "1px solid var(--wb-border)" }}>
        <ctx.ui.EmbeddedView viewId={agent} style={{ height: "100%", minWidth: 0 }} />
      </div>
    </>
  );
}
