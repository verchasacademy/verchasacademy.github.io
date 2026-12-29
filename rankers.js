/*
  Rankers Test Series pop-ups (index.html and hindi.html)

  Results:      add the test name (for example XI-02) on a new line in rankers-results.txt.
  Answer Keys:  upload answer.XI-02.pdf next to index.html. It is found automatically.
  Solutions:    upload solution.XI-02.pdf next to index.html. It is found automatically.
*/
document.addEventListener("DOMContentLoaded", function () {
  const hindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname);
  const text = hindi ? {
    results: ["Results", "आप कौन सा रिज़ल्ट देखना चाहते हैं?"],
    answer: ["Answer Keys", "आप कौन सी Answer Key देखना चाहते हैं?"],
    solution: ["Solutions", "आप कौन सा Solution देखना चाहते हैं?"],
    loading: "लोड हो रहा है…", empty: "शीघ्र उपलब्ध",
    error: "लोड नहीं हो सका। कृपया पुनः प्रयास करें।", close: "बंद करें"
  } : {
    results: ["Results", "Which result do you want to see?"],
    answer: ["Answer Keys", "Which answer key do you want to see?"],
    solution: ["Solutions", "Which solution do you want to see?"],
    loading: "Loading…", empty: "Coming soon",
    error: "Could not load. Please try again.", close: "Close"
  };

  const BATCH = 10;
  const resultLink = name =>
    "result.html?sheet=" + encodeURIComponent("Rankers " + name) + (hindi ? "&lang=hi" : "");

  // Newest test first
  const newestFirst = names =>
    names.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

  async function getResults() {
    const res = await fetch("rankers-results.txt", { cache: "no-cache" });
    if (!res.ok) throw new Error("LIST_NOT_LOADED");
    const names = (await res.text()).split(/\r?\n/).map(s => s.trim().toUpperCase())
      .filter(s => /^[A-Z]+-\d+$/.test(s));
    return newestFirst([...new Set(names)]).map(name => ({ name, href: resultLink(name) }));
  }

  // Looks for answer.XI-01.pdf, answer.XI-02.pdf ... ten at a time, until ten in a row are missing
  async function getPdfs(kind) {
    const found = [];
    for (let start = 1; ; start += BATCH) {
      const batch = await Promise.all(Array.from({ length: BATCH }, async (_, i) => {
        const name = "XI-" + String(start + i).padStart(2, "0");
        const href = kind + "." + name + ".pdf";
        const res = await fetch(href, { method: "HEAD", cache: "no-cache" });
        if (!res.ok && res.status !== 404) throw new Error("PDF_CHECK_FAILED");
        return res.ok ? { name, href, pdf: true } : null;
      }));
      const present = batch.filter(Boolean);
      found.push(...present);
      if (!present.length) return found.reverse();
    }
  }

  const dialog = document.createElement("dialog");
  dialog.className = "rankers-dialog";
  dialog.setAttribute("aria-labelledby", "rankersDialogTitle");
  dialog.innerHTML =
    '<button type="button" class="rankers-dialog-close">&times;</button>' +
    '<h2 id="rankersDialogTitle"></h2><p></p>' +
    '<div class="rankers-dialog-list" aria-live="polite"></div>';
  document.body.appendChild(dialog);

  const list = dialog.querySelector(".rankers-dialog-list");
  const closeBtn = dialog.querySelector(".rankers-dialog-close");
  closeBtn.setAttribute("aria-label", text.close);
  closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });

  function showMessage(message) {
    const span = document.createElement("span");
    span.textContent = message;
    list.replaceChildren(span);
  }

  function makeLink(item) {
    const a = document.createElement("a");
    a.href = item.href;
    a.textContent = item.name;
    if (item.pdf) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    return a;
  }

  let request = 0;
  async function openDialog(kind) {
    const current = ++request;
    dialog.querySelector("h2").textContent = text[kind][0];
    dialog.querySelector("p").textContent = text[kind][1];
    showMessage(text.loading);
    dialog.showModal();
    try {
      const items = kind === "results" ? await getResults() : await getPdfs(kind);
      if (current !== request) return;
      if (items.length) list.replaceChildren(...items.map(makeLink));
      else showMessage(text.empty);
    } catch (error) {
      if (current === request) showMessage(text.error);
    }
  }

  document.querySelectorAll("[data-rankers]").forEach(button => {
    button.addEventListener("click", () => {
      button.closest(".result-dropdown").classList.remove("open");
      button.blur();
      openDialog(button.dataset.rankers);
    });
  });

  // Keep "Results > Rankers TS" in step with the same list
  const menus = document.querySelectorAll("[data-rankers-results]");
  if (menus.length) {
    getResults().then(items => {
      if (items.length) menus.forEach(menu => menu.replaceChildren(...items.map(makeLink)));
    }).catch(() => {});
  }
});
