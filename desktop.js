/* Smaller header after scrolling, and menu closing, for laptops and desktops. The styles are in desktop.css. */
document.addEventListener("DOMContentLoaded", function () {
  // Smaller header after scrolling down, full size again at the top.
  // The two limits differ so that it does not flicker around one point.
  const root = document.documentElement;
  const sizeHeader = () => {
    if (window.scrollY > 90) root.classList.add("header-small");
    else if (window.scrollY < 40) root.classList.remove("header-small");
  };
  window.addEventListener("scroll", sizeHeader, { passive: true });
  sizeHeader();

  // Close a drop-down menu when the mouse leaves it, even after a click inside
  document.querySelectorAll(".result-dropdown").forEach(menu => {
    menu.addEventListener("mouseleave", () => {
      if (window.innerWidth > 768 && menu.contains(document.activeElement)) document.activeElement.blur();
    });
  });
});
