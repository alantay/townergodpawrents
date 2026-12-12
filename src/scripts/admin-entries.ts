// /admin/entries: change an entry's words or delete it. Text only ever goes
// in through textContent and input values, never innerHTML.
export {};

const SAVE_TIMEOUT_MS = 45_000;
const POLISH_TIMEOUT_MS = 30_000;
const SLOW = "That took too long. Nothing changed. Try again.";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string | number> = {}, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  if (text != null) node.textContent = text;
  return node;
}

/** A 401 means the login ran out: say so, with a way back in. */
function loggedOut(res: Response, err: HTMLElement): boolean {
  if (res.status !== 401) return false;
  err.replaceChildren("Logged out. ", el("a", { href: "/admin?expired=1" }, "Log in again"));
  return true;
}

async function send(slip: HTMLElement, body: Record<string, unknown>): Promise<boolean> {
  const err = slip.querySelector<HTMLElement>(".err")!;
  err.className = "err";
  err.textContent = "";
  slip.setAttribute("aria-busy", "true");
  slip.querySelectorAll("button, textarea").forEach((b) => ((b as HTMLButtonElement).disabled = true));
  try {
    const res = await fetch("/api/admin/entries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ guest: slip.dataset.guest, id: slip.dataset.id, version: slip.dataset.version, ...body }),
      signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    });
    if (loggedOut(res, err)) return false;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      err.textContent = data.error ?? "Couldn't save it. Nothing changed. Try again.";
      return false;
    }
    return true;
  } catch (error) {
    err.textContent = error instanceof DOMException && error.name === "TimeoutError" ? SLOW : "No connection. Nothing changed. Try again.";
    return false;
  } finally {
    slip.removeAttribute("aria-busy");
    slip.querySelectorAll("button, textarea").forEach((b) => ((b as HTMLButtonElement).disabled = false));
  }
}

function done(slip: HTMLElement, message: string) {
  slip.replaceChildren(el("p", { className: "err ok", role: "status" }, message));
  slip.classList.add("gone");
}

function reset(slip: HTMLElement, panel: HTMLElement) {
  panel.remove();
  slip.querySelector<HTMLElement>(".err")!.textContent = "";
  slip.querySelector<HTMLElement>(".words")!.hidden = false;
  slip.querySelector<HTMLElement>(".acts")!.hidden = false;
}

function openEditor(slip: HTMLElement) {
  const words = slip.querySelector<HTMLElement>(".words")!;
  const acts = slip.querySelector<HTMLElement>(".acts")!;
  const panel = el("div", { className: "pen" });
  const area = el("textarea", { value: words.textContent ?? "", ariaLabel: `Words for ${slip.dataset.name}'s entry` });
  const sugg = el("div");
  const row = el("div", { className: "row" });
  const save = el("button", { type: "button", className: "btn save" }, "Save");
  const polish = el("button", { type: "button", className: "btn ghost" }, "Polish");
  const cancel = el("button", { type: "button", className: "btn ghost" }, "Cancel");
  row.append(save, polish, cancel);
  panel.append(area, sugg, row);
  words.hidden = true;
  acts.hidden = true;
  acts.before(panel);
  area.focus();

  // Bumped by Cancel and Save, so a polish reply that lands after either is dropped.
  let round = 0;
  cancel.addEventListener("click", () => { round++; reset(slip, panel); });
  save.addEventListener("click", async () => {
    round++;
    const text = area.value.trim();
    if (await send(slip, { action: "edit", text })) done(slip, "Saved. Live in a minute or two.");
  });
  polish.addEventListener("click", async () => {
    const err = slip.querySelector<HTMLElement>(".err")!;
    err.textContent = "";
    sugg.replaceChildren();
    const mine = ++round;
    const yours = area.value.trim();
    // Hold the words still while polishing; Cancel stays free.
    for (const b of [polish, save]) b.disabled = true;
    area.readOnly = true;
    polish.textContent = "Polishing…";
    try {
      const res = await fetch("/api/admin/polish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ guest: slip.dataset.guest, with: (slip.dataset.with ?? "").split(",").filter(Boolean), text: yours }),
        signal: AbortSignal.timeout(POLISH_TIMEOUT_MS),
      });
      if (mine !== round) return;
      if (loggedOut(res, err)) return;
      const data = await res.json().catch(() => ({}));
      if (mine !== round) return;
      if (!res.ok || !data.polished) {
        err.textContent = data.error ?? "Couldn't suggest words this time. Your words are still here.";
        return;
      }
      // Same cards as the posting page. Tapping one fills the box; it stays
      // editable and nothing saves until Save.
      const labelled = (kind: string, technique: unknown) => (typeof technique === "string" && technique ? `${kind} · ${technique}` : kind);
      const options: [string, string][] = [
        ["Yours", yours],
        ["Polished", data.polished],
        ...(data.twist ? [["Twist", data.twist] as [string, string]] : []),
        ...(data.rewritten ? [[labelled("Rewritten", data.rewrittenTechnique), data.rewritten] as [string, string]] : []),
        ...(data.wordplay ? [[labelled("Wordplay", data.wordplayTechnique), data.wordplay] as [string, string]] : []),
      ];
      const box = el("div", { className: "options" });
      for (const [kind, text] of options) {
        const card = el("button", { type: "button", className: "opt" });
        card.setAttribute("aria-pressed", String(kind === "Yours"));
        card.append(el("span", { className: "k" }, kind), el("span", { className: "t" }, text));
        card.addEventListener("click", () => {
          area.value = text;
          for (const other of box.children) other.setAttribute("aria-pressed", String(other === card));
        });
        box.append(card);
      }
      sugg.append(el("p", { className: "lbl" }, "Pick one (you can still edit after)"), box);
      if (data.note) sugg.append(el("p", { className: "hint" }, data.note));
    } catch (error) {
      if (mine !== round) return;
      err.textContent = error instanceof DOMException && error.name === "TimeoutError"
        ? "That took too long. Your words are still here."
        : "No connection. Your words are still here.";
    } finally {
      if (mine === round) {
        for (const b of [polish, save]) b.disabled = false;
        area.readOnly = false;
        polish.textContent = "Polish";
      }
    }
  });
}

function confirmDelete(slip: HTMLElement) {
  const acts = slip.querySelector<HTMLElement>(".acts")!;
  const panel = el("div", { className: "pen" });
  const row = el("div", { className: "row" });
  const yes = el("button", { type: "button", className: "btn yes" }, "Yes, delete");
  const no = el("button", { type: "button", className: "btn ghost" }, "Keep it");
  row.append(yes, no);
  panel.append(el("p", { className: "ask" }, `Delete ${slip.dataset.name}'s ${slip.dataset.when} entry? It can't be undone here.`), row);
  acts.hidden = true;
  acts.before(panel);
  no.focus();

  no.addEventListener("click", () => reset(slip, panel));
  yes.addEventListener("click", async () => {
    if (await send(slip, { action: "delete" })) done(slip, "Deleted.");
  });
}

for (const slip of document.querySelectorAll<HTMLElement>(".entry")) {
  slip.querySelector(".change")!.addEventListener("click", () => openEditor(slip));
  slip.querySelector(".del")!.addEventListener("click", () => confirmDelete(slip));
}
