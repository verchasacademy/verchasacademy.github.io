/*
  New Year doodle (index.html and hindi.html): when the website opens, balloons rise and burst,
  and then the greeting appears in Hindi on both pages.
  It shows from START until END, India time, once per visit and again after each
  switch between English and Hindi, and closes on a tap or by itself.
*/
(function () {
  const START = Date.parse("2027-01-01T00:00:00+05:30");
  const END = Date.parse("2027-01-04T00:00:00+05:30");
  const ONCE = true;
  const STAY = 3000; // how long the greeting stays after its last word appears, in milliseconds

  if (Date.now() < START || Date.now() >= END || !window.HTMLDialogElement) return;
  // The language button brings the doodle back on the other page
  document.querySelectorAll(".hindi-btn").forEach(button => button.addEventListener("click", () => {
    try { sessionStorage.removeItem("newYearShown"); } catch (e) { /* storage is off */ }
  }));

  try {
    if (ONCE && sessionStorage.getItem("newYearShown")) return;
    sessionStorage.setItem("newYearShown", "true");
  } catch (e) { /* storage is off: show it anyway */ }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#e8344a", "#ffb400", "#1e88e5", "#16a765", "#d63fa5", "#ff7a1a", "#7a4fe0"];

  const style = document.createElement("style");
  style.textContent = `
.nyb {
  position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh; max-width: none; max-height: none;
  margin: 0; padding: 0; border: 0; overflow: hidden; background: none; color: #fff; cursor: pointer;
  font-family: 'Poppins', 'Noto Sans Devanagari', sans-serif; text-align: center;
  transition: opacity .35s;
}
.nyb::backdrop { background: radial-gradient(circle at 50% 42%, rgba(28, 64, 138, .97), rgba(7, 20, 52, .98) 72%); transition: opacity .35s; }
.nyb.nyb-out, .nyb.nyb-out::backdrop { opacity: 0; }
.nyb:focus { outline: none; }
.nyb-balloon { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
.nyb-balloon svg { display: block; width: 100%; overflow: visible; }
.nyb-bit { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
.nyb-msg {
  position: absolute; left: 50%; top: 50%; width: min(1240px, calc(100vw - 36px));
  transform: translate(-50%, -50%); visibility: hidden;
}
.nyb-msg.nyb-show { visibility: visible; }
.nyb-msg img { display: block; height: clamp(96px, 17vh, 150px); width: auto; margin: 0 auto 16px; }
.nyb-msg p { margin: 0; color: #fff; text-align: center; text-wrap: balance; font-weight: 600; font-size: clamp(21px, 2.6vw, 34px); line-height: 1.5; }
.nyb-msg .nyb-big { margin-top: 8px; color: #ffd24a; font-weight: 700; font-size: clamp(35px, 5.6vw, 70px); line-height: 1.35; }
.nyb-msg span { display: inline-block; }
.nyb-close {
  position: absolute; top: 14px; right: 14px; width: 46px; height: 46px; padding: 0; border: 0; border-radius: 50%;
  background: rgba(255, 255, 255, .16); color: #fff; font: 400 28px/46px sans-serif; cursor: pointer;
}
.nyb-close:focus-visible { outline: 3px solid #ffc21a; outline-offset: 2px; }
.nyb-open #newBatchPopup { visibility: hidden; } /* the Rankers pop-up waits for the greeting to close */`;
  document.head.appendChild(style);

  const words = s => s.split(" ").map(w => `<span>${w}</span>`).join(" ");
  const box = document.createElement("dialog");
  box.className = "nyb";
  box.lang = "hi";
  box.setAttribute("aria-labelledby", "nybText");
  box.innerHTML = `<div class="nyb-msg" id="nybText"><img src="verchas-logo.webp" alt="">
    <p>${words("वर्चस अकेडमी की तरफ़ से आप सभी को")}</p>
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
      box.close();
      box.remove();
      style.remove();
      document.documentElement.classList.remove("nyb-open");
    }, still ? 0 : 350);
  }
  box.addEventListener("click", close);
  box.addEventListener("cancel", e => { e.preventDefault(); close(); });

  // Pieces that fly out of a burst balloon and fall
  function burst(x, y, size, color, count) {
    const ring = document.createElement("i");
    ring.className = "nyb-bit";
    ring.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;border:4px solid #fff;box-sizing:border-box`;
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

  // A balloon rises from below the screen to (x, y) and bursts there
  function balloon(x, y, size, color, start, rise, pieces) {
    const el = document.createElement("div"), id = "nyb" + Math.round(start) + Math.round(x);
    el.className = "nyb-balloon";
    el.style.width = size + "px";
    el.innerHTML = `<svg viewBox="0 0 100 210" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
      <path d="M50 126 q-12 22 0 42 t-2 42" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2"/>
      <path d="M50 2 C80 2 97 26 97 54 C97 86 70 112 50 118 C30 112 3 86 3 54 C3 26 20 2 50 2Z M43 127 L50 115 L57 127Z" fill="${color}"/>
      <path d="M50 2 C80 2 97 26 97 54 C97 86 70 112 50 118 C30 112 3 86 3 54 C3 26 20 2 50 2Z" fill="url(#${id})"/></svg>`;
    box.appendChild(el);
    const left = x - size / 2, top = y - size * .58, sway = rand(12, 26) * (Math.random() < .5 ? -1 : 1);
    el.animate([
      { transform: `translate(${left}px, ${innerHeight + 30}px) rotate(0deg)` },
      { transform: `translate(${left + sway}px, ${(innerHeight + 30 + top) / 2}px) rotate(${sway / 4}deg)` },
      { transform: `translate(${left}px, ${top}px) rotate(0deg)` }
    ], { duration: rise, delay: start, fill: "both", easing: "cubic-bezier(.25,.5,.5,1)" });
    wait(start + rise, () => {
      el.animate([{ scale: "1" }, { scale: "1.16" }], { duration: 90 }).onfinish = () => {
        el.remove();
        burst(x, y, size, color, pieces);
      };
    });
  }

  function greet() {
    let written = 0; // when the last word has appeared
    message.classList.add("nyb-show");
    if (!still) {
      message.querySelector("img").animate(
        [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1, offset: .7 }, { transform: "scale(1)" }],
        { duration: 550, easing: "ease-out" });
      const all = message.querySelectorAll("span");
      written = 250 + (all.length - 1) * 85 + 420;
      all.forEach((word, i) => word.animate(
        [{ transform: "translateY(18px) scale(.6)", opacity: 0 }, { transform: "translateY(0) scale(1.08)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }],
        { duration: 420, delay: 250 + i * 85, fill: "backwards", easing: "ease-out" }));
    }
    wait(written + STAY, close);
  }

  document.documentElement.classList.add("nyb-open");
  box.tabIndex = -1;
  box.showModal();
  box.focus(); // so that the close button has no focus ring at the start
  if (still) return greet();

  // Balloons burst one after another across the screen; the big one in the middle is last
  const W = innerWidth, H = innerHeight, small = Math.max(74, Math.min(128, W * .11 + 42));
  const places = [[.16, .3], [.82, .24], [.5, .17], [.2, .68], [.8, .62], [.36, .44], [.66, .42], [.1, .5], [.9, .42]];
  places.forEach(([x, y], i) => balloon(
    Math.max(small / 2 + 4, Math.min(W - small / 2 - 4, W * x)), H * y, small * rand(.85, 1.1), COLORS[i % COLORS.length], i * 130, 1250, 12));
  balloon(W / 2, H * .46, small * 1.75, "#ffb400", 850, 1750, 34);
  wait(2720, greet);
})();
