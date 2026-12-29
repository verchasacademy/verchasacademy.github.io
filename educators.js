/*
  Educators move sideways in an endless loop (index.html and hindi.html).
  They stop while someone touches, drags or points at them, and can be swiped by hand.
  To add an educator, add one more .hod-card in the page. The loop adjusts by itself.
*/
document.addEventListener("DOMContentLoaded", function () {
  const row = document.querySelector(".hod-flex");
  if (!row) return;
  const SPEED = 40; // pixels per second
  const cards = [...row.children];

  // Copies of the cards make the loop endless. Screen readers skip them.
  let firstCopy = null;
  function addCopies() {
    const copies = cards.map(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      return copy;
    });
    row.append(...copies);
    firstCopy = firstCopy || copies[0];
  }
  const loopWidth = () => firstCopy.offsetLeft - cards[0].offsetLeft;
  function fillScreen() { // very wide screens need more than one copy
    while (row.children.length < cards.length * 6 && row.scrollWidth - row.clientWidth < loopWidth() + 20) addCopies();
  }
  addCopies();
  fillScreen();
  window.addEventListener("resize", fillScreen);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let position = 0, last = 0, visible = true, hovering = false, touching = false, dragFrom = null, waitUntil = 0;

  function step(now) {
    const seconds = Math.min(now - last, 100) / 1000;
    last = now;
    const busy = hovering || touching || dragFrom !== null || now < waitUntil;
    if (visible && !busy && !still.matches) {
      // Continue from wherever a swipe left the row
      if (Math.abs(row.scrollLeft - position) > 2) position = row.scrollLeft;
      position += SPEED * seconds;
      if (position >= loopWidth()) position -= loopWidth();
      row.scrollLeft = position;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; }).observe(row);
  }

  // Touch: stop, then go on once the swipe has come to rest
  const rest = () => { waitUntil = performance.now() + 1200; };
  row.addEventListener("touchstart", () => { touching = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(type => row.addEventListener(type, () => { touching = false; rest(); }));
  row.addEventListener("scroll", () => { if (performance.now() < waitUntil) rest(); }, { passive: true });

  // Mouse: stop while pointing, and drag to move
  row.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hovering = true; });
  row.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hovering = false; });
  row.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button === 0) dragFrom = { x: e.clientX, left: row.scrollLeft };
  });
  window.addEventListener("pointermove", e => {
    if (!dragFrom) return;
    const width = loopWidth();
    row.scrollLeft = ((dragFrom.left + dragFrom.x - e.clientX) % width + width) % width;
  });
  ["pointerup", "pointercancel"].forEach(type => window.addEventListener(type, () => { dragFrom = null; }));
  row.addEventListener("dragstart", e => e.preventDefault());
});
