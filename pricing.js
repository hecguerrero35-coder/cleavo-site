(function () {
  // Edit prices and offer lines here. Pages and the package picker read this file.
  var pricing = {
    founding: "Founding client pricing — first 10 clients",
    checkup: { name: "Free checkup", amount: 0 },
    quick: {
      name: "Quick Fix",
      amount: 149,
      note: "Credited toward Starter",
      why: "One automation for inbox, reminders, or calendar, credited toward Starter if you upgrade."
    },
    consult: {
      name: "Consulting review",
      amount: 299,
      detail: "a call, a look at your setup and a written 90-day plan. Fully credited toward any build booked within 30 days."
    },
    starter: {
      name: "Starter",
      amount: 350,
      why: "Up to 2 automations for inbox, reminders, calendar, or a simple dashboard."
    },
    standard: {
      name: "Standard",
      amount: 750,
      monthlyAmount: 250,
      payments: 3,
      why: "Up to 5 automations on one whole process, or 3 monthly payments of $250."
    },
    care: {
      name: "Care",
      amount: 150,
      why: "We get alerted if something breaks, fix it, make one small improvement each month, and send you a monthly hours-saved report. Every automation logs to a health sheet in your own Drive."
    },
    homeBasic: {
      name: "Home Desk Basic",
      amount: 99,
      upkeep: 29,
      includes: "inbox cleanup + family calendar"
    },
    homeFull: {
      name: "Home Desk Full",
      amount: 149,
      upkeep: 29,
      includes: "inbox, family calendar, bills sheet and docs folder"
    }
  };

  function money(amount) {
    return "$" + amount;
  }

  pricing.money = money;
  pricing.consult.line =
    pricing.consult.name +
    " — " +
    money(pricing.consult.amount) +
    ": " +
    pricing.consult.detail;
  pricing.standard.why =
    "Up to 5 automations on one inbox, reminder, calendar, or reporting process, or " +
    pricing.standard.payments +
    " monthly payments of " +
    money(pricing.standard.monthlyAmount) +
    ".";
  pricing.homeBasic.why =
    pricing.homeBasic.includes + ". Optional " + money(pricing.homeBasic.upkeep) + "/mo upkeep.";
  pricing.homeFull.why =
    pricing.homeFull.includes + ". Optional " + money(pricing.homeFull.upkeep) + "/mo upkeep.";
  pricing.packagesAnswer =
    "Free checkup. Quick Fix is " +
    money(pricing.quick.amount) +
    ", credited toward Starter. " +
    pricing.consult.line +
    " Starter is " +
    money(pricing.starter.amount) +
    ". Standard is " +
    money(pricing.standard.amount) +
    " or " +
    pricing.standard.payments +
    "×" +
    money(pricing.standard.monthlyAmount) +
    ". Care is " +
    money(pricing.care.amount) +
    "/mo. We get alerted if something breaks, fix it, make one small improvement each month, and send you a monthly hours-saved report. Every automation logs to a health sheet in your own Drive. Home Desk Basic is " +
    money(pricing.homeBasic.amount) +
    " setup: " +
    pricing.homeBasic.includes +
    ". Home Desk Full is " +
    money(pricing.homeFull.amount) +
    " setup: " +
    pricing.homeFull.includes +
    ". Both Home Desk options have optional " +
    money(pricing.homeBasic.upkeep) +
    "/mo upkeep.";
  pricing.homeAnswer =
    "Yes. Home Desk Basic is " +
    money(pricing.homeBasic.amount) +
    " setup: " +
    pricing.homeBasic.includes +
    ". Home Desk Full is " +
    money(pricing.homeFull.amount) +
    " setup: " +
    pricing.homeFull.includes +
    ". Both have optional " +
    money(pricing.homeBasic.upkeep) +
    "/mo upkeep.";
  pricing.carePayNote =
    "Demo only. No payment or subscription is started. Care is " +
    money(pricing.care.amount) +
    "/month, billed at the start of each month, cancel anytime.";
  pricing.billingOnce =
    "Quick Fix, Consulting review, and Starter are one-time. Standard can be paid once or as " +
    pricing.standard.payments +
    " monthly payments of " +
    money(pricing.standard.monthlyAmount) +
    ". Care is monthly.";
  pricing.billingMonthly =
    "Monthly view: Standard is " +
    pricing.standard.payments +
    " payments of " +
    money(pricing.standard.monthlyAmount) +
    ". Care is " +
    money(pricing.care.amount) +
    " a month. Quick Fix, Consulting review, and Starter stay one-time.";
  pricing.packagesMeta =
    "Cleavo pricing: free checkup, Quick Fix " +
    money(pricing.quick.amount) +
    ", Consulting review " +
    money(pricing.consult.amount) +
    ", Starter " +
    money(pricing.starter.amount) +
    ", Standard " +
    money(pricing.standard.amount) +
    ", Care " +
    money(pricing.care.amount) +
    " a month, Home Desk Basic " +
    money(pricing.homeBasic.amount) +
    ", and Home Desk Full " +
    money(pricing.homeFull.amount) +
    ".";

  window.CLEAVO_PRICING = pricing;

  var values = {
    checkup: money(pricing.checkup.amount),
    quick: money(pricing.quick.amount),
    consult: money(pricing.consult.amount),
    starter: money(pricing.starter.amount),
    standard: money(pricing.standard.amount),
    "standard-monthly": money(pricing.standard.monthlyAmount),
    care: money(pricing.care.amount),
    "home-basic": money(pricing.homeBasic.amount),
    "home-full": money(pricing.homeFull.amount),
    "home-upkeep": money(pricing.homeBasic.upkeep),
    starting: "from " + money(pricing.quick.amount)
  };

  var copies = {
    founding: pricing.founding,
    "consult-line": pricing.consult.line,
    "consult-detail": pricing.consult.detail,
    "quick-note": pricing.quick.note,
    "packages-answer": pricing.packagesAnswer,
    "home-answer": pricing.homeAnswer,
    "care-pay": pricing.carePayNote,
    "standard-once-note": "or " + pricing.standard.payments + "×" + money(pricing.standard.monthlyAmount),
    "standard-monthly-note":
      "Same " +
      money(pricing.standard.amount) +
      " total, paid as " +
      pricing.standard.payments +
      " monthly payments of " +
      money(pricing.standard.monthlyAmount),
    "home-basic-includes": pricing.homeBasic.includes,
    "home-full-includes": pricing.homeFull.includes,
    "home-upkeep-note": "+ optional " + money(pricing.homeBasic.upkeep) + "/mo upkeep",
    "home-basic-monthly-note":
      money(pricing.homeBasic.amount) + " setup, then optional " + money(pricing.homeBasic.upkeep) + "/month upkeep",
    "home-full-monthly-note":
      money(pricing.homeFull.amount) + " setup, then optional " + money(pricing.homeFull.upkeep) + "/month upkeep",
    "care-sample": money(pricing.care.amount) + "/mo, up to 1.5 hrs/month, month to month",
    "standard-invoice": "Standard setup, " + money(pricing.standard.amount),
    "standard-deposit": "deposit due " + money(pricing.standard.amount / 2),
    "standard-balance": "balance " + money(pricing.standard.amount / 2) + " at handoff"
  };

  function apply() {
    document.querySelectorAll("[data-price]").forEach(function (node) {
      var key = node.getAttribute("data-price");
      if (values[key]) node.textContent = values[key];
    });
    document.querySelectorAll("[data-copy]").forEach(function (node) {
      var key = node.getAttribute("data-copy");
      if (copies[key]) node.textContent = copies[key];
    });
    var meta = document.querySelector('meta[name="description"][data-price-meta="packages"]');
    if (meta) meta.setAttribute("content", pricing.packagesMeta);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
