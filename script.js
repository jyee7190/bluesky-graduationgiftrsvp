(function () {
  var S = window.SITE || {};
  var state = { name: "", category: "" };

  // Fill text placeholders from config.js
  function fill(root) {
    root.querySelectorAll("[data-fill]").forEach(function (el) {
      var key = el.getAttribute("data-fill");
      if (key === "guestName") return;
      if (S[key]) el.textContent = S[key];
    });
  }

  // Insert the portfolio-consent checkbox into every form
  var tpl = document.getElementById("consent-template");
  document.querySelectorAll("[data-consent]").forEach(function (box) {
    box.appendChild(tpl.content.cloneNode(true));
  });
  fill(document);

  // Simple view switcher
  function show(name) {
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = true; });
    var view = document.getElementById("view-" + name);
    if (!view) view = document.getElementById("view-welcome");
    view.hidden = false;
    var h = view.querySelector("h1, h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function go(name) {
    if (name === "thanks") { history.replaceState(null, "", "#thanks"); }
    else { history.pushState(null, "", "#" + name); }
    show(name);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go]");
    if (t) { e.preventDefault(); go(t.getAttribute("data-go")); }
  });

  window.addEventListener("popstate", function () {
    var name = location.hash.replace("#", "") || "welcome";
    // Don't let the browser back button land on the thank-you page without a submission
    if (name === "thanks" && !state.name) name = "welcome";
    show(name);
  });

  // Start on the welcome page, even if someone lands on a deep link
  history.replaceState(null, "", location.pathname);
  show("welcome");

  // Submit a form to the Google Apps Script
  var live = S.scriptUrl && S.scriptUrl.indexOf("PASTE_URL_HERE") === -1;

  document.querySelectorAll(".form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = form.querySelector(".error");
      err.hidden = true;

      // Required fields
      var missing = false;
      form.querySelectorAll("[required]").forEach(function (f) {
        var bad = !f.value.trim();
        f.classList.toggle("invalid", bad);
        if (bad) missing = true;
      });
      if (missing) {
        err.textContent = "Please fill in the highlighted fields.";
        err.hidden = false;
        return;
      }

      var data = new FormData(form);
      var payload = new URLSearchParams();
      payload.set("category", form.getAttribute("data-category"));
      payload.set("consent", data.get("consent") ? "Yes" : "No");
      ["name", "attending", "note", "address1", "address2", "city", "postcode", "state", "country"].forEach(function (k) {
        if (data.get(k) !== null) payload.set(k, String(data.get(k)).trim());
      });

      var btn = form.querySelector("button[type=submit]");
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Sending...";

      function done() {
        state.name = payload.get("name") || "friend";
        state.category = payload.get("category");
        var first = state.name.split(/\s+/)[0];
        document.querySelectorAll("[data-fill=guestName]").forEach(function (el) { el.textContent = first; });

        var msg = document.querySelector("[data-thanks-message]");
        if (state.category === "Online / far away") {
          msg.textContent = "I've got your address. I'll post your gift and message you when it's on its way.";
        } else if (payload.get("attending") === "My plans changed") {
          msg.textContent = "Noted. Message me when you can and we'll work out how to get your gift to you.";
        } else {
          msg.textContent = "You're confirmed. I'll find you on the day and hand it over myself.";
        }
        btn.disabled = false;
        btn.textContent = label;
        form.reset();
        go("thanks");
      }

      function fail() {
        btn.disabled = false;
        btn.textContent = label;
        err.textContent = "That didn't send. Check your connection and try again, or message me directly.";
        err.hidden = false;
      }

      if (!live) {
        console.log("Preview mode. Would have sent:", Object.fromEntries(payload));
        setTimeout(done, 400);
        return;
      }

      // no-cors: the browser can't read Google's reply, but the request still goes through.
      fetch(S.scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: payload.toString()
      }).then(done).catch(fail);
    });
  });
})();
