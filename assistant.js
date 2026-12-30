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
      near: "I did not fully understand. Did you mean one of these? You can also send the question to our team.",
      clockTime: "It is {t} now (India time).", clockToday: "Today is {d}.", clockTomorrow: "Tomorrow is {d}.", clockYesterday: "Yesterday was {d}.", clockAfter: "The day after tomorrow is {d}.",
      weak: "I'm not sure I understood fully. This is the closest answer on our website:",
      wrong: "Something did not load. Please check your internet connection, or call or WhatsApp us.",
      resName: "Please type the student's name and mobile number together, as given at the academy. For example: Riya Singh 98XXXXXXXX. The number is used only to find the result and is not kept in this chat.",
      resMobile: "{who}: now type the 10-digit mobile number given at the academy. It is used only to find the result and is not kept in this chat.",
      resWho: "Now type the student's name, as given at the academy.",
      resBadMobile: "That does not look like a 10-digit mobile number. Please type it again.",
      resWait: "Looking for the result…",
      resNone: "I could not find a result for {who} with this mobile number. Please check both and try again, or ask our team.",
      resFail: "The results could not be loaded just now. Please try again in a little while, or ask our team.",
      resNotIn: "There is no result for {who} in this test: {test}. These results are available:",
      resMore: "Tap a test to see its result:", again: "Try Again",
      next: "The next Rankers test is {test}.", nextFull: "The next Full Test of the Rankers series is {test}.", isOn: "Rankers {test} is on this date:", wasOn: "Rankers {test} has already been held.", lastIs: "The last Rankers test is {test}.",
      over: "All tests in the Rankers schedule are over. The last one was {test}.", minorAsk: "For the dates of Minor and Major Tests, please ask our team.",
      list: "Rankers tests still to come (each 1:00 PM - 4:00 PM):", date: "Date", time: "Time", today: "today", tomorrow: "tomorrow", physics: "Physics", chemistry: "Chemistry", biology: "Biology",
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
      near: "मैं सवाल पूरा नहीं समझ पाई। क्या आप इनमें से कुछ पूछना चाहते हैं? सवाल हमारी टीम को भी भेज सकते हैं।",
      clockTime: "अभी {t} हुए हैं (भारतीय समय)।", clockToday: "आज {d} है।", clockTomorrow: "कल {d} है।", clockYesterday: "कल {d} था।", clockAfter: "परसों {d} है।",
      weak: "शायद सवाल पूरा समझ नहीं आया। हमारी वेबसाइट पर इससे मिलता-जुलता जवाब यह है:",
      wrong: "कुछ लोड नहीं हो सका। कृपया इंटरनेट जाँचें, या हमें कॉल या WhatsApp करें।",
      resName: "छात्र का नाम और मोबाइल नंबर एक साथ लिखें, जैसा अकेडमी में दिया गया है। जैसे: Riya Singh 98XXXXXXXX। नंबर सिर्फ रिजल्ट खोजने के काम आता है और इस चैट में नहीं रखा जाता।",
      resWho: "अब छात्र का नाम लिखें, जैसा अकेडमी में दिया गया है।",
      resMobile: "{who}: अब अकेडमी में दिया गया 10 अंकों का मोबाइल नंबर लिखें। यह सिर्फ रिजल्ट खोजने के काम आता है और इस चैट में नहीं रखा जाता।",
      resBadMobile: "यह 10 अंकों का मोबाइल नंबर नहीं लगता। कृपया दोबारा लिखें।",
      resWait: "रिजल्ट खोजा जा रहा है…",
      resNone: "{who} के नाम और इस मोबाइल नंबर से कोई रिजल्ट नहीं मिला। कृपया दोनों जाँचकर दोबारा कोशिश करें, या हमारी टीम से पूछें।",
      resFail: "अभी रिजल्ट लोड नहीं हो सका। कृपया थोड़ी देर बाद कोशिश करें, या हमारी टीम से पूछें।",
      resNotIn: "{who} का इस टेस्ट में रिजल्ट नहीं मिला: {test}। ये रिजल्ट उपलब्ध हैं:",
      resMore: "रिजल्ट देखने के लिए टेस्ट चुनें:", again: "दोबारा कोशिश करें",
      next: "रैंकर्स का अगला टेस्ट {test} है।", nextFull: "रैंकर्स सीरीज़ का अगला फुल टेस्ट {test} है।", isOn: "रैंकर्स {test} इस तारीख को है:", wasOn: "रैंकर्स {test} हो चुका है।", lastIs: "रैंकर्स का आखिरी टेस्ट {test} है।",
      over: "रैंकर्स शेड्यूल के सभी टेस्ट हो चुके हैं। आखिरी टेस्ट {test} था।", minorAsk: "माइनर और मेजर टेस्ट की तारीख के लिए हमारी टीम से पूछें।",
      list: "रैंकर्स के आने वाले टेस्ट (हर टेस्ट दोपहर 1:00 से 4:00 बजे):", date: "तारीख", time: "समय", today: "आज", tomorrow: "कल", physics: "भौतिकी (Physics)", chemistry: "रसायन (Chemistry)", biology: "जीव विज्ञान (Biology)",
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
.va-pair { display: inline-flex; gap: 10px; } /* Call and WhatsApp stay side by side */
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

  // How a word sounds: "achhe" and "ache", "phis" and "fis" are the same
  const sound = w => w.replace(/ph/g, "f").replace(/aa/g, "a").replace(/ee|ie|y$/g, "i").replace(/oo|ou/g, "u").replace(/w/g, "v").replace(/z/g, "j").replace(/ck|q/g, "k").replace(/x/g, "ks")
    .replace(/c(?!h)/g, "k").replace(/([b-df-hj-np-tv-z])h/g, "$1").replace(/ai|ay|ei|ey/g, "e").replace(/au/g, "o").replace(/(.)\1+/g, "$1");
  const bones = w => sound(w).replace(/[aeiou]/g, "").replace(/j/g, w.includes("z") ? "s" : "j"); // "ktni" and "kitni"

  let data, common, hinglish, single, phrases, together, spelled, sounds, skeletons, answers, faqs;

  // The question with the usual spelling of each word. "guessed" holds the words that were found by their sound only.
  function tidy(question) {
    const guessed = new Set();
    const text = question
      .replace(/(\d)\s*%/g, "$1 percent ").replace(/%/g, " percent ")
      .replace(/\b(k[iy]?t?n[aei]|mobile|mob|phone|whats ?app|wp|contact|sir ka|apna|aapka) (?:no|num|nmbr)\b\.?/gi, "$1 number").replace(/\bno\.? (do|dedo|dena|dijiye|bhejo|chahiye|kya|milega|kat\w*)\b/gi, "number $1")
      .replace(/\bke bad\b/gi, "ke baad").replace(/\bwhats app\b/gi, "whatsapp")
      .replace(/[a-z]+/gi, word => {
        const w = word.toLowerCase();
        if (spelled.has(w)) return spelled.get(w);
        if (w.length < 3 || known(w)) return word;
        const s = sounds.get(sound(w)) || (w.length > 3 && !/[aeiou].*[aeiou]/.test(w) && bones(w).length > 2 && skeletons.get(bones(w)));
        if (!s) return word;
        guessed.add(s);
        return s;
      });
    return { text, guessed };
  }
  const known = w => single.has(w) || common.has(w) || hinglish.has(w);

  function prepare(raw) {
    data = raw;
    common = new Set(clean(raw.common).split(" "));
    spelled = new Map(Object.entries(raw.spellings).flatMap(([w, list]) => list.split(" ").map(x => [x, w])));
    const usual = text => text.split(" ").map(w => spelled.get(w) || w).join(" ");
    for (const w of [...common]) common.add(usual(w));
    Object.keys(raw.spellings).forEach(w => { if (hinglishOnly.has(w)) common.add(w); });
    hinglish = new Set(raw.hinglish.split(" "));
    single = new Map();
    phrases = [];
    for (const [topic, words] of Object.entries(raw.words)) for (const word of words) {
      const any = word.endsWith("*"), w = usual(clean(word));
      if (any || w.includes(" ")) phrases.push({ topic, w, any, size: w.split(" ").length });
      else single.set(w, (single.get(w) || []).concat(topic));
    }
    phrases.sort((a, b) => b.size - a.size);
    together = Object.entries(raw.together).flatMap(([topic, rules]) => rules.map(rule => ({ topic, sets: rule.split(" & ").map(x => new Set(x.split("/").flatMap(w => [w, usual(w)]))) })));
    sounds = new Map();
    skeletons = new Map();
    for (const w of [...single.keys(), ...Object.keys(raw.spellings), ...common, ...hinglish]) {
      if (!/^[a-z]{3,}$/.test(w)) continue;
      if (!sounds.has(sound(w))) sounds.set(sound(w), spelled.get(w) || w);
      if (w.length > 3 && bones(w).length > 2 && !skeletons.has(bones(w))) skeletons.set(bones(w), spelled.get(w) || w);
    }
    answers = new Map(raw.answers.map(a => [a.id, a]));
  }

  // Words of "spellings" that carry no topic
  const hinglishOnly = new Set("hai hain kya kab kahan kaise kitna kitni kitne kaun kaunsa nahi karna karte kar karo kare karwana karke sakte chahiye batao bhejo mujhe mera aapka aap yahan wahan aur bhi raha rahi rahe hoga hota hoti milegi milega milta milti lena liye baad baje din saal bahut pehle samajh dobara matlab kyun pata question questions exam preparation taiyari bachche padh class classes number".split(" "));

  // Which topics a question is about, and how many of its words were not understood
  function understand(question) {
    const tidied = tidy(question), words = clean(tidied.text).split(" ").filter(Boolean);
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
    for (const t of together) {
      const spots = t.sets.map(set => words.findIndex(w => set.has(w)));
      if (spots.includes(-1)) continue;
      topics.add(t.topic);
      spots.forEach(i => { if (!single.has(words[i])) used.add(i); }); // "neet" in "neet kab" still counts as itself
    }
    let unknown = 0, guessed = false;
    const sure = new Set(topics);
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
          if (n < best && (word.length > 5 ? distance(bones(w), bones(word)) < 2 : bones(w) === bones(word))) { best = n; found = t; guessed = true; }
        }
      }
      if (found) { found.forEach(t => { topics.add(t); if (!guessed && !tidied.guessed.has(word)) sure.add(t); }); used.add(i); }
      else if (!/^\d+$/.test(word)) unknown++;
    });
    return { topics, unknown, guessed: guessed || topics.size > sure.size, sure, known: used.size, words, text: tidied.text };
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
    const words = clean(tidy(question).text).split(" ");
    if (words.some(w => hinglish.has(w))) return "hi";
    return words.length > 2 ? "en" : pageHindi ? "hi" : "en"; // a word or two, such as "fees": the page's language
  }

  const faqAnswer = (a, lang) => (faqs[lang].find(f => f.q.includes(a.faq[lang === "hi" ? 1 : 0])) || {}).a;

  function reply(a, lang) {
    if (a.exam) return examReply(...a.exam.split(" ").map((x, i) => i ? [x] : x), lang, "");
    if (a.gap) return { id: a.id, text: T[lang].none, contact: true, more: a.more || [] };
    const text = a.faq ? faqAnswer(a, lang) : a[lang];
    if (!text) return { text: T[lang].none, contact: true, more: [] };
    return { id: a.id, text, links: a.links, contact: a.contact, more: a.more || [] };
  }

  /* ---------- Exam facts of the course pages, from "exams" in assistant-data.js ---------- */

  const asks = (text, words) => new RegExp("(?:^|[^\\p{L}\\p{M}\\p{N}])(?:" + words + ")(?![\\p{L}\\p{M}\\p{N}])", "iu").test(text);

  function examReply(id, facets, lang, question) {
    const exam = data.exams[id], n = lang === "hi" ? 1 : 0, name = exam.name[n];
    const keys = [...new Set(facets.flatMap(f => exam[f] && Array.isArray(exam[f]) ? exam[f] : [f]))].filter(k => exam.facts[k]);
    if (exam.facts.cnet && keys.includes("questions") && !keys.includes("cnet") && asks(question, "cnet|abvmu")) keys.splice(keys.indexOf("questions"), 1, "cnet");
    const lines = keys.map(k => (keys.length > 1 ? "• " : "") + exam.facts[k][n]);
    if (facets.includes("syllabus") && exam.syllabus) {
      const t = T[lang], subject = { physics: t.physics, chemistry: t.chemistry, biology: t.biology, gk: lang === "hi" ? "सामान्य ज्ञान" : "General Knowledge", aptitude: "Nursing Aptitude", english: "English" };
      const words = { physics: "physics|फिजिक्स|भौतिकी", chemistry: "chemistry|केमिस्ट्री|रसायन", biology: "bio(?:logy)?|बायोलॉजी|जीव विज्ञान", gk: "gk|general knowledge", aptitude: "aptitude", english: "english" };
      const only = Object.keys(words).filter(s => asks(question, words[s]));
      const which = Object.keys(exam.syllabus).filter(x => asks(question, "cnet|abvmu|up") ? /CNET/.test(x) : asks(question, "aiims|एम्स") ? /AIIMS/.test(x) : true);
      for (const x of which) lines.push((lines.length ? "\n" : "") + x + ":", ...Object.entries(exam.syllabus[x]).filter(([s]) => !only.length || only.includes(s)).map(([s, list]) => "• " + subject[s] + ": " + list));
    }
    if (!lines.length) return null;
    const noted = exam.notes && keys.some(k => exam.notes[k]);
    const alone = keys.length === 1 && lines[0].includes(id === "jee" ? "JEE" : id === "advanced" ? "JEE Advanced" : id === "nursing" ? "BSc" : id.toUpperCase());
    return { text: (alone ? "" : name + "\n") + lines.join("\n") + (noted ? "\n\n" + exam.note[n] : ""), more: exam.more,
      id: id + ":" + (facets.includes("syllabus") ? "syllabus," : "") + keys, links: [...facets.map(f => exam.links && exam.links[f]).filter(Boolean), exam.page], exam: true };
  }

  function examAnswer(question, topics, lang, kept) {
    const text = digits(question).replace(/[.]/g, "").replace(/[-/]/g, " ");
    let exams = ["neet", "jee", "advanced", "cuet", "nursing"].filter(x => topics.has(x));
    if (topics.has("advanced") && !asks(text, "mains?|मेन")) exams = exams.filter(x => x !== "jee");
    if (!exams.length || ["rankers", "topper", "answerkey", "fee", "hostel", "demo", "teacher", "roadmedical", "roadengineer"].some(x => topics.has(x))) return null;
    let facets = kept || Object.keys(data.facets).filter(f => asks(text, data.facets[f]));
    if (facets.length > 1) facets = facets.filter(f => f !== "overview");
    // "NEET ki coaching online hai kya" is about the academy, not the exam
    if (asks(text, "coaching|class(?:es)?(?! ?1[0-2])|batch|padhate|teachers?|faculty|कोचिंग|कक्षाएँ|कक्षाएं") && !facets.some(f => ["eligibility", "pattern", "syllabus", "marking"].includes(f))) return null;
    if (facets.includes("eligibility") || facets.includes("pattern")) { // the whole list, unless something narrower was asked too
      const narrow = facets.filter(f => !["eligibility", "pattern"].includes(f));
      if (narrow.length && !facets.some(f => ["syllabus"].includes(f))) facets = narrow.filter(f => f !== "subjects").length ? narrow : facets;
    }
    const parts = exams.map(x => examReply(x, facets, lang, text)).filter(Boolean);
    return parts.length ? parts : null;
  }

  /* ---------- Dates and syllabus of the Rankers tests, from "schedule" in assistant-data.js ---------- */

  function testPlan(question, topics, lang) {
    const t = T[lang], has = words => new RegExp("(?:^|[^\\p{L}\\p{M}])(?:" + words + ")(?![\\p{L}\\p{M}])", "iu").test(question);
    if (["result", "topper", "answerkey", "fee", "admission", "neetdate"].some(x => topics.has(x))) return null;
    const all = data.schedule.map(([test, day, ...subjects]) => ({ test, day, subjects }));
    const now = new Date(Date.now() + 5.5 * 36e5).toISOString(); // the date and time in India
    const today = now.slice(0, 10), tomorrow = new Date(Date.parse(today) + 864e5).toISOString().slice(0, 10);
    const coming = all.filter(x => x.day + "T16:00" > now), last = all[all.length - 1];
    const named = testIn(question), other = has("minor|major|माइनर|मेजर"), full = has("full|फुल");
    const rankers = topics.has("rankers") || (named && /^Rankers/.test(named.sheet || named.start));
    if (other || !(rankers || topics.has("tests")) || [...topics].some(x => ["jee", "cuet", "nursing", "scholarship"].includes(x))) return null;
    const label = test => test.replace(/^FULL-/, "Full Test ");
    const date = day => new Date(day).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) +
      (day === today ? " (" + t.today + ")" : day === tomorrow ? " (" + t.tomorrow + ")" : "");
    const answerWith = (text, contact) => ({ id: "plan", text, contact, links: [["Test Schedule (PDF)", "टेस्ट शेड्यूल (PDF)", "Rankers.pdf"]], more: ["rankers", "results"] });
    const describe = (intro, x, contact) => answerWith([intro.replace("{test}", label(x.test)), t.date + ": " + date(x.day), t.time + ": 1:00 PM - 4:00 PM", "",
      ...["physics", "chemistry", "biology"].map((s, i) => t[s] + ": " + (x.subjects[i] || x.subjects[0])), ...(contact ? ["", t.minorAsk] : [])].join("\n"), contact);

    // One test by its date, "2 january"
    const months = ["jan(?:uary)?|जनवरी", "feb(?:ruary)?|फरवरी", "march|मार्च", "april|अप्रैल"].map(m => new RegExp("(?:^|\\D)(\\d{1,2})(?:st|nd|rd|th)? ?(?:" + m + ")", "i").exec(digits(question)));
    const month = months.findIndex(Boolean), dated = month >= 0 && all.find(x => x.day === "2027-0" + (month + 1) + "-" + months[month][1].padStart(2, "0"));
    if (dated) return describe(coming.includes(dated) ? t.isOn : t.wasOn, dated);

    // One test by its name, "XI-02" or "Full Test 3", or by its number in the series
    const m = /(?:rankers?|test|टेस्ट)\D{0,12}?0*(\d{1,2})(?!\d)|0*(\d{1,2})(?:st|nd|rd|th)\s*test/i.exec(digits(question));
    let one = named && named.sheet && all.find(x => "Rankers " + x.test === named.sheet);
    if (!one && rankers && !full && m) one = all[Number(m[1] || m[2]) - 1];
    if (one) return describe(coming.includes(one) ? t.isOn : t.wasOn, one);

    if (has("start|started|shuru|suru|begin|began|शुरू")) return null;
    const asksWhen = has("next|agl[aei]|upcoming|coming|aane ?wal[aei]|kab|when|dates?|tarikh|tareekh|(?:kis|kaun|kaunsa) din|day|today|tomorrow|aaj|kal|time|timing|baje|अगल[ाीे]|आने वाल[ाीे]|कब|तारीख|तारीखें|किस दिन|आज|कल|समय|बजे");
    if (rankers && has("schedule|time ?table|dates|all|list|sare|saare|sabhi|शेड्यूल|सभी|सारे|तारीखें|सूची")) {
      return answerWith(coming.length ? [t.list, ...coming.map(x => label(x.test) + ": " + date(x.day))].join("\n") : t.over.replace("{test}", label(last.test)));
    }
    if (rankers && has("last|final|aakhri|akhri|aakhiri|आखिरी|अंतिम")) return describe(coming.length ? t.lastIs : t.over, last);
    if (!asksWhen && !(rankers && full)) return null;
    if (!coming.length) return { ...answerWith(t.over.replace("{test}", label(last.test)) + (rankers ? "" : "\n" + t.minorAsk)), contact: true };
    const next = full ? coming.find(x => /^FULL/.test(x.test)) : coming[0];
    return describe(full ? t.nextFull : t.next, next, !rankers);
  }

  // "aaj kitni tarikh hai", "what time is it": from the visitor's clock, in India time
  function dateAndTime(text, topics, lang) {
    const other = [...topics].some(t => !["examdate", "timing", "fee", "officetime"].includes(t));
    if (other || asks(text, "exam|paper|test|class(?:es)?|coaching|office|batch|admission|form|khul\\w*|band|open|closed?|chhutti|holiday|last date|start|shuru|result")) return "";
    const day = asks(text, "kal|tomorrow|कल") ? (asks(text, "tha|thi|was|yesterday|था|थी") ? -1 : 1) : asks(text, "yesterday") ? -1 : asks(text, "parso|परसों") ? 2 : 0;
    const now = asks(text, "aaj|abhi|today|now|current|kal|tomorrow|yesterday|parso|आज|अभी|कल|परसों");
    const time = asks(text, "kitne baje|kitna baja|baj (?:raha|rahe|gaye)|what time is it|what(?:'s| is) the time|(?:abhi|current|now).*(?:time|samay)|time kya (?:hai|hua|ho raha)|(?:time|samay) (?:batao|kitna)|कितने बजे हैं|कितना बजा|बज (?:रहे|गए)|समय क्या (?:है|हुआ)|अभी.*समय");
    const date = asks(text, "tarikh|tareekh|tarik|date|तारीख") && (now || asks(text, "what(?:'s| is) the date|(?:tarikh|date) kya hai|kitni tarikh|कितनी तारीख|तारीख क्या है"));
    const weekday = asks(text, "(?:kaunsa|kaun|kya) (?:sa )?din|din (?:kaunsa|kya)|what day|which day|कौन ?सा दिन|क्या दिन") || (now && asks(text, "day|din|दिन|vaar|var|वार"));
    const month = asks(text, "(?:kaunsa|kaun sa|what|which) (?:month|mahina|year|saal)|कौन ?सा महीना");
    if (!time && !date && !weekday && !month) return "";
    const at = new Date(Date.now() + day * 864e5), show = o => at.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { timeZone: "Asia/Kolkata", ...o });
    const t = T[lang], which = day === 1 ? "clockTomorrow" : day === -1 ? "clockYesterday" : day === 2 ? "clockAfter" : "clockToday";
    if (time && !date && !weekday && !day) return t.clockTime.replace("{t}", show({ hour: "numeric", minute: "2-digit", hour12: true }).replace(/am|pm/i, x => x.toUpperCase()));
    return t[which].replace("{d}", show({ weekday: "long" }) + ", " + show({ day: "numeric", month: "long", year: "numeric" }));
  }

  let before = null; // the last question's exams and facts, for "aur JEE ka?" and "aur fees?"

  // A short follow-up takes what it leaves out from the question before it
  function follow(question, seen) {
    const examIds = Object.keys(data.exams), now = examIds.filter(x => seen.topics.has(x));
    const text = digits(seen.text), facets = Object.keys(data.facets).filter(f => asks(text, data.facets[f]));
    const joined = /^\s*(?:aur|or|and|और|phir|fir|uski|uska|uske|iski|iska|iske|unki|unka|उसकी|उसका|इसकी|इसका)(?=\s)/i.test(question);
    const short = seen.words.length < 6 && (joined || seen.words.filter(w => !common.has(w)).length < 3);
    let add = [];
    if (before && short) {
      if (now.length && !facets.length && before.facets.length && (joined || seen.words.length < 4) && [...seen.topics].every(t => examIds.includes(t))) add = ["facets"];
      else if (!now.length && before.exams.length && facets.length && !["rankers", "tests"].some(t => seen.topics.has(t))) add = ["exams"];
      else if (now.length && before.topics.includes("examdate") && [...seen.topics].every(t => examIds.includes(t))) add = ["date"];
      else if (joined && !now.length) add = ["topics"];
    }
    let topics = seen.topics;
    if (add[0] === "exams") topics = new Set([...topics, ...before.exams]);
    if (add[0] === "date") topics = new Set([...topics, "examdate"]);
    if (add[0] === "topics") {
      const both = new Set([...topics, ...before.topics]), rule = best(both);
      if (rule && rule.need.length > 1 && rule.need.some(t => topics.has(t)) && rule.need.some(t => !topics.has(t))) topics = new Set(rule.need);
    }
    const result = { ...seen, topics, facets: add[0] === "facets" ? before.facets : null };
    if (topics.size) before = { exams: examIds.filter(x => topics.has(x)), facets: result.facets || facets, topics: [...topics] };
    return result;
  }

  // The questions closest to one that was not understood, as buttons
  function closest(seen) {
    const votes = new Map(), vote = (t, n) => votes.set(t, (votes.get(t) || 0) + n);
    seen.topics.forEach(t => vote(t, seen.sure.has(t) ? 3 : 2));
    for (const word of seen.words) {
      if (common.has(word) || single.has(word) || !/^[a-z]{4,}$/.test(word)) continue;
      const heard = sound(word);
      for (const [w, topics] of single) if (w.length > 3 && /^[a-z]+$/.test(w) && sound(w)[0] === heard[0] && distance(sound(w), heard) < (heard.length > 7 ? 3 : 2)) topics.forEach(t => vote(t, 1));
    }
    for (const t of together) {
      const hit = t.sets.filter(set => seen.words.some(w => set.has(w) && !common.has(w))).length;
      if (hit) vote(t.topic, hit / t.sets.length / 2);
    }
    return [...answers.values()].filter(a => a.label && a.when).map(a => ({ id: a.id, n: Math.max(...a.when.map(rule => {
      const need = rule.split("+");
      return need.reduce((n, t) => n + (votes.get(t) || 0), 0) / Math.sqrt(need.length);
    })) })).filter(x => x.n >= 1.5).sort((a, b) => b.n - a.n).slice(0, 3).map(x => x.id);
  }

  function answer(question) {
    const lang = language(question), seen = follow(question, understand(question));
    const { topics, unknown, guessed, known, words, text, sure } = seen;
    if (/^(?:(?:aap|tum|vera|hi|hello) )?kaise (?:ho|hai|hain)(?: (?:aap|tum|vera))?$/.test(words.join(" "))) return { lang, parts: [reply(answers.get("hello"), lang)] };
    const clock = !topics.has("distress") && dateAndTime(text, topics, lang);
    if (clock) return { lang, parts: [{ id: "clock", text: clock, more: ["courses", "admission"] }] };
    const first = best(topics);
    if (topics.has("distress")) return { lang, secret: true, parts: [reply(answers.get("distress"), lang)] };
    const plan = testPlan(text, topics, lang);
    if (plan) return { lang, parts: [plan] };
    const exam = examAnswer(text, topics, lang, seen.facets);
    if (exam) return { lang, parts: exam };
    const extra = newFaq(words, lang);
    if (extra && (!first || unknown)) return { lang, parts: [{ text: extra.a, more: [] }] };
    // Not sure: a general word such as "coaching" beside unknown words, words found only by a likeness, or mostly unknown words
    const unsure = !first || (first.score <= 1 && unknown > 1) || (guessed && !first.need.some(t => sure.has(t)) && unknown >= known) || (unknown > known && unknown > 2);
    if (unsure) {
      const near = closest(seen);
      return { lang, missed: true, near, parts: [{ text: near.length ? T[lang].near : T[lang].none, contact: true, more: near.length ? near : ["courses", "admission"] }] };
    }
    const parts = [reply(first.a, lang)];
    // Two questions in one, such as fees and address
    const rest = new Set([...topics].filter(t => !first.need.includes(t) && !examTopics.has(t)));
    const second = !first.a.gap && !first.a.alone && best(rest);
    if (second && second.score >= 3 && second.a !== first.a && !second.a.gap) parts.push(reply(second.a, lang));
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
    return [row("va-pair", [call, chat])];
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
  let finding = null; // while asking: { lang, name, mobile, test }
  let seenStudent = null; // the student whose result is on the screen, for "and the 8th Minor?". Only until the page or chat is closed

  const digits = text => text.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966);
  const NUMBER = /(?<!\d)(?:\+?\s?91[\s-]?|\b0)?((?:\d[\s-]?){9}\d)(?!\d)/;
  const readMobile = text => {
    const all = digits(text).replace(/\D/g, ""), m = /^(?:0|91)?([5-9]\d{9})$/.exec(all);
    return m ? m[1] : "";
  };
  const hasNumber = text => (digits(text).match(/\d/g) || []).length >= 8; // never kept in the browser

  // Words around a name in "Riya Singh 98… ka result dikhao 9th Minor test"
  const AROUND = new Set(("student students name naam nam mobile mob phone number numbers no num nmbr nambar ph contact result results marks score of for from in and " +
    "show check see view find open send dikha dikhao dikhaye dikhaiye dikhana dikhado dikhaao dekhna dekhe dekho dekhu dekhen dekhni bata batana btado batado bataen bhejo bhej do dena dijiye de " +
    "aaya aaye aya aye aayi mila mile jaldi abhi aaj kal last latest naya nayi pichla pichle uska uski unka iska is wale wali bacche bachche bache ladka ladki bhai behan bahan dost friend papa mummy beta beti bete " +
    "next ts full class batch roll test tests minor major series ranker rankers scholarship xi xii karo kar kro karke ye yeh wo woh han haan its s hey hello hi " +
    "का की के को में से और है हैं मेरा मेरी मेरे मुझे छात्र छात्रा नाम मोबाइल फोन नंबर नम्बर रिजल्ट परिणाम अंक दिखाओ दिखाइए दिखाएँ दिखाएं दिखा दो बताओ बताइए बताएँ बताएं देखना देखें कृपया टेस्ट माइनर मेजर रैंकर्स सीरीज स्कॉलरशिप कक्षा बैच आज कल इस उस यह वह").split(" ").map(clean));

  function studentName(text) {
    const words = text.replace(/['’]s\b/gi, " ").replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").split(/\s+/).filter(word => {
      const w = clean(word);
      if (!w || /\d/.test(digits(w)) || AROUND.has(w) || common.has(w) || hinglish.has(w)) return false;
      if ((single.get(w) || []).some(t => !TEACHERS.has(t))) return false;
      return !["result", "results", "minor", "rankers"].some(x => x[0] === w[0] && w.length > 3 && distance(w, x) < 3);
    });
    return words.length < 5 ? words.map(w => w[0].toUpperCase() + w.slice(1)).join(" ") : "";
  }

  // The test named in a message, as VeraERP calls it: "9th minor", "minor test 9", "XI 01", "Rankers", "scholarship"
  const ORDER = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  function testIn(text) {
    const t = digits(text).toLowerCase().replace(/माइनर/g, "minor").replace(/रैंकर[\p{M}\p{L}]*/gu, "rankers").replace(/स्कॉलरशिप/g, "scholarship").replace(/टेस्ट/g, "test")
      .replace(new RegExp("\\b(" + ORDER.join("|") + ")\\b", "g"), w => String(ORDER.indexOf(w) + 1));
    let m = /\b(xii?)[\s/-]*0*(\d{1,2})\b/.exec(t);
    if (m) return { sheet: "Rankers " + m[1].toUpperCase() + "-" + m[2].padStart(2, "0") };
    m = /\b(?:full|फुल)\s*(?:syllabus\s*)?(?:test\s*)?(?:no\.?\s*)?[\s-]*0*(\d{1,2})\b/u.exec(t) || /फुल\s*(?:test\s*)?0*(\d{1,2})/.exec(t);
    if (m) return { sheet: "Rankers FULL-" + m[1].padStart(2, "0") };
    m = /\brankers?\b(?:\s*(?:neet|test|series|no\.?|number))*[\s-]*0*(\d{1,2})\b/.exec(t);
    if (m) return { sheet: "Rankers XI-" + m[1].padStart(2, "0") };
    m = /\b(\d{1,2})\s*(?:st|nd|rd|th|va|vi|ve|van|वा[ंँ]?|वीं?|वें?)?\s*minor/u.exec(t) || /\bminor\s*(?:test)?\s*(?:no\.?|number)?[\s-]*(\d{1,2})\b/.exec(t);
    if (m) return { sheet: nth(Number(m[1])) + " Minor" };
    if (/\brankers?\b/.test(t)) return { start: "Rankers" };
    if (/minor/.test(t)) return { end: "Minor" };
    return /scholarship/.test(t) ? { sheet: "Misc" } : null;
  }
  // The message without the number of the test, so that "8th Minor" is not read as class 8
  const plainTest = text => digits(text)
    .replace(new RegExp("\\b(?:" + ORDER.join("|") + "|\\d{1,2})\\s*(?:st|nd|rd|th|va|vi|ve|van|वा[ंँ]?|वीं?|वें?)?\\s*(minor|माइनर)", "giu"), "$1")
    .replace(/\b(xii?)[\s/-]*0*\d{1,2}\b/gi, "rankers");
  const isTest = (test, sheet) => test.sheet ? sheet.toLowerCase() === test.sheet.toLowerCase() : test.start ? sheet.startsWith(test.start) : sheet.endsWith(test.end);

  // A name typed in Hindi, in English letters: रिया शर्मा, riya sharma
  const LETTERS = { क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "ch", ज: "j", झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "f", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
    अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ं": "n", "ँ": "n" };
  const inEnglish = text => clean(text).replace(/सिंह/g, "singh").split(" ").map(w => Array.from(w, (c, i) =>
    (LETTERS[c] || (c === "्" ? "" : c)) + (/[क-ह]/.test(c) && /[क-हंँ]/.test(w[i + 1] || "") ? "a" : "")).join("")).join(" ");

  // The first name must match, and every word of the shorter name must be in the longer one. A small spelling difference is allowed in a long word.
  function sameName(typed, real) {
    const parts = n => clean(n.replace(/\./g, " ")).split(" ").filter(w => w && !/^(mr|ms|miss|mrs|km|ku|kumari|md|mohd|mohammad|mohammed)$/.test(w));
    const written = /[\u0900-\u097f]/.test(typed + real) ? 2 : 1; // names are spelled in more ways between Hindi and English
    const a = parts(inEnglish(typed)), b = parts(inEnglish(real));
    if (!a.length || !b.length) return false;
    if (a.join("") === b.join("")) return true;
    const same = (x, y, size = 4) => x === y || (Math.min(x.length, y.length) >= size && x[0] === y[0] && distance(x, y) <= (x.length > 4 ? written : 1));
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

  // A button for each test. "all" stays the same list, so every result can be opened again.
  function resultChips(some, all, lang) {
    return some.map(f => chip(testName(f.sheet, T[lang]), () => {
      list.querySelectorAll(".va-chips, .va-more").forEach(c => c.remove());
      const box = resultCard(f, lang);
      otherTests(all, f, lang);
      scrollTo(box);
    }));
  }

  function otherTests(all, shown, lang) {
    const rest = all.filter(f => f !== shown);
    if (!rest.length) return;
    say(T[lang].resMore, "bot").classList.add("va-more");
    list.append(row("va-chips", resultChips(rest, all, lang)));
  }

  function showResults(all, f) {
    const t = T[f.lang], wanted = f.test ? all.filter(v => isTest(f.test, v.sheet)) : all;
    if (!wanted.length) {
      const test = testName(f.test.sheet || f.test.start || f.test.end, t);
      const box = say(t.resNotIn.replace("{who}", all[0].name).replace("{test}", test), "bot");
      list.append(row("va-chips", resultChips(all, all, f.lang)));
      return box;
    }
    const box = resultCard(wanted[0], f.lang);
    otherTests([...wanted, ...all.filter(v => !wanted.includes(v))], wanted[0], f.lang);
    return box;
  }

  // Asks for what is still missing, then shows the result. "shown" is what appears as the visitor's message.
  async function findResult(shown) {
    const f = finding, t = T[f.lang];
    const askFor = text => { talk(shown, text).lang = f.lang; };
    if (f.bad) { f.bad = false; return askFor(t.resBadMobile); }
    if (!f.name && !f.mobile) {
      askFor(t.resName);
      if (name) list.append(row("va-chips", [chip(name, () => { f.name = name; findResult(name); })]));
      return;
    }
    if (!f.name) return askFor(t.resWho);
    if (!f.mobile) return askFor(t.resMobile.replace("{who}", f.name));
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
    if (!all.length || (problem && f.test && !all.some(v => isTest(f.test, v.sheet)))) {
      wait.textContent = problem ? t.resFail : t.resNone.replace("{who}", f.name);
      wait.append(row("va-links", contacts(f.lang)));
      list.append(row("va-chips", [chip(t.again, () => { finding = { lang: f.lang, test: f.test }; findResult(t.again); })]));
      return;
    }
    wait.remove();
    seenStudent = { name: f.name, mobile: f.mobile };
    const box = showResults(all, f);
    scrollTo(box.previousElementSibling || box);
  }

  const asksResult = item => item.id === "results" || !!item.text && !examAnswer(tidy(item.text).text, understand(item.text).topics, "en") && (best(understand(plainTest(item.text)).topics) || { a: {} }).a.id === "results";

  // True when the message belongs to finding a result. The name, the number and the test can come in any order, together or one by one.
  function resultStep(item) {
    const text = item.text || "", plain = digits(text), wants = asksResult(item);
    const number = (plain.match(NUMBER) || [""])[0], mobile = readMobile(number), rest = plain.replace(NUMBER, " ");
    const topics = text ? understand(plainTest(rest)).topics : new Set();
    if (topics.has("topper")) return false;
    const test = testIn(rest), bad = !mobile && /\d(?:[\s-]?\d){4,}/.test(plain);
    const other = [...topics].some(t => !["result", "tests", "rankers", "scholarship", "parents", "contact", ...examTopics, ...TEACHERS].includes(t));
    let who = other ? "" : studentName(plainTest(rest));
    const start = wants || (mobile && who && !other && !/\b(?:call|whatsapp|contact)\b/i.test(text)) || (seenStudent && test && !other && topics.size && !finding && !/kya|kab|when|what/i.test(text));
    if (!finding && !start) return false;
    if (!finding || wants) {
      // Without a number, a single leftover word is a name only in "Riya ka result", "result of Riya"
      if (!mobile && who && !who.includes(" ") && !/\b(?:ka|ki|ke|of|for|naa?m|name)\b|['’]s\b|(?:^|\s)(?:का|की|के|नाम)(?=\s|$)/i.test(text)) who = "";
      const was = finding || {};
      const same = !was.lang && seenStudent && test && !who && !mobile ? seenStudent : {};
      finding = { lang: item.lang || language(text), name: who || was.name || same.name || "", mobile: mobile || was.mobile || same.mobile || "", test: test || was.test, bad };
    } else {
      if (!who && !mobile && !bad && !(test && !other)) { finding = null; return false; } // another question
      Object.assign(finding, { name: who || finding.name, mobile: mobile || finding.mobile, test: test || finding.test, bad });
    }
    const hidden = plain.replace(NUMBER, m => (/^\s/.test(m) ? " " : "") + "•••••• " + m.replace(/\D/g, "").slice(-4));
    findResult(item.id === "results" ? answers.get("results").label[item.lang === "hi" ? 1 : 0] : number ? hidden : text);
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
    finding = seenStudent = before = null;
    say(name ? withName(ui.back) : ui.hello, "bot");
    try { await load(); } catch (e) { return failed(); }
    if (list.querySelector(".va-me")) return;
    list.append(row("va-chips", [...chips(STARTERS, pageHindi ? "hi" : "en"), ...(name ? [] : [nameChip()])]));
    let last;
    asked = asked.filter(item => item && !asksResult(item)); // results are never kept, so their questions aren't either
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

  window.verchasAssistantTest = async (q, keep) => { await load(); if (!keep) before = null; return asksResult({ text: q }) ? { lang: language(q), parts: [{ id: "results", text: "" }] } : answer(q); };
})();
