// A line diff for the Changes drawer: the lines a turn removed and added, with a little of what's around them. Pure, so
// scripts/bake.test.mjs can check it. Common lines at both ends are skipped first (an agent's edit is usually a few
// lines in a long file); the middle is a longest-common-subsequence, or all-removed-then-all-added when it's huge.

export interface DiffLine {
  kind: " " | "-" | "+";
  text: string;
  /** Line numbers, from 1: in the old file (kept and removed lines) and the new one (kept and added). */
  a?: number;
  b?: number;
}
export interface LineDiff {
  /** Runs of changed lines with `context` kept lines on each side; a gap between two hunks was skipped. */
  hunks: DiffLine[][];
  added: number;
  removed: number;
}

/** Above this many cells (old × new lines in the middle), the middle is shown as all removed then all added. */
const MAX_CELLS = 2_000_000;

export function lineDiff(before: string, after: string, context = 3): LineDiff {
  const a = linesOf(before);
  const b = linesOf(after);
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const am = a.slice(pre, a.length - suf);
  const bm = b.slice(pre, b.length - suf);

  const ops: DiffLine[] = a.slice(0, pre).map((text, i) => ({ kind: " ", text, a: i + 1, b: i + 1 }));
  for (const op of middle(am, bm)) {
    if (op.kind === " ") ops.push({ ...op, a: pre + op.a! + 1, b: pre + op.b! + 1 });
    else if (op.kind === "-") ops.push({ kind: "-", text: op.text, a: pre + op.a! + 1 });
    else ops.push({ kind: "+", text: op.text, b: pre + op.b! + 1 });
  }
  const tailA = a.length - suf;
  const tailB = b.length - suf;
  for (let i = 0; i < suf; i++) ops.push({ kind: " ", text: a[tailA + i], a: tailA + i + 1, b: tailB + i + 1 });

  const changed = ops.flatMap((op, i) => (op.kind === " " ? [] : [i]));
  const hunks: DiffLine[][] = [];
  let start = -1;
  let end = -1;
  for (const i of changed) {
    if (start >= 0 && i - context <= end + 1) end = Math.min(ops.length - 1, i + context);
    else {
      if (start >= 0) hunks.push(ops.slice(start, end + 1));
      start = Math.max(0, i - context);
      end = Math.min(ops.length - 1, i + context);
    }
  }
  if (start >= 0) hunks.push(ops.slice(start, end + 1));
  return { hunks, added: ops.filter((o) => o.kind === "+").length, removed: ops.filter((o) => o.kind === "-").length };
}

/** A file's lines: none for an empty (or missing) file, and no phantom empty line after the last newline. */
const linesOf = (text: string) => (text === "" ? [] : (text.endsWith("\n") ? text.slice(0, -1) : text).split("\n"));

/** The middle: indexes into `am` (a) and `bm` (b), from 0. */
function middle(am: string[], bm: string[]): DiffLine[] {
  const n = am.length;
  const m = bm.length;
  if (!n || !m || n * m > MAX_CELLS) {
    return [...am.map((text, i) => ({ kind: "-" as const, text, a: i })), ...bm.map((text, j) => ({ kind: "+" as const, text, b: j }))];
  }
  // lcs[i][j]: the longest common run of am[i..] and bm[j..].
  const w = m + 1;
  const lcs = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i * w + j] = am[i] === bm[j] ? lcs[(i + 1) * w + j + 1] + 1 : Math.max(lcs[(i + 1) * w + j], lcs[i * w + j + 1]);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (am[i] === bm[j]) out.push({ kind: " ", text: am[i], a: i++, b: j++ });
    else if (lcs[(i + 1) * w + j] >= lcs[i * w + j + 1]) out.push({ kind: "-", text: am[i], a: i++ });
    else out.push({ kind: "+", text: bm[j], b: j++ });
  }
  while (i < n) out.push({ kind: "-", text: am[i], a: i++ });
  while (j < m) out.push({ kind: "+", text: bm[j], b: j++ });
  return out;
}

/** Files the drawer doesn't try to diff: DimSum's diff is text under 2 MB only. */
export const isBinaryPath = (path: string) => /\.(png|jpe?g|webp|gif|avif|mp3|wav|ogg|m4a|glb|gltf|bin|ktx2|hdr|exr|mp4|webm|zip|pdf|woff2?)$/i.test(path);
