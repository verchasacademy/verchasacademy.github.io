/*
  New Year doodle (index.html and hindi.html): when the website opens, balloons rise over the page.
  They burst by themselves or when someone taps them, and then the greeting appears in Hindi.
  It shows from START until END, India time, once per visit and again after each switch between
  English and Hindi. It closes by itself or with the close button. Meanwhile the page can be
  scrolled, but taps on it do nothing, so that missing a balloon does not open a link.
*/
(function () {
  const START = Date.parse("2027-01-01T00:00:00+05:30");
  const END = Date.parse("2027-01-04T00:00:00+05:30");
  const ONCE = true;
  const STAY = 3000; // how long the greeting stays after its last word appears, in milliseconds

  if (Date.now() < START || Date.now() >= END) return;
  // Remember which language page showed it last: the other page then shows it again
  const page = document.documentElement.lang === "hi" || /hindi/.test(location.pathname) ? "hi" : "en";
  try {
    if (ONCE && sessionStorage.getItem("newYearShown") === page) return;
    sessionStorage.setItem("newYearShown", page);
  } catch (e) { /* storage is off: show it anyway */ }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#e8344a", "#ffb400", "#1e88e5", "#16a765", "#d63fa5", "#ff7a1a", "#7a4fe0"];

  const style = document.createElement("style");
  style.textContent = `
.nyb {
  position: fixed; inset: 0; z-index: 200000; overflow: hidden; text-align: center; touch-action: pan-y;
  font-family: 'Poppins', 'Noto Sans Devanagari', sans-serif; transition: opacity .35s;
  -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent;
}
.nyb.nyb-out { opacity: 0; }
.nyb-balloon { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
.nyb-balloon svg { display: block; width: 100%; overflow: visible; filter: drop-shadow(0 6px 8px rgba(10, 35, 81, .25)); }
.nyb-skin { pointer-events: auto; cursor: pointer; touch-action: none; }
.nyb-bit { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
.nyb-msg {
  position: absolute; left: 50%; top: 50%; z-index: 1; width: min(1240px, calc(100vw - 28px));
  transform: translate(-50%, -50%); visibility: hidden; pointer-events: none;
}
.nyb-msg.nyb-show { visibility: visible; }
.nyb-msg img { display: block; height: clamp(96px, 17vh, 150px); width: auto; margin: 0 auto 14px; filter: drop-shadow(0 0 5px #fff) drop-shadow(0 0 5px #fff) drop-shadow(0 4px 10px rgba(10, 35, 81, .5)); }
.nyb-msg p { margin: 0; color: #0a2351; text-align: center; text-wrap: balance; font-weight: 700; }
/* The first line sits on a solid gold strip, so that the page behind it never shows through */
.nyb-msg p.nyb-from {
  width: fit-content; max-width: 100%; box-sizing: border-box; margin: 0 auto; padding: .28em .9em .22em; border: 3px solid #fff; border-radius: .7em; background: #ffc928;
  box-shadow: 0 5px 16px rgba(10, 35, 81, .45); font-size: clamp(25px, 3.3vw, 48px); line-height: 1.4;
}
.nyb-msg .nyb-from span::before { content: none; }
.nyb-msg .nyb-big { margin-top: 10px; color: #d81f3c; font-size: clamp(35px, 5.6vw, 72px); line-height: 1.45; }
/* Each word has a thick white edge behind it, so that it can be read over any part of the page */
.nyb-msg span { position: relative; display: inline-block; isolation: isolate; }
.nyb-msg span::before {
  content: attr(data-w); position: absolute; inset: 0; z-index: -1; color: #fff;
  -webkit-text-stroke: .34em #fff; paint-order: stroke; stroke-linejoin: round;
  filter: drop-shadow(0 3px 6px rgba(10, 35, 81, .45));
}
.nyb-close {
  position: absolute; top: calc(var(--m-bar, 62px) + 12px); right: 14px; z-index: 2; width: 48px; height: 48px; padding: 0;
  border: 3px solid #fff; border-radius: 50%; background: #0a2351; color: #fff; font: 400 28px/40px sans-serif;
  box-shadow: 0 3px 12px rgba(10, 35, 81, .45); cursor: pointer;
}
.nyb-close:focus-visible { outline: 3px solid #ffc21a; outline-offset: 2px; }
@media (min-width: 769px) { .nyb-close { top: calc(var(--d-top, 110px) + var(--d-nav, 52px) + 14px); right: 24px; } }
.nyb-open #newBatchPopup { visibility: hidden; } /* the Rankers pop-up waits for the greeting to close */`;
  document.head.appendChild(style);

  const words = s => s.split(" ").map(w => `<span data-w="${w}">${w}</span>`).join(" ");
  const box = document.createElement("div");
  box.className = "nyb";
  box.setAttribute("role", "region");
  box.lang = "hi";
  box.setAttribute("aria-labelledby", "nybText");
  box.innerHTML = `<div class="nyb-msg" id="nybText"><img src="verchas-logo.webp" alt="">
    <p class="nyb-from">${words("वर्चस अकेडमी की तरफ़ से आप सभी को")}</p>
    <p class="nyb-big">${words("नव वर्ष 2027 की हार्दिक शुभकामनाएँ")}</p></div>
    <button type="button" class="nyb-close" aria-label="बंद करें">&times;</button>`;
  document.body.appendChild(box);
  const message = box.querySelector(".nyb-msg");

  const timers = [];
  const wait = (ms, action) => timers.push(setTimeout(action, ms));
  const rand = (a, b) => a + Math.random() * (b - a);

  let closing = false;
  function close() {
    if (closing) return;
    closing = true;
    timers.forEach(clearTimeout);
    box.classList.add("nyb-out");
    setTimeout(() => {
      box.remove();
      style.remove();
      document.documentElement.classList.remove("nyb-open");
      document.removeEventListener("keydown", onKey);
    }, still ? 0 : 350);
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  box.querySelector(".nyb-close").addEventListener("click", close);
  document.addEventListener("keydown", onKey);

  // Pieces that fly out of a burst balloon and fall
  function burst(x, y, size, color, count) {
    const ring = document.createElement("i");
    ring.className = "nyb-bit";
    ring.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;border:4px solid ${color};box-sizing:border-box`;
    box.appendChild(ring);
    const at = `translate(${x - size / 2}px, ${y - size / 2}px)`;
    ring.animate([{ transform: at + " scale(.5)", opacity: .9 }, { transform: at + " scale(1.9)", opacity: 0 }],
      { duration: 380, easing: "ease-out" }).onfinish = () => ring.remove();

    for (let i = 0; i < count; i++) {
      const bit = document.createElement("i"), rubber = i % 2 === 0;
      const angle = (i / count) * Math.PI * 2 + rand(-.25, .25), far = size * rand(.8, 1.9), turn = rand(-540, 540);
      const w = rubber ? rand(9, 17) : rand(6, 10), h = rubber ? rand(7, 12) : w * 1.5;
      const dx = Math.cos(angle) * far, dy = Math.sin(angle) * far;
      bit.className = "nyb-bit";
      bit.style.cssText = `width:${w}px;height:${h}px;border-radius:${rubber ? "60% 30% 70% 40%" : "2px"};background:${rubber ? color : COLORS[i % COLORS.length]}`;
      box.appendChild(bit);
      bit.animate([
        { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 1, easing: "cubic-bezier(.1,.8,.3,1)" },
        { transform: `translate(${x + dx}px, ${y + dy}px) rotate(${turn / 2}deg)`, opacity: 1, offset: .35, easing: "ease-in" },
        { transform: `translate(${x + dx * 1.25}px, ${y + dy + innerHeight * .45}px) rotate(${turn}deg)`, opacity: 0 }
      ], { duration: rand(1300, 2100), fill: "forwards" }).onfinish = () => bit.remove();
    }
  }

  // A balloon rises from below the screen to (x, y) and bursts there, or earlier if it is tapped
  function balloon(x, y, size, color, start, rise, pieces, after) {
    const el = document.createElement("div"), id = "nyb" + Math.round(start) + Math.round(x);
    const skin = "M50 2 C80 2 97 26 97 54 C97 86 70 112 50 118 C30 112 3 86 3 54 C3 26 20 2 50 2Z";
    el.className = "nyb-balloon";
    el.style.width = size + "px";
    el.innerHTML = `<svg viewBox="0 0 100 210" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
      <path d="M50 126 q-12 22 0 42 t-2 42" fill="none" stroke="#7a869c" stroke-width="2"/>
      <path d="${skin} M43 127 L50 115 L57 127Z" fill="${color}"/>
      <path class="nyb-skin" d="${skin}" fill="url(#${id})" stroke="transparent" stroke-width="16"/></svg>`;
    box.appendChild(el);
    const left = x - size / 2, top = y - size * .58, sway = rand(12, 26) * (Math.random() < .5 ? -1 : 1);
    el.animate([
      { transform: `translate(${left}px, ${innerHeight + 30}px) rotate(0deg)` },
      { transform: `translate(${left + sway}px, ${(innerHeight + 30 + top) / 2}px) rotate(${sway / 4}deg)` },
      { transform: `translate(${left}px, ${top}px) rotate(0deg)` }
    ], { duration: rise, delay: start, fill: "both", easing: "cubic-bezier(.3,.55,.6,1)" });

    let gone = false;
    function pop() {
      if (gone || closing) return;
      gone = true;
      const at = el.querySelector(".nyb-skin").getBoundingClientRect();
      el.remove();
      burst(at.left + at.width / 2, at.top + at.height / 2, size, color, pieces);
      if (after) after();
    }
    el.querySelector(".nyb-skin").addEventListener("pointerdown", pop);
    wait(start + rise, pop);
  }

  function greet() {
    let written = 0; // when the last word has appeared
    message.classList.add("nyb-show");
    if (!still) {
      message.querySelector("img").animate(
        [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1, offset: .7 }, { transform: "scale(1)" }],
        { duration: 550, easing: "ease-out" });
      message.querySelector(".nyb-from").animate(
        [{ transform: "scaleX(.1)", opacity: 0 }, { transform: "scaleX(1.03)", opacity: 1, offset: .75 }, { transform: "none" }],
        { duration: 380, easing: "ease-out" });
      const all = message.querySelectorAll("span");
      written = 250 + (all.length - 1) * 85 + 420;
      all.forEach((word, i) => word.animate(
        [{ transform: "translateY(18px) scale(.6)", opacity: 0 }, { transform: "translateY(0) scale(1.08)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }],
        { duration: 420, delay: 250 + i * 85, fill: "backwards", easing: "ease-out" }));
    }
    wait(written + STAY, close);
  }

  document.documentElement.classList.add("nyb-open");
  if (still) return greet();

  // The greeting comes when the big balloon in the middle bursts. It is the last one, unless someone taps it earlier.
  const W = innerWidth, H = innerHeight, small = Math.max(78, Math.min(132, W * .11 + 44));
  const places = [[.16, .34], [.82, .28], [.5, .24], [.2, .7], [.8, .64], [.36, .46], [.66, .44], [.1, .52], [.9, .46], [.3, .28], [.7, .74], [.48, .62]];
  places.forEach(([x, y], i) => balloon(
    Math.max(small / 2 + 4, Math.min(W - small / 2 - 4, W * x)), H * y, small * rand(.85, 1.1), COLORS[i % COLORS.length], i * 170, 2500, 12));
  balloon(W / 2, H * .46, small * 1.75, "#ffb400", 1500, 3100, 34, () => wait(120, greet));
})();
