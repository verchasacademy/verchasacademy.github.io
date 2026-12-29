/* Menu closing for laptops and desktops. The styles are in desktop.css. */
document.addEventListener("DOMContentLoaded", function () {
  // Close a drop-down menu when the mouse leaves it, even after a click inside
  document.querySelectorAll(".result-dropdown").forEach(menu => {
    menu.addEventListener("mouseleave", () => {
      if (window.innerWidth > 768 && menu.contains(document.activeElement)) document.activeElement.blur();
    });
  });
});
