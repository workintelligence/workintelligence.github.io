(function () {
  // Where early-access requests go. FORM_ENDPOINT: a form service that forwards to the founder's inbox (no address
  // shown on the page). CONTACT_EMAIL: shown only as a fallback when the service can't be reached.
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/108cd31a78586fd54f1509be04a04451";
  var CONTACT_EMAIL = "";

  // Reveal on scroll.
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); seen.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { seen.observe(el); });
  }

  // Nav border once the page moves.
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Early access.
  var form = document.getElementById("access-form");
  var msg = document.getElementById("form-msg");
  function say(text, kind) { msg.textContent = text; msg.className = "form__msg" + (kind ? " is-" + kind : ""); }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var email = String(data.get("email") || "").trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say("Please add your name and a valid e-mail.", "err");
      return;
    }
    if (!FORM_ENDPOINT) {
      say(CONTACT_EMAIL ? "Please e-mail us at " + CONTACT_EMAIL + "." : "Requests open shortly. Please check back soon.", "err");
      return;
    }
    var button = form.querySelector("button");
    button.disabled = true;
    say("Sending…");
    var payload = {
      name: name, email: email, role: String(data.get("role") || ""), job: String(data.get("job") || ""),
      _subject: "Work Intelligence early access: " + name, _template: "table", _captcha: "false"
    };
    fetch(FORM_ENDPOINT, {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    }).then(function (answer) {
      if (!answer || String(answer.success) !== "true") throw new Error("not delivered");
      form.reset();
      say("Thank you. We'll be in touch.", "ok");
    }).catch(function () {
      say(CONTACT_EMAIL ? "That didn't go through. Please e-mail us at " + CONTACT_EMAIL + "." : "That didn't go through. Please try again later.", "err");
    }).finally(function () { button.disabled = false; });
  });
})();
