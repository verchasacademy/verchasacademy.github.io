/*
  Educators and student testimonials move sideways in an endless loop (index.html and hindi.html).
  They stop while someone touches, drags or points at them, and can be swiped by hand.
  To add one, add one more .hod-card or .testimonial-card in the page. The loop adjusts by itself.
*/
// row: the part that scrolls. track: the element that holds the cards. speed: pixels per second.
function moveSideways(row, track, speed) {
  if (!row || !track) return;
  const cards = [...track.children];

  // Copies of the cards make the loop endless. Screen readers skip them.
  let firstCopy = null;
  function addCopies() {
    const copies = cards.map(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.querySelectorAll("button").forEach(button => { button.tabIndex = -1; });
      return copy;
    });
    track.append(...copies);
    firstCopy = firstCopy || copies[0];
  }
  const loopWidth = () => firstCopy.offsetLeft - cards[0].offsetLeft;
  function fillScreen() { // very wide screens need more than one copy
    while (track.children.length < cards.length * 6 && row.scrollWidth - row.clientWidth < loopWidth() + 20) addCopies();
  }
  addCopies();
  fillScreen();
  window.addEventListener("resize", fillScreen);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let position = 0, last = 0, visible = true, hovering = false, touching = false, dragFrom = null, waitUntil = 0;

  function step(now) {
    const seconds = Math.min(now - last, 100) / 1000;
    last = now;
    const busy = hovering || touching || dragFrom !== null || now < waitUntil || document.querySelector(".review-dialog[open]");
    if (visible && !busy) {
      // Continue from wherever a swipe left the row
      if (Math.abs(row.scrollLeft - position) > 2) position = row.scrollLeft;
      position += (still.matches ? Math.min(speed, 15) : speed) * seconds; // slow where the device asks for less motion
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
}

document.addEventListener("DOMContentLoaded", function () {
  const educators = document.querySelector(".hod-flex");
  moveSideways(educators, educators, 40);
  // Slower, so that the reviews can be read. Same pace as on the old website.
  moveSideways(document.querySelector(".testimonial-slider"), document.querySelector(".testimonial-track"), 15);
});

// "Read More" on a long review opens the whole review in a pop-up.
document.addEventListener("click", function (e) {
  const more = e.target.closest(".review-more");
  if (!more) return;
  const card = more.closest(".testimonial-card").cloneNode(true);
  card.removeAttribute("aria-hidden");
  card.querySelector(".review-more").remove();
  const dialog = document.createElement("dialog");
  dialog.className = "review-dialog";
  dialog.setAttribute("aria-label", card.querySelector("h4").textContent);
  const close = document.createElement("button");
  close.type = "button";
  close.className = "review-close";
  close.textContent = "×";
  close.setAttribute("aria-label", document.documentElement.lang === "hi" ? "बंद करें" : "Close");
  dialog.append(close, card);
  dialog.addEventListener("click", event => { if (event.target === dialog || event.target === close) dialog.close(); });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
});
