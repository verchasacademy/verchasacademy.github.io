/* Phone menu, quick links and "Read more" for index.html and hindi.html. The styles are in mobile.css. */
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
    if (!open) results.classList.remove("open");
  }

  menuBtn.addEventListener("click", () => setMenu(!body.classList.contains("m-menu-open")));

  // Close after choosing a link, on a tap outside the menu, and on Escape
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", e => {
    if (body.classList.contains("m-menu-open") && !e.target.closest("nav, .m-menu-btn, .m-results-btn")) setMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && body.classList.contains("m-menu-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  phone.addEventListener("change", () => setMenu(false));

  // "Results" quick link: opens the menu with the results list showing
  document.querySelector(".m-results-btn").addEventListener("click", e => {
    e.stopPropagation(); // the page closes every results list on an outside click
    setMenu(true);
    results.classList.add("open");
    nav.scrollTop = results.offsetTop - 10;
  });

  // Shorten long paragraphs on phones
  if (phone.matches) {
    const more = hindi ? "और पढ़ें" : "Read more";
    const less = hindi ? "कम दिखाएँ" : "Read less";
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
