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

  // Results pop-up: the same links as the Results menu, all in view under clear headings.
  // It opens from the homepage button and from "Results" in the phone menu.
  const dialog = document.createElement("dialog");
  dialog.className = "rankers-dialog m-results";
  dialog.setAttribute("aria-labelledby", "mResultsTitle");
  document.body.appendChild(dialog);

  function linkList(links) {
    const list = document.createElement("div");
    list.className = "rankers-dialog-list";
    list.append(...Array.from(links, link => link.cloneNode(true)));
    return list;
  }

  function openResults() {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "rankers-dialog-close";
    close.textContent = "\u00d7";
    close.setAttribute("aria-label", hindi ? "बंद करें" : "Close");
    close.addEventListener("click", () => dialog.close());
    const title = document.createElement("h2");
    title.id = "mResultsTitle";
    title.textContent = results.querySelector(".result-toggle").textContent;
    dialog.replaceChildren(close, title);

    const menu = results.querySelector(".result-menu");
    dialog.append(linkList(menu.querySelectorAll(":scope > a")));
    menu.querySelectorAll("details").forEach(group => {
      const heading = document.createElement("h3");
      heading.textContent = group.querySelector("summary").textContent;
      dialog.append(heading, linkList(group.querySelectorAll("a")));
    });
    dialog.showModal();
    dialog.scrollTop = 0;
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
