/*
  New Year doodle around the logo (index.html and hindi.html).
  It shows from START until END, India time, and disappears by itself.
  The logo is not changed: the lights and fireworks are drawn behind it.
  Tapping the logo, the academy name or the small tag opens a greeting.
*/
(function () {
  const START = Date.parse("2027-01-01T00:00:00+05:30");
  const END = Date.parse("2027-01-04T00:00:00+05:30");

  const hindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname);
  const text = hindi ? {
    tag: "<span>शुभ </span>नव वर्ष 2027",
    title: "नव वर्ष 2027 की हार्दिक शुभकामनाएँ!",
    wish: "यह नया साल आपको आपके सपने के और करीब ले जाए।",
    from: "वर्चस अकेडमी परिवार की ओर से",
    close: "धन्यवाद",
    open: "नव वर्ष का शुभकामना संदेश खोलें"
  } : {
    tag: "<span>Happy </span>New Year 2027",
    title: "Happy New Year 2027!",
    wish: "May this new year take you closer to your dream.",
    from: "From the Verchas Academy family",
    close: "Thank You",
    open: "Open the New Year greeting"
  };

  const COLORS = ["#ffc21a", "#e8462b", "#1f7ae0", "#1fa35c", "#d6409f"];

  const css = `
.ny-lights, .ny-burst { position: absolute; z-index: -1; pointer-events: none; }
.ny-lights { inset: 0 0 auto; height: 17px; overflow: hidden; }
.ny-lights svg { display: block; height: 100%; width: auto; }
.ny-bulb { animation: ny-blink 2.4s ease-in-out infinite; }
.ny-bulb:nth-of-type(even) { animation-delay: -1.2s; }
.ny-burst { width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); overflow: visible; }
.ny-burst g { transform-origin: 0 0; animation: ny-burst 3.6s ease-out infinite; animation-delay: inherit; }
.ny-burst line { stroke-width: 5; stroke-linecap: round; }
.header-content.ny-on > img, .header-content.ny-on h1 { cursor: pointer; }
.ny-on .academy-location { position: relative; width: fit-content; }
.ny-tag {
  position: absolute; left: calc(100% + .5em); top: 50%; transform: translateY(calc(-50% + 2px));
  margin: 0; padding: .1em .75em; border: 0; border-radius: 99px;
  background: #0a2351; color: #ffd75e; font: inherit; font-size: .84em; line-height: 1.35;
  white-space: nowrap; cursor: pointer;
}
.ny-tag::after { content: ""; position: absolute; inset: -14px -6px; }
.ny-tag:focus-visible { outline: 3px solid #ffc21a; outline-offset: 2px; }
@media (max-width: 389px) { .ny-tag span { display: none; } }
@media (min-width: 769px) { .ny-lights { height: 24px; } .ny-tag { font-size: .72em; } }

.ny-card {
  width: min(400px, calc(100vw - 32px)); box-sizing: border-box; margin: auto; padding: 0;
  border: 0; border-radius: 22px; overflow: hidden; isolation: isolate;
  background: radial-gradient(circle at 50% 132px, #234a94, #0a2351 180px); color: #fff; text-align: center;
  font-family: 'Poppins', 'Noto Sans Devanagari', sans-serif;
}
.ny-card::backdrop { background: rgba(5, 15, 38, .72); }
.ny-card[open] { animation: ny-in .35s ease-out; }
.ny-sky { position: relative; height: 212px; }
.ny-sky img { position: absolute; z-index: 1; left: 50%; bottom: 0; height: 150px; transform: translateX(-50%); }
.ny-body { position: relative; z-index: 1; padding: 18px 24px 26px; }
.ny-card h2 { margin: 0 0 8px; color: #ffd75e; font-family: inherit; font-size: 25px; font-weight: 700; line-height: 1.3; text-align: center; text-shadow: none; }
.ny-card p { margin: 0; color: #fff; font-size: 17px; line-height: 1.55; text-align: center; }
.ny-card p + p { margin-top: 6px; color: #c9d6f0; font-size: 15px; }
.ny-card button {
  min-width: 140px; min-height: 46px; margin-top: 18px; padding: 0 22px; border: 0; border-radius: 99px;
  background: #ffc21a; color: #0a2351; font-family: inherit; font-size: 16px; font-weight: 700; cursor: pointer;
}
.ny-card button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.ny-bit { position: absolute; top: -14px; z-index: 0; width: 8px; height: 13px; border-radius: 2px; pointer-events: none; animation: ny-fall 2.6s linear forwards; }

@keyframes ny-blink { 50% { opacity: .3; } }
@keyframes ny-burst { 0% { transform: scale(.1); opacity: 0; } 12% { opacity: 1; } 50% { transform: scale(1); opacity: 1; } 78%, 100% { transform: scale(1.08); opacity: 0; } }
@keyframes ny-in { from { transform: scale(.9); opacity: 0; } }
@keyframes ny-fall { to { transform: translateY(520px) rotate(540deg); opacity: .2; } }
@media (prefers-reduced-motion: reduce) {
  .ny-bulb, .ny-burst g, .ny-card[open] { animation: none; }
  .ny-bit { display: none; }
}
@media print { .ny-lights, .ny-burst, .ny-tag { display: none; } }`;

  // A string of bulbs, long enough for the widest screens
  function lights() {
    let wire = "M0 3", bulbs = "";
    for (let i = 0; i < 90; i++) {
      const x = i * 44;
      wire += ` q22 13 44 0`;
      bulbs += `<g class="ny-bulb" fill="${COLORS[i % COLORS.length]}"><rect x="${x + 19.5}" y="8" width="5" height="4" fill="#56617a"/><ellipse cx="${x + 22}" cy="17" rx="4.6" ry="6"/></g>`;
    }
    return `<div class="ny-lights" aria-hidden="true"><svg viewBox="0 0 3960 24"><path d="${wire}" fill="none" stroke="#8a96ad" stroke-width="1.5"/>${bulbs}</svg></div>`;
  }

  // One firework: where its centre is, its size, colours and when it starts
  function burst(left, top, size, colors, delay) {
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = Math.cos(a), y = Math.sin(a), far = i % 2 ? 36 : 47;
      rays += `<line x1="${(x * 20).toFixed(1)}" y1="${(y * 20).toFixed(1)}" x2="${(x * far).toFixed(1)}" y2="${(y * far).toFixed(1)}" stroke="${colors[i % 2]}"/>`;
    }
    return `<svg class="ny-burst" aria-hidden="true" viewBox="-50 -50 100 100" style="left:${left};top:${top};--s:${size};animation-delay:${delay}s"><g>${rays}</g></svg>`;
  }

  function makeCard(logo) {
    const card = document.createElement("dialog");
    card.className = "ny-card";
    card.setAttribute("aria-labelledby", "nyTitle");
    card.innerHTML = `<div class="ny-sky">
      ${burst("17%", "34%", "92px", ["#ffc21a", "#ff7a59"], -1.2)}
      ${burst("83%", "30%", "104px", ["#6db3ff", "#ffffff"], -2.3)}
      ${burst("50%", "17%", "66px", ["#ff8fd0", "#ffc21a"], -0.4)}
      ${burst("12%", "78%", "58px", ["#6fe0a0", "#ffffff"], -3)}
      ${burst("88%", "80%", "62px", ["#ffc21a", "#ff8fd0"], -1.8)}
      <img src="${logo}" alt=""></div>
      <div class="ny-body"><h2 id="nyTitle">${text.title}</h2><p>${text.wish}</p><p>${text.from}</p>
      <button type="button">${text.close}</button></div>`;
    card.querySelector("button").addEventListener("click", () => card.close());
    card.addEventListener("click", e => { if (e.target === card) card.close(); });
    card.addEventListener("close", () => card.querySelectorAll(".ny-bit").forEach(b => b.remove()));
    document.body.appendChild(card);
    return card;
  }

  function show() {
    const header = document.querySelector(".header-content");
    const logo = header && header.querySelector("img");
    const place = header && header.querySelector(".academy-location");
    if (!logo || !place) return;

    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    // The fireworks are placed from the logo's own box, so they follow its size on every screen
    const decor = document.createElement("div");
    decor.style.display = "contents";
    header.appendChild(decor);
    function draw() {
      const h = logo.offsetHeight, w = logo.offsetWidth, x = logo.offsetLeft, y = logo.offsetTop;
      const px = n => Math.round(n) + "px";
      decor.innerHTML = lights()
        + burst(px(x), px(y + h * .3), px(h * .62), ["#ffb000", "#e8462b"], 0)
        + burst(px(x + w), px(y + h * .24), px(h * .7), ["#1f7ae0", "#d6409f"], -1.3)
        + burst(px(x + w * 1.02), px(y + h * .8), px(h * .5), ["#1fa35c", "#ffb000"], -2.5);
    }
    if (logo.complete) draw(); else logo.addEventListener("load", draw, { once: true });
    let width = innerWidth;
    function redraw() { if (innerWidth !== width) { width = innerWidth; draw(); } }
    window.addEventListener("resize", redraw);

    const tag = document.createElement("button");
    tag.type = "button";
    tag.className = "ny-tag";
    tag.innerHTML = text.tag;
    tag.title = text.open;
    place.appendChild(tag);
    header.classList.add("ny-on");

    let card;
    function greet() {
      card = card || makeCard(logo.src);
      if (card.open) return;
      card.showModal();
      for (let i = 0; i < 26; i++) {
        const bit = document.createElement("i");
        bit.className = "ny-bit";
        bit.style.cssText = `left:${Math.random() * 97}%;background:${COLORS[i % COLORS.length]};animation-delay:${(Math.random() * 1.4).toFixed(2)}s`;
        card.appendChild(bit);
      }
    }
    const targets = [tag, logo, header.querySelector("h1")];
    targets.forEach(el => el && el.addEventListener("click", greet));

    later(END, () => {
      if (card) card.remove();
      targets.forEach(el => el && el.removeEventListener("click", greet));
      window.removeEventListener("resize", redraw);
      header.classList.remove("ny-on");
      tag.remove();
      decor.remove();
      style.remove();
    });
  }

  // For a page that stays open across midnight. Longer waits than a day are left to the next visit.
  function later(time, action) {
    const wait = time - Date.now();
    if (wait < 86400000) setTimeout(action, Math.max(0, wait));
  }

  if (Date.now() >= END) return;
  if (Date.now() >= START) show(); else later(START, show);
})();
