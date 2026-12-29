/* Phone menu, Results pop-up and "Read More" for index.html and hindi.html. The styles are in mobile.css. */
document.addEventListener("DOMContentLoaded", function () {
  const phone = window.matchMedia("(max-width: 768px)");
  const hindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname);
  const body = document.body;
  const nav = document.querySelector("nav");
  const menuBtn = document.querySelector(".m-menu-btn");
  const results = document.querySelector(".mobile-nav-result");

  function setMenu(open) {
    body.classList.toggle("m-menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  menuBtn.addEventListener("click", () => setMenu(!body.classList.contains("m-menu-open")));

  // Close after choosing a link, on a tap outside the menu, and on Escape
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", e => {
    if (body.classList.contains("m-menu-open") && !e.target.closest("nav, .m-menu-btn")) setMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && body.classList.contains("m-menu-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  phone.addEventListener("change", () => setMenu(false));

  // Results pop-up: Scholarship Test, Rankers Test Series and Minor Tests as three buttons.
  // The last two show their choices in the same pop-up, with a back button. The links come from
  // the Results menu. It opens from the homepage button and from "Results" in the phone menu.
  const dialog = document.createElement("dialog");
  dialog.className = "rankers-dialog m-results";
  dialog.setAttribute("aria-labelledby", "mResultsTitle");
  document.body.appendChild(dialog);

  function iconButton(className, sign, label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = sign;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", action);
    return button;
  }

  function showView(title, items, back) {
    const heading = document.createElement("h2");
    heading.id = "mResultsTitle";
    heading.textContent = title;
    const list = document.createElement("div");
    list.className = "rankers-dialog-list" + (back ? "" : " m-results-main");
    list.append(...items);
    dialog.replaceChildren(iconButton("rankers-dialog-close", "\u00d7", hindi ? "बंद करें" : "Close", () => dialog.close()), heading, list);
    if (back) dialog.prepend(iconButton("m-results-back", "\u2039", hindi ? "वापस जाएँ" : "Back", showResults));
  }

  // Results, Answer Keys and Solutions open the pop-up from rankers.js
  function copyItem(item) {
    const copy = item.cloneNode(true);
    if (item.dataset.rankers) copy.addEventListener("click", () => { dialog.close(); item.click(); });
    return copy;
  }

  function showResults() {
    const menu = results.querySelector(".result-menu");
    const items = Array.from(menu.querySelectorAll(":scope > a"), link => link.cloneNode(true));
    menu.querySelectorAll("details").forEach(group => {
      const name = group.querySelector("summary").textContent.trim();
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.addEventListener("click", () =>
        showView(name, Array.from(group.querySelectorAll("a, button"), copyItem), true));
      items.push(button);
    });
    showView(results.querySelector(".result-toggle").textContent, items, false);
  }

  function openResults() {
    showResults();
    dialog.showModal();
  }

  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });

  document.querySelector(".m-results-btn").addEventListener("click", openResults);
  results.addEventListener("click", e => {
    if (!phone.matches || !e.target.closest(".result-toggle")) return;
    e.stopPropagation();
    setMenu(false);
    openResults();
  }, true);
  phone.addEventListener("change", () => dialog.close());

  // Shorten long paragraphs on phones
  if (phone.matches) {
    const more = hindi ? "और पढ़ें" : "Read More";
    const less = hindi ? "कम दिखाएँ" : "Read Less";
    document.querySelectorAll("#about p, .founder-description, .hod-description").forEach(text => {
      text.classList.add("m-clamp");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "m-more m-only";
      button.style.display = "block";
      button.textContent = more;
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", () => {
        const short = text.classList.toggle("m-clamp");
        button.textContent = short ? more : less;
        button.setAttribute("aria-expanded", String(!short));
      });
      text.after(button);
    });
  }
});
