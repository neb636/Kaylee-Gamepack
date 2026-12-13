// "Open on iPad" (M6): the links the card shows a QR of. Pure, so scripts/bake.test.mjs can check them.
//
// Two ways onto the iPad: this Mac's dev server shared on the local network (live: what the worktree has now, saved or
// not), or the PR's preview on GitHub Pages (what was last pushed, once CI has built it; no Mac needed). Both open the
// lab exactly where it is: the lab's path (`lab.here`, with every bit of its state in the hash) on the other origin.

/** What DimSum knows about the checkout's pull request (`Workspace.review`). */
export interface Review {
  provider: string;
  number: number;
  state: "open" | "draft" | "merged" | "closed";
  url: string;
}

/** The lab's path (`/#/world/feel?feel=1&…`, from the dev server at `/`) on another server: its query and hash kept. */
function onBase(base: string, path: string): string | undefined {
  try {
    const at = new URL(path, "http://lab.invalid");
    return new URL(`${at.search}${at.hash}`, base).href;
  } catch {
    return undefined;
  }
}

/** The dev server shared on the network (`service.lanUrl`, `http://192.168.1.20:5173/`) at the lab's path. */
export function lanLink(lanUrl: string | undefined, path: string): string | undefined {
  return lanUrl ? onBase(lanUrl, path) : undefined;
}

/**
 * The PR preview at the lab's path: `.github/workflows/preview.yml` builds every open PR (drafts too) into
 * `https://<owner>.github.io/<repo>/pr-preview/pr-<n>/` and takes it down when the PR closes or merges. None for a
 * closed or merged PR, another code host, or a review URL that isn't a GitHub pull request's.
 */
export function previewLink(review: Review | undefined, path: string): string | undefined {
  if (!review || review.provider !== "github" || (review.state !== "open" && review.state !== "draft")) return undefined;
  const m = /^https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)\/pull\/(\d+)\/?$/.exec(review.url);
  if (!m || Number(m[3]) !== review.number) return undefined;
  // Pages' host is the owner in lower case; the path keeps the repository's own name (BASE_PATH in preview.yml).
  return onBase(`https://${m[1].toLowerCase()}.github.io/${m[2]}/pr-preview/pr-${review.number}/`, path);
}

/** What the preview doesn't have yet, from the checkout's source control: unpushed commits, uncommitted changes. */
export function notInPreview(status: { ahead: number; changes: unknown[]; upstream?: string } | null | undefined): string | undefined {
  if (!status) return undefined;
  const parts: string[] = [];
  if (!status.upstream) parts.push("this branch isn't pushed");
  else if (status.ahead > 0) parts.push(status.ahead === 1 ? "1 commit isn't pushed" : `${status.ahead} commits aren't pushed`);
  if (status.changes.length > 0) parts.push("changes aren't committed");
  return parts.length ? `Not in it yet: ${parts.join(", and ")}.` : undefined;
}
