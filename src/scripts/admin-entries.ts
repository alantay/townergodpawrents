// /admin/entries: change an entry's words or delete it. Text only ever goes
// in through textContent and input values, never innerHTML.
export {};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string | number> = {}, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  if (text != null) node.textContent = text;
  return node;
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
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      err.textContent = data.error ?? "Couldn't save it. Nothing changed. Try again.";
      return false;
    }
    return true;
  } catch {
    err.textContent = "No connection. Nothing changed. Try again.";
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

  cancel.addEventListener("click", () => reset(slip, panel));
  save.addEventListener("click", async () => {
    const text = area.value.trim();
    if (await send(slip, { action: "edit", text })) done(slip, "Saved. Live in a minute or two.");
  });
  polish.addEventListener("click", async () => {
    const err = slip.querySelector<HTMLElement>(".err")!;
    err.textContent = "";
    sugg.replaceChildren();
    polish.disabled = true;
    polish.textContent = "Polishing…";
    try {
      const res = await fetch("/api/admin/polish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ guest: slip.dataset.guest, text: area.value.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.polished) {
        err.textContent = data.error ?? "Couldn't suggest words this time. Your words are still here.";
        return;
      }
      const pick = el("button", { type: "button", className: "sugg", ariaLabel: `Use: ${data.polished}` }, data.polished);
      pick.addEventListener("click", () => { area.value = data.polished; sugg.replaceChildren(); area.focus(); });
      sugg.append(el("p", { className: "hint" }, "Tap to use it."), pick);
    } catch {
      err.textContent = "No connection. Your words are still here.";
    } finally {
      polish.disabled = false;
      polish.textContent = "Polish";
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
