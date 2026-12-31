(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  function setNav(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });
  }

  function openEmail(subject, lines) {
    var body = lines.filter(Boolean).join("\n");
    window.location.href =
      "mailto:hello@cleavoai.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
  }

  var interestForm = document.querySelector("#interest-form");
  if (interestForm) {
    interestForm.addEventListener("submit", function (event) {
      event.preventDefault();
      openEmail("Cleavo free 15-minute call", [
        "Name: " + (interestForm.elements.name.value || ""),
        "Email: " + (interestForm.elements.email.value || ""),
        "",
        interestForm.elements.message.value || ""
      ]);
      var status = document.querySelector("#interest-status");
      if (status) {
        status.hidden = false;
        status.textContent = "Your email app should open with this note to hello@cleavoai.com.";
      }
    });
  }

  var homeDeskForm = document.querySelector("#home-desk-form");
  if (homeDeskForm) {
    homeDeskForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!homeDeskForm.elements.personalUse.checked) {
        homeDeskForm.elements.personalUse.reportValidity();
        return;
      }
      openEmail("Cleavo Home Desk", [
        "Name: " + (homeDeskForm.elements.name.value || ""),
        "Email: " + (homeDeskForm.elements.email.value || ""),
        "Plan: " + (homeDeskForm.elements.plan.value || ""),
        "This is for personal and household use only: yes",
        "",
        homeDeskForm.elements.message.value || ""
      ]);
      var status = document.querySelector("#home-desk-status");
      if (status) {
        status.hidden = false;
        status.textContent = "Your email app should open with this note to hello@cleavoai.com.";
      }
    });
  }

  var supportForm = document.querySelector("#support-form");
  if (supportForm) {
    supportForm.addEventListener("submit", function (event) {
      event.preventDefault();
      openEmail("Cleavo support", [
        "Name: " + (supportForm.elements.name.value || ""),
        "Email: " + (supportForm.elements.email.value || ""),
        "",
        supportForm.elements.message.value || ""
      ]);
      var status = document.querySelector("#support-status");
      if (status) {
        status.hidden = false;
        status.textContent = "Your email app should open with this note to hello@cleavoai.com.";
      }
    });
  }

  function bindTabs(list) {
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function activate(tab, focusTab) {
      tabs.forEach(function (item) {
        var on = item === tab;
        item.setAttribute("aria-selected", on ? "true" : "false");
        item.tabIndex = on ? 0 : -1;
      });
      if (focusTab) tab.focus();
      list.dispatchEvent(new CustomEvent("tabchange", { detail: tab.id }));
    }
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activate(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var index = tabs.indexOf(tab);
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          var next = event.key === "ArrowRight" ? index + 1 : index - 1;
          if (next < 0) next = tabs.length - 1;
          if (next >= tabs.length) next = 0;
          activate(tabs[next], true);
        }
      });
    });
  }

  var audienceTabs = document.querySelector('[aria-label="Package type"]');
  var billingTabs = document.querySelector("#billing-tabs");
  bindTabs(audienceTabs);
  bindTabs(billingTabs);

  var businessPanel = document.querySelector("#panel-business");
  var homePanel = document.querySelector("#panel-home");
  var billingNote = document.querySelector("#billing-note");

  function setBilling(monthly) {
    document.querySelectorAll(".price-once, .package-note.price-once").forEach(function (el) {
      el.hidden = monthly;
    });
    document.querySelectorAll(".price-monthly, .package-note.price-monthly").forEach(function (el) {
      el.hidden = !monthly;
    });
    if (billingNote && window.CLEAVO_PRICING) {
      billingNote.textContent = monthly
        ? window.CLEAVO_PRICING.billingMonthly
        : window.CLEAVO_PRICING.billingOnce;
    }
  }

  if (audienceTabs) {
    audienceTabs.addEventListener("tabchange", function (event) {
      var home = event.detail === "tab-home";
      if (businessPanel) businessPanel.hidden = home;
      if (homePanel) homePanel.hidden = !home;
      if (billingTabs) billingTabs.hidden = false;
    });
  }
  if (billingTabs) {
    billingTabs.addEventListener("tabchange", function (event) {
      setBilling(event.detail === "tab-monthly");
    });
    setBilling(false);
  }

  var topButton = document.createElement("button");
  topButton.type = "button";
  topButton.className = "back-to-top";
  topButton.textContent = "Back to top";
  topButton.hidden = true;
  document.body.appendChild(topButton);
  topButton.addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    var skip = document.querySelector(".skip-link");
    if (skip) skip.focus();
  });

  if (!/\/book\.html$/.test(location.pathname)) {
    var mobileCta = document.createElement("a");
    mobileCta.className = "mobile-book";
    mobileCta.href = document.querySelector(".header-cta")
      ? document.querySelector(".header-cta").getAttribute("href")
      : "book.html";
    mobileCta.textContent = "Book a free checkup";
    document.body.appendChild(mobileCta);
    document.body.classList.add("has-mobile-book");
  }

  function onScroll() {
    topButton.hidden = window.scrollY < 480;
    var cta = document.querySelector(".mobile-book");
    if (cta) cta.classList.toggle("is-visible", window.scrollY > 280);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
