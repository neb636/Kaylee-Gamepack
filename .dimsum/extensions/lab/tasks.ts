// The lab's tasks (.dimsum/tasks.json), run for the page: `lab.plan` runs the free `voice.plan` and reads its plan;
// `lab.run` runs a paid task (`voice.record`, `sfx.make`) once every key it needs is set. DimSum itself asks the person
// to confirm a paid run in its own dialog, every time, showing the command and the secret names; nothing here can
// answer that. The page never gets `tasks.run`: this is the only way it starts one.
import type { ExtensionContext, NotificationHandle, TaskRun } from "@dimsum/sdk";
import type { PlanResult, RunParams, RunResult, VoicePlan } from "../../../src/world/labs/bridge/protocol";

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
const planFile = (place: string) => `qa-output/lab/voice-plan-${place}.json`;
const ACTIVE = new Set(["awaiting-approval", "queued", "running"]);
export const isActive = (run: Pick<TaskRun, "state"> | undefined) => Boolean(run && ACTIVE.has(run.state));

const isPlan = (p: unknown): p is VoicePlan =>
  !!p && typeof p === "object" && typeof (p as VoicePlan).count === "number" && Array.isArray((p as VoicePlan).lines) &&
  (p as VoicePlan).lines.every((l) => l && typeof l.text === "string" && typeof l.voice === "string" && typeof l.file === "string");

/** `voice.plan` for one place (it rewrites voice-lines.json first), then its plan file. Free: no key, no confirm. */
export async function planVoice(ctx: ExtensionContext, place: string): Promise<PlanResult> {
  const { tasks, files } = ctx;
  if (!tasks || !files) return { error: "Only a workspace extension can run tasks." };
  let run: TaskRun;
  try {
    run = await tasks.run("voice.plan", { place });
  } catch (error) {
    return { error: message(error) };
  }
  const done = await tasks.wait(run.id);
  if (done.state !== "succeeded")
    return { runId: run.id, error: done.error ?? `voice.plan ${done.state}${done.exitCode !== undefined ? ` (exit ${done.exitCode})` : ""}` };
  const file = await files.read(planFile(place)).catch(() => undefined);
  if (!file || file.binary) return { runId: run.id, error: `${planFile(place)} is missing` };
  let plan: unknown;
  try {
    plan = JSON.parse(file.content);
  } catch (error) {
    return { runId: run.id, error: `${planFile(place)}: ${message(error)}` };
  }
  if (!isPlan(plan)) return { runId: run.id, error: `${planFile(place)} isn't a plan` };
  // Each run writes the id DimSum gave it: another plan of the same place can't be passed off as this one.
  if (plan.run !== run.id) return { runId: run.id, error: "Another plan of this place finished first: plan again." };
  return { plan, runId: run.id };
}

/**
 * A paid task for the page: every secret it lists must be set (DimSum would only fail the run after its confirm
 * otherwise), so a missing one opens Settings ▸ Secrets on its masked field first. Then DimSum's own confirm.
 */
export async function runPaid(ctx: ExtensionContext, params: RunParams, onRun: (run: TaskRun) => void): Promise<RunResult> {
  const { tasks, secrets } = ctx;
  if (!tasks) return { error: "Only a workspace extension can run tasks." };
  const { tasks: declared, errors } = await tasks.definitions();
  const task = declared.find((t) => t.id === params.taskId);
  if (!task) return { error: `${params.taskId} isn't declared${errors[0] ? `: ${errors[0].error}` : " in .dimsum/tasks.json"}` };
  if (secrets && task.secrets.length) {
    const missing = (await secrets.status(task.secrets)).filter((s) => !s.set).map((s) => s.name);
    for (const name of missing) if (!(await secrets.set(name))) return { refused: "secrets", missing };
  }
  try {
    const run = await tasks.run(params.taskId, params.args);
    onRun(run);
    return { runId: run.id, state: run.state };
  } catch (error) {
    return { error: message(error) };
  }
}

/** What a run is doing, in a few words. */
export function runState(run: TaskRun | undefined): string {
  if (!run) return "Gone (DimSum keeps recent runs only)";
  const pct = run.progress?.value !== undefined ? ` ${Math.round(run.progress.value * 100)}%` : "";
  switch (run.state) {
    case "awaiting-approval":
      return "Waiting for you to confirm…";
    case "queued":
      return "Queued";
    case "running":
      return `${run.progress?.label ?? "Running"}${pct}`;
    case "succeeded":
      return `Done${run.changedFiles?.length ? `: ${run.changedFiles.length} file${run.changedFiles.length === 1 ? "" : "s"} changed` : ""}`;
    case "cancelled":
      return run.error === "Not allowed to run." ? "Not run: you said no" : run.error ?? "Cancelled";
    default:
      return run.error ?? `Failed${run.exitCode !== undefined ? ` (exit ${run.exitCode})` : ""}`;
  }
}

/** A notification that follows a run to its end: its progress, then how it went. */
export function followRun(ctx: ExtensionContext, run: TaskRun): void {
  let toast: NotificationHandle | undefined = ctx.notifications.show({ title: run.label, body: runState(run), progress: "indeterminate", timeout: 0 });
  const update = (r: TaskRun) => toast?.update({ body: runState(r), progress: r.progress?.value ?? "indeterminate" });
  const progress = ctx.events.on("task.progress", ({ run: r }) => { if (r.id === run.id) update(r); });
  const started = ctx.events.on("task.started", ({ run: r }) => { if (r.id === run.id) update(r); });
  const finished = ctx.events.on("task.finished", ({ run: r }) => {
    if (r.id !== run.id) return;
    progress.dispose();
    started.dispose();
    finished.dispose();
    toast?.close();
    toast = undefined;
    ctx.notifications.show({ title: r.label, body: runState(r), tone: r.state === "succeeded" ? "success" : r.state === "cancelled" ? "warning" : "error", timeout: 6000 });
  });
}
