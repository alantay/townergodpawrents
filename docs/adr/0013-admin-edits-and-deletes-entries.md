# ADR 0013: /admin edits and deletes recent entries; deleting clears reactions

## Decision

`/admin/entries` lists the 10 most recent entries across every guest, by entry ID, newest first. Alan and Weiwen can change an entry's words or delete it. Time, label, "with" dogs, prints and clips stay as they are; those changes still go through Claude Code. Each change is one commit to `main` through the GitHub API, like posting (ADR 0009). Visitors see no "edited" mark.

Deleting removes the entry, its prints and clips, its day divider if the day is left empty, and its reactions in Redis.

Alan confirmed this on 12 December 2026.

## Why reactions are cleared

New entry IDs are the highest ID plus one (`nextId`). Delete the newest entry and the next post reuses its ID, so without clearing it would inherit the old entry's reactions. A tombstone comment left in the markdown would stop the reuse without Redis, but it stays in the file forever. Clearing the reactions keeps the files clean.

## Consequences

A visitor's own stickers are remembered in their browser by guest and ID (ADR 0005), so a visitor who reacted to a deleted entry may see their sticker on the entry that reuses its ID. The count is still right, and taking it back never goes below zero.

A photo or clip is only deleted if nothing else names its file: no other entry, no frontmatter (cut-outs), and no page or component in the site's code. When in doubt it stays.

If Redis is down when an entry is deleted, the entry is still deleted and the failure is logged; the next entry with that ID may start with stale reactions. Clear them with the private command from ADR 0005.

The list is read from GitHub when the page loads, not from the build, so it includes entries posted since the last deploy. A save is refused if the entry has changed since the list loaded.
