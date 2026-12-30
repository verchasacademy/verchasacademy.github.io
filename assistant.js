/*
  Website assistant: the round button and the chat window.
  Answers come from assistant-data.js and the FAQ pages. Questions a visitor types do not leave the browser.
  Results come from VeraERP, the same as on result.html: only the mobile number is sent, and the result
  is shown when the name matches too. The number, the student's name and the marks are never kept.
  The name and the questions are kept in this browser for 30 days (KEEP_DAYS), until "Clear Chat".
  Questions with a "private" answer in assistant-data.js are never kept.
*/
(function () {
  if (window.verchasAssistantTest) return; // already on the page
  const own = document.querySelector('script[src*="assistant.js"]');
  const VERSION = own ? (own.src.match(/\?.*/) || [""])[0] : "";
  const pageHindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname) ||
    new URLSearchParams(location.search).get("lang") === "hi";
  const STORE = "verchasAssistant", KEEP_DAYS = 30;
  const PHONE = "+918347658985", WHATSAPP = "918756591001";
  const T = {
    en: { open: "Ask Vera", tag: "Any Questions? Ask Me!", title: "Vera", sub: "Virtual Assistant",
      close: "Close", clear: "Clear Chat", input: "Type your question…", send: "Send", call: "Call Us", whatsapp: "WhatsApp Us", ask: "Ask This On WhatsApp",
      hello: "Hello! I'm Vera, the automatic assistant of Verchas Academy. Ask me your questions in English, Hindi or Hinglish. You can also tell me your name, if you like.",
      back: "Hello {name}! I'm Vera. How can I help you today?",
      nameChip: "Tell My Name", askName: "What is your name? It stays only in this browser.",
      nice: "Nice to meet you, {name}! What would you like to know?",
      yourName: "Your name is {name}.", noName: "You have not told me your name yet. You can write: My name is …",
      none: "Sorry, I could not find this on our website. Tap the WhatsApp symbol below to send this question to our team, or call us.",
      weak: "I'm not sure I understood fully. This is the closest answer on our website:",
      wrong: "Something did not load. Please check your internet connection, or call or WhatsApp us.",
      resName: "I can show the subject-wise result here. What is the student's name? Please write it in English letters, as given at the academy.",
      resMobile: "Now type the 10-digit mobile number given at the academy. It is used only to find the result and is not kept in this chat.",
      resBadMobile: "That does not look like a 10-digit mobile number. Please type it again.",
      resWait: "Looking for the result…",
      resNone: "I could not find a result with this name and mobile number. Please check both and try again, or ask our team.",
      resFail: "The results could not be loaded just now. Please try again in a little while, or ask our team.",
      resMore: "Tap a test to see its result:", again: "Try Again",
      student: "Name", batch: "Batch", subject: "Subject", marks: "Marks", total: "Total", absent: "ABSENT", rank: "Congratulations! Rank {n} in the batch.",
      scholarship: "Scholarship Test", test: "{name} Test" },
    hi: { open: "वेरा से पूछें", tag: "कोई सवाल है? मुझसे पूछिए!", title: "वेरा", sub: "वर्चुअल असिस्टेंट",
      close: "बंद करें", clear: "चैट मिटाएँ", input: "अपना सवाल लिखें…", send: "भेजें", call: "कॉल करें", whatsapp: "WhatsApp करें", ask: "यह सवाल WhatsApp पर भेजें",
      hello: "नमस्ते! मेरा नाम वेरा है, वर्चस अकेडमी का ऑटोमैटिक सहायक। अपने सवाल हिंदी, अंग्रेज़ी या Hinglish में पूछें। चाहें तो अपना नाम भी बता सकते हैं।",
      back: "नमस्ते {name}! मैं वेरा हूँ। आज आप क्या जानना चाहते हैं?",
      nameChip: "अपना नाम बताएँ", askName: "आपका नाम क्या है? यह सिर्फ इसी ब्राउज़र में रहेगा।",
      nice: "आपसे मिलकर अच्छा लगा, {name}! आप क्या जानना चाहते हैं?",
      yourName: "आपका नाम {name} है।", noName: "आपने अभी अपना नाम नहीं बताया है। आप लिख सकते हैं: मेरा नाम … है",
      none: "क्षमा करें, यह जानकारी हमारी वेबसाइट पर नहीं मिली। नीचे WhatsApp का चिह्न दबाकर यह सवाल हमारी टीम को भेजें, या कॉल करें।",
      weak: "शायद सवाल पूरा समझ नहीं आया। हमारी वेबसाइट पर इससे मिलता-जुलता जवाब यह है:",
      wrong: "कुछ लोड नहीं हो सका। कृपया इंटरनेट जाँचें, या हमें कॉल या WhatsApp करें।",
      resName: "मैं विषयवार रिजल्ट यहीं दिखा सकती हूँ। छात्र का नाम क्या है? कृपया नाम अंग्रेज़ी अक्षरों में लिखें, जैसा अकेडमी में दिया गया है।",
      resMobile: "अब अकेडमी में दिया गया 10 अंकों का मोबाइल नंबर लिखें। यह सिर्फ रिजल्ट खोजने के काम आता है और इस चैट में नहीं रखा जाता।",
      resBadMobile: "यह 10 अंकों का मोबाइल नंबर नहीं लगता। कृपया दोबारा लिखें।",
      resWait: "रिजल्ट खोजा जा रहा है…",
      resNone: "इस नाम और मोबाइल नंबर से कोई रिजल्ट नहीं मिला। कृपया दोनों जाँचकर दोबारा कोशिश करें, या हमारी टीम से पूछें।",
      resFail: "अभी रिजल्ट लोड नहीं हो सका। कृपया थोड़ी देर बाद कोशिश करें, या हमारी टीम से पूछें।",
      resMore: "रिजल्ट देखने के लिए टेस्ट चुनें:", again: "दोबारा कोशिश करें",
      student: "नाम", batch: "बैच", subject: "विषय", marks: "अंक", total: "कुल", absent: "अनुपस्थित", rank: "बधाई हो! बैच में रैंक {n}।",
      scholarship: "स्कॉलरशिप टेस्ट", test: "{name} टेस्ट" }
  };
  const ui = T[pageHindi ? "hi" : "en"];
  const STARTERS = ["courses", "fees", "demo", "scholarship", "hostel", "address"];

  /* ---------- Look of the button and the chat window ---------- */

  const STYLES = `
.va-button, .va-tag, .va-panel { --va-navy: #0a2351; --va-blue: #004aad; --va-amber: #ffc21a; --va-line: #dfe5ef; --va-tint: #eef3fc; box-sizing: border-box; font-family: 'Poppins', 'Noto Sans Devanagari', "Segoe UI", Arial, sans-serif; }
.va-panel *, .va-button * { box-sizing: border-box; }

.va-button {
  --va-size: 54px;
  position: fixed;
  left: 22px;
  bottom: 22px;
  z-index: 99990;
  display: grid;
  place-items: center;
  width: var(--va-size);
  height: var(--va-size);
  margin: 0;
  padding: 0;
  border: 2px solid #fff;
  border-radius: 50%;
  background: var(--va-blue);
  color: #fff;
  box-shadow: 0 6px 20px rgba(10, 35, 81, .3);
  cursor: pointer;
}
.va-button.va-above { bottom: 86px; } /* above the up arrow */
.va-name { display: none; }
.va-button:hover { background: var(--va-navy); }
.va-button svg, .va-face svg { width: 32px; height: 32px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

.va-tag {
  position: fixed;
  left: 90px;
  bottom: 30px;
  z-index: 99990;
  padding: 8px 14px;
  border-radius: 16px;
  border: 2px solid var(--va-blue);
  background: #fff;
  color: var(--va-navy);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(10, 35, 81, .3);
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transform: scale(.3);
  transform-origin: left center;
  transition: opacity .25s ease, transform .25s ease, visibility .25s;
}
.va-tag::before { content: ""; position: absolute; top: 50%; left: -9px; border: 8px solid transparent; border-left-width: 0; border-right-color: var(--va-blue); transform: translateY(-50%); }
.va-tag.va-pop { opacity: 1; visibility: visible; transform: none; animation: va-pop .55s ease; }
.va-button.va-pop svg { animation: va-nod .9s ease .2s 2; }
@keyframes va-pop { 0% { opacity: 0; transform: scale(.3); } 60% { opacity: 1; transform: scale(1.08); } 80% { transform: scale(.97); } 100% { transform: none; } }
@keyframes va-nod { 0%, 100% { transform: none; } 25% { transform: rotate(-12deg); } 75% { transform: rotate(12deg); } }
@media (prefers-reduced-motion: reduce) { .va-tag, .va-tag.va-pop, .va-button.va-pop svg { animation: none; transition: none; transform: none; } }
.va-tag.va-above { bottom: 94px; }

.va-panel {
  position: fixed;
  left: 22px;
  bottom: 22px;
  z-index: 100020;
  display: flex;
  flex-direction: column;
  width: 400px;
  height: min(640px, calc(100vh - 44px));
  overflow: hidden;
  border-radius: 18px;
  background: #fff;
  color: #17213a;
  font-size: 16px;
  line-height: 1.55;
  text-align: left;
  box-shadow: 0 18px 60px rgba(10, 35, 81, .38);
}
.va-panel[hidden] { display: none; }
.va-panel button, .va-panel input { margin: 0; font-family: inherit; }
.va-panel :focus-visible, .va-button:focus-visible { outline: 3px solid var(--va-amber); outline-offset: 2px; }

.va-head { display: flex; align-items: center; gap: 10px; flex: none; padding: 10px 8px 10px 14px; background: var(--va-navy); color: #fff; }
.va-face { display: grid; flex: none; color: var(--va-amber); }
.va-names { flex: 1; min-width: 0; }
.va-names strong { display: block; font-size: 17px; font-weight: 700; line-height: 1.3; }
.va-names span { display: block; color: #d3def3; font-size: 12.5px; line-height: 1.35; }
.va-clear { flex: none; min-height: 44px; padding: 0 8px; border: 0; background: none; color: #fff; font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.va-close { flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 10px; background: none; color: #fff; font-size: 30px; line-height: 1; cursor: pointer; }
.va-close:hover, .va-clear:hover { background: rgba(255, 255, 255, .14); }

.va-list { display: flex; flex: 1; flex-direction: column; gap: 10px; min-height: 0; padding: 16px 14px; overflow-y: auto; overscroll-behavior: contain; background: var(--va-tint); }
.va-msg { max-width: 88%; padding: 10px 14px; border-radius: 16px; font-size: 15.5px; white-space: pre-line; overflow-wrap: anywhere; }
.va-bot { align-self: flex-start; border-bottom-left-radius: 4px; background: #fff; }
.va-me { align-self: flex-end; border-bottom-right-radius: 4px; background: var(--va-blue); color: #fff; }
.va-links, .va-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.va-links { align-items: center; gap: 10px; margin-top: 10px; white-space: normal; }
.va-panel .va-link, .va-panel .va-chip { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 14px; border-radius: 10px; font-size: 14.5px; font-weight: 600; line-height: 1.3; text-align: left; text-decoration: none; cursor: pointer; }
.va-panel .va-link { border: 0; background: var(--va-amber); color: var(--va-navy); }
.va-panel .va-symbol { display: grid; place-items: center; width: 50px; height: 50px; border: 1px solid var(--va-line); border-radius: 50%; background: #fff; box-shadow: 0 3px 10px rgba(10, 35, 81, .2); }
.va-panel .va-symbol:hover { background: var(--va-tint); }
.va-panel .va-symbol img { display: block; width: 29px; height: 29px; margin: 0; border: 0; border-radius: 0; box-shadow: none; object-fit: contain; }
.va-panel .va-symbol[href^="https://wa.me"] img { width: 32px; height: 32px; }
.va-panel .va-link:hover { background: #ffd152; }
.va-panel .va-chip { border: 1px solid #b9c9e6; background: #fff; color: var(--va-blue); }
.va-panel .va-chip:hover { border-color: var(--va-blue); }

.va-result { width: 88%; }
.va-result strong { display: block; color: var(--va-navy); font-size: 16.5px; }
.va-result table { width: 100%; margin: 8px 0 2px; border-collapse: collapse; font-size: 15px; line-height: 1.4; white-space: normal; }
.va-result th, .va-result td { padding: 7px 8px; border: 1px solid var(--va-line); color: #17213a; text-align: left; }
.va-result th { background: var(--va-tint); color: var(--va-navy); font-weight: 600; }
.va-result td:last-child, .va-result th:last-child { text-align: right; white-space: nowrap; }
.va-result .va-total td { background: var(--va-tint); font-weight: 700; }
.va-result .va-rank { margin-top: 8px; color: #8a4b00; font-weight: 600; }

.va-form { display: flex; flex: none; gap: 8px; padding: 10px; border-top: 1px solid var(--va-line); background: #fff; }
.va-form input { flex: 1; min-width: 0; height: 46px; padding: 0 14px; border: 1px solid #b9c4d8; border-radius: 12px; background: #fff; color: #17213a; font-size: 16px; }
.va-send { flex: none; display: grid; place-items: center; width: 46px; height: 46px; padding: 0; border: 0; border-radius: 12px; background: var(--va-blue); color: #fff; cursor: pointer; }
.va-send svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

@media (max-width: 768px) {
  /* In the middle at the bottom, with the bubble above */
  .va-button, .va-button.va-above { --va-size: 52px; left: calc(50% - 26px); bottom: calc(env(safe-area-inset-bottom, 0px) + 12px); }
  .va-button svg { width: 30px; height: 30px; }
  .va-tag, .va-tag.va-above { left: 0; right: 0; bottom: calc(env(safe-area-inset-bottom, 0px) + 76px); width: max-content; margin: 0 auto; padding: 7px 12px; font-size: 14px; transform-origin: center bottom; }
  .va-tag::before { top: auto; bottom: -9px; left: calc(50% - 8px); border: 8px solid transparent; border-bottom-width: 0; border-top-color: var(--va-blue); transform: none; }
  /* On the home pages: the middle place of the bottom bar, a little raised */
  .va-button.va-bar { z-index: 99999; bottom: calc(env(safe-area-inset-bottom, 0px) + 27px); }
  .va-button.va-bar .va-name { position: absolute; top: calc(100% + 1px); left: 50%; display: block; color: var(--va-navy); font-size: 12px; font-weight: 600; line-height: 1.25; transform: translateX(-50%); }
  .va-tag.va-bar { bottom: calc(env(safe-area-inset-bottom, 0px) + 91px); }
  .va-panel { inset: 0 0 auto; width: 100%; height: 100vh; height: 100dvh; border-radius: 0; }
  .va-form { padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px)); }
  .va-open, .va-open body { overflow: hidden; }
}
@media (max-width: 350px) { .va-tag, .va-tag.va-above { padding: 7px 10px; font-size: 13px; } }
@media print { .va-button, .va-tag, .va-panel { display: none; } }
`;

  /* ---------- Finding the answer ---------- */

  // Same spelling for the different ways of typing a Hindi word
  const clean = s => s.normalize("NFD").replace(/\u093c/g, "").normalize("NFC").toLowerCase()
    .replace(/ँ/g, "ं").replace(/\bb\.?\s?sc\b\.?/g, "bsc").replace(/\bxii?[\s/-]*0\d\b/g, " rankers ").replace(/['’.]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

  // Number of typing mistakes between two words (swapped neighbours count as one)
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  let data, common, hinglish, single, phrases, answers, faqs;

  function prepare(raw) {
    data = raw;
    common = new Set(clean(raw.common).split(" "));
    hinglish = new Set(raw.hinglish.split(" "));
    single = new Map();
    phrases = [];
    for (const [topic, words] of Object.entries(raw.words)) for (const word of words) {
      const any = word.endsWith("*"), w = clean(word);
      if (any || w.includes(" ")) phrases.push({ topic, w, any, size: w.split(" ").length });
      else single.set(w, (single.get(w) || []).concat(topic));
    }
    phrases.sort((a, b) => b.size - a.size);
    answers = new Map(raw.answers.map(a => [a.id, a]));
  }

  // Which topics a question is about, and how many of its words were not understood
  function understand(question) {
    const words = clean(question).split(" ").filter(Boolean);
    const line = " " + words.join(" ") + " ";
    const topics = new Set(), used = new Set();
    for (const p of phrases) {
      const at = line.indexOf(" " + p.w + (p.any ? "" : " "));
      if (at < 0) continue;
      const first = line.slice(0, at).split(" ").filter(Boolean).length;
      const spots = Array.from({ length: p.size }, (_, i) => first + i);
      if (spots.every(i => used.has(i))) continue; // already part of a longer phrase
      topics.add(p.topic);
      spots.forEach(i => used.add(i));
    }
    let unknown = 0, guessed = false;
    words.forEach((word, i) => {
      if (used.has(i)) return;
      let found = single.get(word);
      if (!found && common.has(word)) return;
      if (!found && /^[a-z]{5,}$/.test(word)) {
        const allowed = word.length > 7 ? 2 : 1;
        let best = allowed + 1;
        for (const [w, t] of single) {
          if (w.length < 5 || w[0] !== word[0] || Math.abs(w.length - word.length) > allowed) continue;
          const n = distance(word, w);
          if (n < best) { best = n; found = t; guessed = true; }
        }
      }
      if (found) { found.forEach(t => topics.add(t)); used.add(i); }
      else unknown++;
    });
    return { topics, unknown, guessed, known: used.size, words };
  }

  const examTopics = new Set(["neet", "jee", "cuet", "nursing", "foundation", "prefoundation", "board", "advanced", "course"]);

  function best(topics) {
    let top = null;
    for (const a of answers.values()) for (const rule of a.when) {
      const need = rule.split("+");
      if (!need.every(t => topics.has(t))) continue;
      const weights = need.reduce((n, t) => n + (t === "course" ? 0.5 : examTopics.has(t) ? 2 : 3), 0);
      const score = need.length === 1 && a.weight ? a.weight : Math.max(weights, a.weight || 0) + need.length / 10;
      if (!top || score > top.score) top = { a, score, need };
    }
    return top;
  }

  // A question the person added to the FAQ page later, found by its own words
  function newFaq(words, lang) {
    const mine = words.filter(w => !common.has(w));
    if (!mine.length) return null;
    let top = null;
    for (const f of faqs[lang].concat(faqs[lang === "hi" ? "en" : "hi"])) {
      if (f.linked) continue;
      const theirs = new Set(clean(f.q).split(" "));
      const share = mine.filter(w => theirs.has(w)).length / mine.length;
      if (share >= 0.6 && (!top || share > top.share)) top = { f, share };
    }
    return top && top.f;
  }

  function language(question) {
    if (/[\u0900-\u097f]/.test(question)) return "hi";
    const words = clean(question).split(" ");
    if (words.some(w => hinglish.has(w))) return "hi";
    return words.length > 2 ? "en" : pageHindi ? "hi" : "en"; // a word or two, such as "fees": the page's language
  }

  const faqAnswer = (a, lang) => (faqs[lang].find(f => f.q.includes(a.faq[lang === "hi" ? 1 : 0])) || {}).a;

  function reply(a, lang) {
    if (a.gap) return { text: T[lang].none, contact: true, more: a.more || [] };
    const text = a.faq ? faqAnswer(a, lang) : a[lang];
    if (!text) return { text: T[lang].none, contact: true, more: [] };
    return { text, links: a.links, contact: a.contact, more: a.more || [] };
  }

  function answer(question) {
    const lang = language(question);
    const { topics, unknown, guessed, known, words } = understand(question);
    const first = best(topics);
    if (first && first.a.id === "distress") return { lang, secret: true, parts: [reply(first.a, lang)] };
    const extra = newFaq(words, lang);
    if (extra && (!first || unknown)) return { lang, parts: [{ text: extra.a, more: [] }] };
    // A general word such as "coaching" beside words we don't know is not enough for an answer
    if (!first || (first.score <= 1 && unknown) || (unknown > known && (guessed || unknown > 2))) return { lang, missed: true, parts: [{ text: T[lang].none, contact: true, more: ["courses", "admission"] }] };
    const parts = [reply(first.a, lang)];
    // Two questions in one, such as fees and address
    const rest = new Set([...topics].filter(t => !first.need.includes(t) && !examTopics.has(t)));
    const second = !first.a.gap && best(rest);
    if (second && second.score >= 3 && second.a !== first.a) parts.push(reply(second.a, lang));
    return { lang, weak: unknown > known, secret: first.a.private || topics.has("stress"), parts };
  }

  /* ---------- Loading, on the first opening ---------- */

  function readFaq(html) {
    return Array.from(new DOMParser().parseFromString(html, "text/html").querySelectorAll(".exam-section"), s => {
      const q = s.querySelector("h2"), p = Array.from(s.querySelectorAll("p"));
      if (!q || !p.length || s.querySelector("a") || /FAQ/.test(q.textContent)) return null;
      return { q: q.textContent.trim(), a: p.map(x => x.textContent.trim()).join("\n") };
    }).filter(Boolean);
  }

  let loading;
  function load() {
    const page = name => fetch(name, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(name); return r.text(); });
    const script = new Promise((done, fail) => {
      if (window.VERCHAS_ASSISTANT) return done();
      const s = document.createElement("script");
      s.src = "assistant-data.js" + VERSION;
      s.onload = done;
      s.onerror = () => { s.remove(); fail(new Error("DATA_NOT_LOADED")); };
      document.head.appendChild(s);
    });
    return loading = loading || Promise.all([page("faq.html"), page("faq-hindi.html"), script]).then(([en, hi]) => {
      prepare(window.VERCHAS_ASSISTANT);
      faqs = { en: readFaq(en), hi: readFaq(hi) };
      for (const a of answers.values()) if (a.faq) ["en", "hi"].forEach((l, i) =>
        faqs[l].forEach(f => { if (f.q.includes(a.faq[i])) f.linked = true; }));
      // Two FAQ questions that the NEET and IIT-JEE answers already cover
      [["en", /provide (NEET|IIT-JEE) coaching/], ["hi", /\((NEET|IIT-JEE)\) की कोचिंग/]].forEach(([l, r]) =>
        faqs[l].forEach(f => { if (r.test(f.q)) f.linked = true; }));
    }).catch(e => { loading = null; throw e; });
  }

  /* ---------- Chat window ---------- */

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const FACE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.500v4M5 15.500v5M27 15.500v5"/><circle cx="16" cy="3.500" r="1.300" fill="currentColor"/><path d="M11 7.500h10a3.500 3.500 0 0 1 3.500 3.500v9a3.500 3.500 0 0 1-3.500 3.500h-4.500L11.500 28v-4.500H11A3.500 3.500 0 0 1 7.500 20v-9A3.500 3.500 0 0 1 11 7.500z"/><circle cx="12.700" cy="14" r="1.500" fill="currentColor" stroke="none"/><circle cx="19.300" cy="14" r="1.500" fill="currentColor" stroke="none"/><path d="M12.500 18.300c2 1.700 5 1.700 7 0"/></svg>';

  let asked = [], name = "", waitingForName = false;
  try {
    const kept = JSON.parse(localStorage.getItem(STORE)) || {};
    if (Date.now() - kept.at < KEEP_DAYS * 864e5) {
      asked = Array.isArray(kept.asked) ? kept.asked : [];
      name = typeof kept.name === "string" ? kept.name : "";
    } else localStorage.removeItem(STORE);
  } catch (e) { /* storage is off: the chat works, but is not remembered */ }

  function save() {
    asked = asked.slice(-30);
    try {
      if (asked.length || name) localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), name, asked }));
      else localStorage.removeItem(STORE);
    } catch (e) { /* storage is off */ }
  }

  const withName = text => text.replace("{name}", name);
  const TEACHERS = new Set(["ambrish", "satish", "nikhil", "otherteacher"]); // also first names of students

  // A name is one to three words that are not part of a question
  function readName(text) {
    const words = text.trim().replace(/[.!।,]+$/, "").split(/\s+/);
    if (words.length > 3 || text.length > 40 || !words.every(w => /^[\p{L}\p{M}.]+$/u.test(w))) return "";
    if (words.some(w => common.has(clean(w)) || hinglish.has(clean(w)))) return "";
    const { topics, guessed } = understand(text);
    if (!guessed && [...topics].some(t => !TEACHERS.has(t))) return "";
    return words.map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
  }

  // "My name is Riya", "mera naam Riya hai, fees kitni hai": the name, and the rest as a question
  function introduction(text) {
    const m = /^(?:(?:hi|hii|hello|hey|namaste|नमस्ते)[\s,!]+)?(?:my name is|mera naam|mera nam|मेरा नाम)\s+(.+?)(?:\s+(?:hai|he|h|है))?(?:\s*[,.।!]\s*|\s+(?:aur|and|और)\s+|\s*$)(.*)$/i.exec(text);
    const found = m && readName(m[1]);
    return found ? { found, rest: m[2].trim() } : null;
  }
  const asksOwnName = text => /\bmy name\b.*\?|what(?:'s| is|s) my name|mera naa?m (?:kya|batao|yaad|bolo)|मेरा नाम (?:क्या|बताओ|बताइए|याद)/i.test(text);

  let button, tag, panel, list, input;

  function link(label, href) {
    const kind = /^rankers:(.+)/.exec(href);
    const here = kind && document.querySelector('[data-rankers="' + kind[1] + '"]');
    if (here) {
      const b = el("button", "va-link", label);
      b.type = "button";
      b.addEventListener("click", () => { close(); here.click(); });
      return b;
    }
    const home = pageHindi ? "hindi.html" : "index.html";
    let to = href;
    if (kind) to = home;
    else if (href[0] === "#") to = document.querySelector(href) ? href : home + href;
    else if (pageHindi && /-information\.html$/.test(href)) to = href + "?lang=hi";
    else if (pageHindi && /^(career-guidance-cell|privacy-policy)\.html$/.test(href)) to = href.replace(".html", "-hindi.html");
    const a = el("a", "va-link", label);
    a.href = to;
    if (/^https?:|\.pdf$/.test(to)) { a.target = "_blank"; a.rel = "noopener"; }
    if (to[0] === "#") a.addEventListener("click", () => close());
    return a;
  }

  function contacts(lang, question) {
    const text = question ? "Question from the website: " + question : "I want to enquire about admission at Verchas Academy";
    // The same round symbols as the Call and WhatsApp buttons of the website (WhatsApp without its thin outer line)
    const symbol = (label, href, picture) => {
      const a = link("", href), img = el("img");
      a.className = "va-symbol";
      a.title = label;
      a.setAttribute("aria-label", label);
      img.src = picture;
      img.alt = "";
      a.append(img);
      return a;
    };
    const chat = symbol(question ? T[lang].ask : T[lang].whatsapp, "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "whatsapp-chat.webp");
    const call = symbol(T[lang].call, "tel:" + PHONE, "call.webp");
    return question ? [chat, call] : [call, chat]; // the question is already written in WhatsApp
  }

  function row(className, items) {
    const r = el("div", className);
    r.append(...items);
    return r;
  }

  function chips(ids, lang) {
    return ids.map(id => answers.get(id)).filter(a => a && a.label).map(a => {
      const b = el("button", "va-chip", a.label[lang === "hi" ? 1 : 0]);
      b.type = "button";
      b.addEventListener("click", () => ask({ id: a.id, lang }));
      return b;
    });
  }

  function say(text, who) {
    const m = el("div", "va-msg va-" + who, text);
    m.dir = "auto";
    list.append(m);
    return m;
  }

  // One question and its answer. The question is typed text, or the id of a tapped button.
  function show(item) {
    list.querySelectorAll(".va-chips").forEach(c => c.remove());
    const picked = item.id && answers.get(item.id);
    const question = picked ? picked.label[item.lang === "hi" ? 1 : 0] : item.text;
    const mine = say(question, "me");
    const r = picked ? { lang: item.lang, secret: picked.private, parts: [reply(picked, item.lang)] } : answer(question);
    if (r.weak) r.parts[0].text = T[r.lang].weak + "\n" + r.parts[0].text;
    r.parts.forEach((p, i) => {
      const box = say(p.text, "bot");
      box.lang = r.lang;
      const last = i === r.parts.length - 1;
      const links = (p.links || []).map(l => link(l[r.lang === "hi" ? 1 : 0], l[2]));
      if ((p.contact || r.weak) && (last || !r.parts[r.parts.length - 1].contact)) links.push(...contacts(r.lang, r.missed || r.weak || p.text === T[r.lang].none ? question : ""));
      if (links.length) box.append(row("va-links", links));
    });
    const next = chips([...new Set(r.parts.flatMap(p => p.more))].filter(id => id !== item.id).slice(0, 4), r.lang);
    if (next.length) list.append(row("va-chips", next));
    return { mine, secret: r.secret };
  }

  const scrollTo = m => { list.scrollTop += m.getBoundingClientRect().top - list.getBoundingClientRect().top - 12; };

  function failed() {
    say(ui.wrong, "bot").append(row("va-links", contacts(pageHindi ? "hi" : "en")));
    list.scrollTop = list.scrollHeight;
  }

  const talk = (question, text) => {
    list.querySelectorAll(".va-chips").forEach(c => c.remove());
    const mine = say(question, "me");
    const box = say(text, "bot");
    scrollTo(mine);
    return box;
  };

  /* ---------- A student's result from VeraERP (the same service as result.html) ---------- */

  const RESULTS = "https://vera.runasp.net/api/results";
  let finding = null; // while asking: { lang, name, mobile }

  const digits = text => text.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966);
  const NUMBER = /(?:\+?\s?91[\s-]?|\b0)?((?:\d[\s-]?){9}\d)(?!\d)/;
  const readMobile = text => {
    const all = digits(text).replace(/\D/g, ""), m = /^(?:0|91)?([5-9]\d{9})$/.exec(all);
    return m ? m[1] : "";
  };
  const hasNumber = text => (digits(text).match(/\d/g) || []).length >= 8; // never kept in the browser

  // The student's name from "Riya Singh", "naam Riya Singh hai" or "My name is Riya Singh"
  function studentName(text) {
    const words = text.replace(NUMBER, " ")
      .replace(/\b(?:student'?s?|my|mera|meri|mere|uska|name|naa?m|is|hai|he|h|ka|aur|and|mobile|phone|number|no|nu?mbar)\b/gi, " ")
      .replace(/(^|\s)(?:मेरा|छात्र|का|नाम|है|और|मोबाइल|फोन|नंबर)(?=\s|$)/g, " ")
      .replace(/[^\p{L}\p{M}\s.]/gu, " ").trim().split(/\s+/).filter(Boolean);
    if (!words.length || words.length > 5) return "";
    const { topics, guessed } = understand(words.join(" "));
    if (!guessed && [...topics].some(t => !TEACHERS.has(t))) return "";
    return words.some(w => common.has(clean(w)) || hinglish.has(clean(w))) ? "" : words.join(" ");
  }

  // The first name must match, and every word of the shorter name must be in the longer one. One typing mistake is allowed in a long word.
  function sameName(typed, real) {
    const parts = n => clean(n.replace(/\./g, " ")).split(" ").filter(w => w && !/^(mr|ms|miss|mrs|km|ku|kumari|md|mohd|mohammad|mohammed)$/.test(w));
    const a = parts(typed), b = parts(real);
    if (!a.length || !b.length) return false;
    if (a.join("") === b.join("")) return true;
    const same = (x, y, size = 4) => x === y || (Math.min(x.length, y.length) >= size && x[0] === y[0] && distance(x, y) < 2);
    const [short, long] = a.length <= b.length ? [a, b] : [b, a];
    return same(a[0], b[0], 5) && short.every(x => long.some(y => same(x, y)));
  }

  // Every test in the Results menu, newest first: Rankers from rankers-results.txt, the others from the home page
  async function tests() {
    const text = (url, o) => fetch(url, o).then(r => { if (!r.ok) throw new Error(url); return r.text(); });
    const [rankers, home] = await Promise.all([text("rankers-results.txt", { cache: "no-cache" }), text("index.html")]);
    const names = [...new Set(rankers.split(/\r?\n/).map(s => s.trim().toUpperCase()).filter(s => /^[A-Z]+-\d+$/.test(s)))]
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map(n => "Rankers " + n);
    const menu = [...new Set(Array.from(home.matchAll(/result\.html\?sheet=([^"&]+)/g), m => decodeURIComponent(m[1])))];
    return [...names, ...menu.filter(n => n !== "Misc"), ...menu.filter(n => n === "Misc")];
  }

  async function fetchResult(sheet, mobile) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
    try {
      const res = await fetch(RESULTS + "?sheetName=" + encodeURIComponent(sheet) + "&mobile=" + mobile, { headers: { Accept: "application/json" }, signal: stop.signal });
      if (res.status >= 500 || res.status === 429) throw new Error("NOT_LOADED");
      const found = await res.json();
      return !res.ok || found.error || !found.name ? null : { ...found, sheet };
    } finally { clearTimeout(timer); }
  }

  const testName = (sheet, t) => sheet === "Misc" ? t.scholarship : t.test.replace("{name}", t === T.hi ? sheet.replace("Minor", "माइनर") : sheet);

  // Marks come as "540/720 (Physics - 120/180, Chemistry - 130/180)", "ABSENT" or only a total
  function resultCard(found, lang) {
    const t = T[lang], box = say("", "bot"), marks = String(found.marks == null ? "" : found.marks).trim();
    box.classList.add("va-result");
    box.append(el("strong", "", testName(found.sheet, t)), el("div", "", t.student + ": " + found.name));
    if (found.batch) box.append(el("div", "", t.batch + ": " + found.batch));
    const m = /^([^(]*)\((.*)\)\s*$/.exec(marks);
    const line = (cells, cls, tag) => { const tr = el("tr", cls); tr.append(...cells.map(c => el(tag || "td", "", c))); return tr; };
    if (m) {
      const table = el("table");
      table.append(line([t.subject, t.marks], "", "th"));
      for (const part of m[2].split(",")) {
        const p = /^(.*?)\s*-\s*(-?[\d.]+(?:\/[\d.]+)?|[^-]+)$/.exec(part.trim());
        if (p) table.append(line([p[1].trim(), p[2].trim()]));
      }
      if (m[1].trim()) table.append(line([t.total, m[1].trim()], "va-total"));
      box.append(table);
    } else box.append(el("div", "", t.marks + ": " + (/^absent$/i.test(marks) ? t.absent : marks || "-")));
    if ([1, 2, 3].includes(Number(found.rank))) box.append(el("div", "va-rank", "🏆 " + t.rank.replace("{n}", found.rank)));
    return box;
  }

  function chip(label, act) {
    const b = el("button", "va-chip", label);
    b.type = "button";
    b.addEventListener("click", act);
    return b;
  }

  function otherTests(all, shown, lang) {
    list.querySelectorAll(".va-chips, .va-more").forEach(c => c.remove());
    const rest = all.filter(f => f !== shown);
    if (!rest.length) return;
    say(T[lang].resMore, "bot").classList.add("va-more");
    list.append(row("va-chips", rest.map(f => chip(testName(f.sheet, T[lang]), () => {
      list.querySelectorAll(".va-chips, .va-more").forEach(c => c.remove());
      const box = resultCard(f, lang);
      otherTests(all, f, lang);
      scrollTo(box);
    }))));
  }

  // Asks for what is still missing, then shows the result. "shown" is what appears as the visitor's message.
  async function findResult(shown) {
    const f = finding, t = T[f.lang];
    if (!f.name) {
      talk(shown, t.resName).lang = f.lang;
      if (name) list.append(row("va-chips", [chip(name, () => { f.name = name; findResult(name); })]));
      return;
    }
    if (!f.mobile) { talk(shown, t.resMobile).lang = f.lang; return; }
    finding = null;
    const wait = talk(shown, t.resWait);
    wait.lang = f.lang;
    let all = [], problem = false;
    try {
      const got = await Promise.allSettled((await tests()).map(sheet => fetchResult(sheet, f.mobile)));
      problem = got.some(g => g.status === "rejected");
      all = got.map(g => g.value).filter(v => v && sameName(f.name, String(v.name)));
    } catch (e) { problem = true; }
    if (!wait.isConnected) return; // the chat was cleared meanwhile
    if (!all.length) {
      wait.textContent = problem ? t.resFail : t.resNone;
      wait.append(row("va-links", contacts(f.lang)));
      list.append(row("va-chips", [chip(t.again, () => { finding = { lang: f.lang }; findResult(t.again); })]));
      return;
    }
    wait.remove();
    const box = resultCard(all[0], f.lang);
    otherTests(all, all[0], f.lang);
    scrollTo(box.previousElementSibling || box);
  }

  // True when the message belongs to finding a result
  function resultStep(item) {
    const hidden = text => digits(text).replace(NUMBER, m => "•••••• " + m.replace(/\D/g, "").slice(-4));
    const picked = item.id === "results";
    const topics = item.text ? understand(item.text).topics : new Set();
    const wants = picked || (item.text && (best(topics) || { a: {} }).a.id === "results");
    if (!finding && !wants) return false;
    const text = item.text || "", number = (digits(text).match(NUMBER) || [""])[0], mobile = readMobile(number);
    if (!finding || wants) {
      finding = { lang: item.lang || language(text), name: "", mobile };
      const said = /(?:\bname(?: is)?|\bnaa?m|नाम)\s*[:=-]?\s+([\p{L}\p{M} .]+)/iu.exec(text);
      if (said) finding.name = studentName(said[1]);
    } else if (!finding.name) {
      finding.name = studentName(text);
      if (mobile) finding.mobile = mobile;
      if (!finding.name && !mobile) { finding = null; return false; } // another question
    } else if (mobile) finding.mobile = mobile;
    else if (/\d/.test(digits(text))) { talk(hidden(text), T[finding.lang].resBadMobile).lang = finding.lang; return true; }
    else {
      const corrected = studentName(text);
      if (!corrected) { finding = null; return false; }
      finding.name = corrected;
    }
    findResult(picked ? answers.get("results").label[item.lang === "hi" ? 1 : 0] : hidden(text));
    return true;
  }

  async function ask(item) {
    try { await load(); } catch (e) { return failed(); }
    const distress = item.text && understand(item.text).topics.has("distress");
    if (distress || waitingForName) finding = null;
    if (!distress && !waitingForName && resultStep(item)) return;
    if (item.text && !distress) {
      const t = T[language(item.text)], intro = introduction(item.text);
      const plain = waitingForName && readName(item.text);
      waitingForName = false;
      if (intro || plain) {
        name = plain || intro.found;
        save();
        talk(item.text, withName(plain ? ui.nice : t.nice));
        if (intro && intro.rest) await ask({ text: intro.rest });
        else list.append(row("va-chips", chips(STARTERS.slice(0, 4), pageHindi ? "hi" : "en")));
        return;
      }
      if (asksOwnName(item.text)) return talk(item.text, name ? withName(t.yourName) : t.noName);
    }
    waitingForName = false;
    const { mine, secret } = show(item);
    if (!secret && !(item.text && hasNumber(item.text))) { asked.push(item); save(); }
    scrollTo(mine);
  }

  function nameChip() {
    const b = el("button", "va-chip", ui.nameChip);
    b.type = "button";
    b.addEventListener("click", () => {
      talk(ui.nameChip, ui.askName);
      finding = null;
      waitingForName = true;
      input.focus({ preventScroll: true });
    });
    return b;
  }

  async function start() {
    list.replaceChildren();
    waitingForName = false;
    finding = null;
    say(name ? withName(ui.back) : ui.hello, "bot");
    try { await load(); } catch (e) { return failed(); }
    if (list.querySelector(".va-me")) return;
    list.append(row("va-chips", [...chips(STARTERS, pageHindi ? "hi" : "en"), ...(name ? [] : [nameChip()])]));
    let last;
    for (const item of asked) if (item && (item.text || (answers.get(item.id) || {}).label)) last = show(item).mine;
    if (last) scrollTo(last);
  }

  // On phones the window fills the space above the keyboard
  const phone = window.matchMedia("(max-width: 768px)");
  function fit() {
    const v = window.visualViewport;
    if (!v || !panel) return;
    panel.style.height = phone.matches && !panel.hidden ? v.height + "px" : "";
    panel.style.top = phone.matches && !panel.hidden ? v.offsetTop + "px" : "";
  }

  function build() {
    panel = el("div", "va-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", ui.title);
    const head = el("div", "va-head");
    const face = el("span", "va-face");
    face.innerHTML = FACE;
    const names = el("div", "va-names");
    names.append(el("strong", "", ui.title), el("span", "", ui.sub));
    const clear = el("button", "va-clear", ui.clear);
    clear.type = "button";
    clear.addEventListener("click", () => { // on a shared phone nothing stays behind
      asked = [];
      name = "";
      save();
      start();
    });
    const shut = el("button", "va-close", "×");
    shut.type = "button";
    shut.setAttribute("aria-label", ui.close);
    shut.addEventListener("click", () => close());
    head.append(face, names, clear, shut);

    list = el("div", "va-list");
    list.setAttribute("role", "log");
    list.setAttribute("aria-live", "polite");
    list.tabIndex = 0;

    const form = el("form", "va-form");
    input = el("input");
    input.type = "text";
    input.maxLength = 300;
    input.autocomplete = "off";
    input.enterKeyHint = "send";
    input.placeholder = ui.input;
    input.setAttribute("aria-label", ui.input);
    const send = el("button", "va-send");
    send.type = "submit";
    send.setAttribute("aria-label", ui.send);
    send.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
    form.append(input, send);
    form.addEventListener("submit", e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      ask({ text });
    });
    panel.append(head, list, form);
    // The page closes its menus on outside clicks; keep those handlers away from the chat
    panel.addEventListener("click", e => e.stopPropagation());
    panel.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    document.body.append(panel);
    if (window.visualViewport) ["resize", "scroll"].forEach(n => visualViewport.addEventListener(n, fit));
    phone.addEventListener("change", fit);
    start();
  }

  function open() {
    if (!panel) build();
    showTag(false);
    panel.hidden = false;
    document.documentElement.classList.add("va-open");
    button.setAttribute("aria-expanded", "true");
    fit();
    (phone.matches ? panel.querySelector(".va-close") : input).focus({ preventScroll: true });
  }

  function close() {
    panel.hidden = true;
    document.documentElement.classList.remove("va-open");
    button.setAttribute("aria-expanded", "false");
    fit();
    button.focus({ preventScroll: true });
  }

  function begin() {
    // The styles are in this file, so the button never waits for another download
    const css = el("style", "", STYLES);
    document.head.append(css);
    button = el("button", "va-button" + (document.querySelector(".scroll-to-top") ? " va-above" : ""));
    button.type = "button";
    button.innerHTML = FACE;
    button.append(el("span", "va-name", ui.title));
    const bar = document.querySelector(".m-tab"); // the phone bottom bar of the home pages
    if (bar) button.classList.add("va-bar");
    button.setAttribute("aria-label", ui.open);
    button.setAttribute("aria-expanded", "false");
    button.title = ui.open;
    button.addEventListener("click", () => chatOpen() ? close() : open());
    document.body.append(button);
    // The bubble beside the button: pops up, goes away and comes back, but not while the chat is open
    tag = el("span", "va-tag" + (button.classList.contains("va-above") ? " va-above" : ""), ui.tag);
    if (bar) tag.classList.add("va-bar");
    tag.setAttribute("aria-hidden", "true"); // screen readers have the button's own name
    tag.addEventListener("click", () => button.click());
    document.body.append(tag);
    setTimeout(popUp, 2500);
  }

  const SHOWN = 6000, AWAY = 10000; // milliseconds
  const chatOpen = () => panel && !panel.hidden;
  const showTag = on => [tag, button].forEach(e => e.classList.toggle("va-pop", on));
  function popUp() {
    if (!chatOpen() && !document.hidden) showTag(true);
    setTimeout(() => { showTag(false); setTimeout(popUp, AWAY); }, SHOWN);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin); else begin();

  window.verchasAssistantTest = async q => { await load(); return answer(q); };
})();
