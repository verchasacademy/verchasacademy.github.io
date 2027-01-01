/*
  Book A Call Back (index.html and hindi.html)
  Sends each request to VeraERP, where it appears in the Call Back list.
  The course and time values sent are always in English, whichever page is used.
*/
document.addEventListener("DOMContentLoaded", function () {
  const API_URL = "https://vera.runasp.net/api/callbacks";
  const openBtns = document.querySelectorAll(".callback-open, .callback-top");
  if (!openBtns.length) return;

  const hindi = document.documentElement.lang === "hi" || /hindi/.test(location.pathname);
  const text = hindi ? {
    title: "कॉल बैक बुक करें", intro: "अपना नंबर दीजिए, हम आपको कॉल करेंगे।",
    name: "नाम", mobile: "मोबाइल नंबर", course: "कक्षा / कोर्स", time: "कॉल का सही समय",
    choose: "चुनें", submit: "कॉल बैक बुक करें", sending: "भेजा जा रहा है…",
    badName: "कृपया अपना नाम लिखें।", badMobile: "कृपया 10 अंकों का सही मोबाइल नंबर लिखें।",
    badCourse: "कृपया कक्षा या कोर्स चुनें।",
    failed: "अनुरोध नहीं भेजा जा सका। कृपया पुनः प्रयास करें या हमें कॉल करें: ",
    tooMany: "अभी बहुत अनुरोध आ रहे हैं। कृपया कुछ देर बाद प्रयास करें या हमें कॉल करें: ",
    done: "धन्यवाद! आपका अनुरोध मिल गया है। हम आपको जल्द ही कॉल करेंगे।", ok: "ठीक है", close: "बंद करें"
  } : {
    title: "Book A Call Back", intro: "Share your number and we will call you.",
    name: "Name", mobile: "Mobile Number", course: "Class / Course", time: "Best Time To Call",
    choose: "Select", submit: "Book A Call Back", sending: "Sending…",
    badName: "Please enter your name.", badMobile: "Please enter a valid 10-digit mobile number.",
    badCourse: "Please select a class or course.",
    failed: "Your request could not be sent. Please try again or call us: ",
    tooMany: "Too many requests right now. Please try again later or call us: ",
    done: "Thank you! We have received your request and will call you soon.", ok: "OK", close: "Close"
  };

  // [value sent to VeraERP, Hindi label]
  const COURSES = [
    ["Class 9-10 (Pre-Foundation)", "कक्षा 9-10 (प्री-फाउंडेशन)"],
    ["Class 11-12 (Foundation)", "कक्षा 11-12 (फाउंडेशन)"],
    ["IIT-JEE", "IIT-JEE"], ["NEET", "NEET"], ["CUET", "CUET"],
    ["B.Sc Nursing", "B.Sc नर्सिंग"], ["Other", "अन्य"]
  ];
  const TIMES = [
    ["Any Time", "कभी भी"], ["Morning", "सुबह"], ["Afternoon", "दोपहर"], ["Evening", "शाम"]
  ];
  const options = list => list.map(([value, hi]) =>
    `<option value="${value}">${hindi ? hi : value}</option>`).join("");

  const dialog = document.createElement("dialog");
  dialog.className = "callback-dialog";
  dialog.setAttribute("aria-labelledby", "callbackTitle");
  dialog.innerHTML = `
    <button type="button" class="callback-close" aria-label="${text.close}">&times;</button>
    <form class="callback-form" novalidate>
      <h2 id="callbackTitle">${text.title}</h2>
      <p>${text.intro}</p>
      <label>${text.name}<input name="name" autocomplete="name" maxlength="80"></label>
      <label>${text.mobile}<input name="mobile" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16"></label>
      <label>${text.course}<select name="course"><option value="">${text.choose}</option>${options(COURSES)}</select></label>
      <label>${text.time}<select name="preferredTime">${options(TIMES)}</select></label>
      <div class="callback-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
      <p class="callback-error" role="alert"></p>
      <button type="submit">${text.submit}</button>
    </form>
    <div class="callback-done" role="status" hidden><p></p><button type="button">${text.ok}</button></div>`;
  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  const error = dialog.querySelector(".callback-error");
  const done = dialog.querySelector(".callback-done");
  const submit = form.querySelector('[type="submit"]');

  function showError(message, field, withPhone) {
    error.textContent = message;
    if (withPhone) {
      const a = document.createElement("a");
      a.href = "tel:+918347658985";
      a.textContent = "+91 8347658985";
      error.append(a);
    }
    if (field) field.focus();
  }

  // Accepts 98765 43210, 09876543210 and +91 98765 43210
  const cleanMobile = value => value.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");

  openBtns.forEach(button => button.addEventListener("click", () => {
    error.textContent = "";
    form.hidden = false;
    done.hidden = true;
    dialog.showModal();
  }));
  dialog.querySelector(".callback-close").addEventListener("click", () => dialog.close());
  done.querySelector("button").addEventListener("click", () => dialog.close());

  form.addEventListener("input", () => { error.textContent = ""; });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const f = form.elements;
    const name = f.namedItem("name").value.trim();
    const mobile = cleanMobile(f.namedItem("mobile").value);
    const course = f.namedItem("course").value;
    if (name.length < 2) return showError(text.badName, f.namedItem("name"));
    if (!/^[6-9]\d{9}$/.test(mobile)) return showError(text.badMobile, f.namedItem("mobile"));
    if (!course) return showError(text.badCourse, f.namedItem("course"));

    error.textContent = "";
    submit.disabled = true;
    submit.textContent = text.sending;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 30000);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name, mobile, course,
          preferredTime: f.namedItem("preferredTime").value,
          language: hindi ? "Hindi" : "English",
          website: f.namedItem("website").value
        }),
        signal: abort.signal
      });
      if (res.status === 429) return showError(text.tooMany, null, true);
      if (!res.ok) throw new Error("NOT_SAVED");
      form.reset();
      form.hidden = true;
      done.querySelector("p").textContent = text.done;
      done.hidden = false;
      done.querySelector("button").focus();
    } catch (e) {
      showError(text.failed, null, true);
    } finally {
      clearTimeout(timer);
      submit.disabled = false;
      submit.textContent = text.submit;
    }
  });
});
