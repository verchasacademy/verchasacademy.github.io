/* Student review buttons and menu closing for laptops and desktops. The styles are in desktop.css. */
document.addEventListener("DOMContentLoaded", function () {
  const slider = document.querySelector(".testimonial-slider");
  const hindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname);
  const arrows = document.createElement("div");
  arrows.className = "d-arrows";
  [[-1, hindi ? "पिछली समीक्षाएँ" : "Previous reviews", "M15 5l-7 7 7 7"],
   [1, hindi ? "अगली समीक्षाएँ" : "Next reviews", "M9 5l7 7-7 7"]].forEach(([step, label, path]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
    button.addEventListener("click", () => {
      const end = slider.scrollWidth - slider.clientWidth;
      let to = slider.scrollLeft + step * 716; // two cards
      if (step > 0 && slider.scrollLeft >= end - 5) to = 0;
      if (step < 0 && slider.scrollLeft <= 5) to = end;
      slider.scrollTo({ left: to, behavior: "smooth" });
    });
    arrows.append(button);
  });
  slider.before(arrows);

  // Close a drop-down menu when the mouse leaves it, even after a click inside
  document.querySelectorAll(".result-dropdown").forEach(menu => {
    menu.addEventListener("mouseleave", () => {
      if (window.innerWidth > 768 && menu.contains(document.activeElement)) document.activeElement.blur();
    });
  });
});
