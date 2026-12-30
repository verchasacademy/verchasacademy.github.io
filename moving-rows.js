/*
  Educators and student testimonials move sideways in an endless loop (index.html and hindi.html).
  On phones, the course cards move the same way, and the exam countdown shows one card at a time.
  They stop while someone touches, drags or points at them, and can be swiped by hand.
  To add one, add one more card in the page. The loop adjusts by itself.
*/
// row: the part that scrolls. track: the element that holds the cards. speed: pixels per second.
// only: the screens on which the row moves (a media query), all screens when left out.
function moveSideways(row, track, speed, only) {
  if (!row || !track) return;
  const cards = [...track.children];

  // Copies of the cards make the loop endless. Screen readers skip them.
  let firstCopy = null;
  function addCopies() {
    const copies = cards.map(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add("moving-copy");
      [copy, ...copy.querySelectorAll("button")].forEach(item => { if (item.matches("a, button, [tabindex]")) item.tabIndex = -1; });
      if (card.dataset.course) { // opens its information below the row, as the card itself does
        copy.addEventListener("click", () => card.click());
        new MutationObserver(() => copy.classList.toggle("active", card.classList.contains("active")))
          .observe(card, { attributes: true, attributeFilter: ["class"] });
      }
      return copy;
    });
    track.append(...copies);
    firstCopy = firstCopy || copies[0];
  }
  const loopWidth = () => firstCopy.offsetLeft - cards[0].offsetLeft;
  function fillScreen() { // very wide screens need more than one copy
    if (only && !only.matches) return;
    while (track.children.length < cards.length * 6 && row.scrollWidth - row.clientWidth < loopWidth() + 20) addCopies();
  }
  addCopies();
  fillScreen();
  window.addEventListener("resize", fillScreen);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let position = 0, last = 0, visible = true, hovering = false, touching = false, dragFrom = null, dragged = false, waitUntil = 0;

  function step(now) {
    const seconds = Math.min(now - last, 100) / 1000;
    last = now;
    const busy = hovering || touching || dragFrom !== null || now < waitUntil || document.querySelector(".review-dialog[open]")
      || track.querySelector(".course-card.active");
    if (visible && !busy && (!only || only.matches)) {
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
    dragged = false;
    if (e.pointerType === "mouse" && e.button === 0) dragFrom = { x: e.clientX, left: row.scrollLeft };
  });
  window.addEventListener("pointermove", e => {
    if (!dragFrom) return;
    if (Math.abs(dragFrom.x - e.clientX) > 5) dragged = true;
    const width = loopWidth();
    row.scrollLeft = ((dragFrom.left + dragFrom.x - e.clientX) % width + width) % width;
  });
  ["pointerup", "pointercancel"].forEach(type => window.addEventListener(type, () => { dragFrom = null; }));
  row.addEventListener("dragstart", e => e.preventDefault());
  row.addEventListener("click", e => { // letting go after a drag does not open the card
    if (dragged) { e.preventDefault(); e.stopPropagation(); }
    dragged = false;
  }, true);
}

// A faint clock behind the text of each card. It shows the real time, and its second hand ticks.
function addClocks(row, only) {
  const marks = Array.from({ length: 12 }, (_, i) => `<path d="M50 ${i % 3 ? 7 : 6}v${i % 3 ? 4 : 8}" transform="rotate(${i * 30} 50 50)"/>`).join("");
  const clocks = [...row.children].map(card => {
    card.insertAdjacentHTML("afterbegin", `<svg class="countdown-clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/>${marks}` +
      '<path class="clock-hour" d="M50 50V27"/><path class="clock-minute" d="M50 50V16"/><path class="clock-second" d="M50 60V10"/><circle class="clock-pin" cx="50" cy="50" r="2.5"/></svg>');
    return card.firstElementChild;
  });
  const dayStart = new Date().setHours(0, 0, 0, 0);
  function tick() {
    const now = Date.now();
    setTimeout(tick, 1000 - now % 1000);
    if (!only.matches || document.hidden) return;
    const seconds = Math.floor((now - dayStart) / 1000); // keeps growing, so the hand never turns back
    const angles = { ".clock-second": seconds * 6, ".clock-minute": Math.floor(seconds / 60) * 6, ".clock-hour": Math.floor(seconds / 60) / 2 };
    clocks.forEach(clock => Object.entries(angles).forEach(([hand, angle]) => { clock.querySelector(hand).style.transform = `rotate(${angle}deg)`; }));
  }
  tick();
}

// Shows one card at a time and slides to the next one by itself. Can be swiped by hand.
// row: the part that scrolls and holds the cards. seconds: how long each card stays. only: as above.
function showOneByOne(row, seconds, only) {
  if (!row) return;
  const cards = [...row.children];

  // A copy of the first card at the end lets the last card slide on to the first
  const copy = cards[0].cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  copy.classList.add("moving-copy");
  row.append(copy);
  addClocks(row, only);

  const dots = document.createElement("div");
  dots.className = "countdown-dots";
  dots.setAttribute("aria-hidden", "true");
  dots.append(...cards.map(() => document.createElement("span")));
  row.after(dots);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cardStep = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const current = () => Math.round(row.scrollLeft / cardStep());
  let timer = 0, visible = false, touching = false, hovering = false;

  function wait() {
    clearTimeout(timer);
    if (visible && !touching && !hovering && only.matches) timer = setTimeout(next, seconds * 1000);
  }
  function next() {
    if (current() >= cards.length) row.scrollLeft = 0; // from the copy back to the first card, unseen
    row.scrollTo({ left: (current() + 1) * cardStep(), behavior: still.matches ? "auto" : "smooth" });
    wait();
  }
  function markDot() {
    if (!only.matches) return;
    [...dots.children].forEach((dot, i) => dot.classList.toggle("on", i === current() % cards.length));
  }
  markDot();

  let settled = 0;
  row.addEventListener("scroll", () => {
    markDot();
    clearTimeout(settled);
    settled = setTimeout(() => {
      if (!touching && row.scrollLeft >= cards.length * cardStep() - 1) row.scrollLeft = 0;
    }, 150);
  }, { passive: true });

  row.addEventListener("touchstart", () => { touching = true; wait(); }, { passive: true });
  ["touchend", "touchcancel"].forEach(type => row.addEventListener(type, () => { touching = false; wait(); }));
  row.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hovering = true; wait(); } });
  row.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { hovering = false; wait(); } });
  only.addEventListener("change", () => { row.scrollLeft = 0; markDot(); wait(); });
  new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; wait(); }).observe(row);
}

document.addEventListener("DOMContentLoaded", function () {
  const educators = document.querySelector(".hod-flex");
  moveSideways(educators, educators, 40);
  // Slower, so that the reviews can be read. Same pace as on the old website.
  moveSideways(document.querySelector(".testimonial-slider"), document.querySelector(".testimonial-track"), 15);

  // Phones only
  const phone = window.matchMedia("(max-width: 768px)");
  let started = false;
  function startPhoneRows() {
    if (started || !phone.matches) return;
    started = true;
    const courses = document.querySelector(".courses-set");
    moveSideways(courses, courses, 25, phone);
    showOneByOne(document.querySelector(".exam-countdown"), 3, phone);
  }
  startPhoneRows();
  phone.addEventListener("change", startPhoneRows);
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
