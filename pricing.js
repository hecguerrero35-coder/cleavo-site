(function () {
  // Edit prices and offer lines here. Pages and the package picker read this file.
  var pricing = {
    founding: "Founding price, first 5 clients",
    checkup: { name: "Free checkup", amount: 0 },
    quick: {
      name: "First Automation",
      amount: 99,
      regular: 179,
      note: "Credited toward Business Setup within 30 days",
      why: "Fix one thing, such as inbox sorting, a reminder, or a calendar update. Credited toward Business Setup within 30 days."
    },
    starter: {
      name: "Business Setup",
      amount: 249,
      regular: 379,
      monthlyAmount: 89,
      payments: 3,
      why: "Setup for inbox, reminders, calendar, or a simple dashboard. 50% deposit, 50% at handoff. No refunds after purchase."
    },
    standard: {
      name: "Bigger builds",
      amount: 499,
      regular: 699,
      why: "Quoted after the checkup. Founding from $499, regular from $699."
    },
    care: {
      name: "Care",
      amount: 99,
      regular: 129,
      why: "We keep it running. $99/mo locked for 12 months. Cancel anytime; Care stops at the end of the paid month."
    },
    homeBasic: {
      name: "Home Desk Basic",
      amount: 99,
      upkeep: 29,
      includes: "personal inbox + family calendar"
    },
    homeFull: {
      name: "Home Desk Full",
      amount: 199,
      upkeep: 29,
      includes: "personal inbox, family calendar, household bills, and personal docs"
    }
  };

  function money(amount) {
    return Number.isInteger(amount) ? "$" + amount : "$" + amount.toFixed(2);
  }

  pricing.money = money;
  pricing.homeBasic.why =
    pricing.homeBasic.includes + ". Optional " + money(pricing.homeBasic.upkeep) + "/mo for fixes.";
  pricing.homeFull.why =
    pricing.homeFull.includes + ". Optional " + money(pricing.homeFull.upkeep) + "/mo for fixes.";
  pricing.packagesAnswer =
    "Free 15-minute checkup. First Automation is " +
    money(pricing.quick.amount) +
    ", regular " +
    money(pricing.quick.regular) +
    ", founding price for the first 5 clients, credited toward Business Setup within 30 days. Business Setup is " +
    money(pricing.starter.amount) +
    " or " +
    pricing.starter.payments +
    " payments of " +
    money(pricing.starter.monthlyAmount) +
    ", regular " +
    money(pricing.starter.regular) +
    ". Care is " +
    money(pricing.care.amount) +
    "/mo locked for 12 months, regular " +
    money(pricing.care.regular) +
    "/mo. We keep it running. Cancel anytime; it stops at the end of the paid month. Bigger builds are quoted after the checkup, founding from " +
    money(pricing.standard.amount) +
    ", regular from " +
    money(pricing.standard.regular) +
    ". Business Setup and bigger builds use a 50% deposit. No refunds after purchase. You pay your own tool costs, about $0–30 a month (estimate).";
  pricing.homeAnswer =
    "Yes. Home Desk is on its own page, for personal and household use. Basic is " +
    money(pricing.homeBasic.amount) +
    ": " +
    pricing.homeBasic.includes +
    ". Full is " +
    money(pricing.homeFull.amount) +
    ": " +
    pricing.homeFull.includes +
    ". Both have optional " +
    money(pricing.homeBasic.upkeep) +
    "/mo for fixes. The full Home Desk fee is credited toward a business plan within 12 months.";
  pricing.carePayNote =
    "Demo only. No payment or subscription is started. Care is " +
    money(pricing.care.amount) +
    "/month, locked for 12 months, regular " +
    money(pricing.care.regular) +
    "/month. Cancel anytime; it stops at the end of the paid month.";
  pricing.billingOnce =
    "First Automation and Business Setup are one-time. Business Setup can also be paid as " +
    pricing.starter.payments +
    " payments of " +
    money(pricing.starter.monthlyAmount) +
    ". Care is monthly. Bigger builds are quoted after the checkup.";
  pricing.billingMonthly =
    "Monthly view: Business Setup is " +
    pricing.starter.payments +
    " payments of " +
    money(pricing.starter.monthlyAmount) +
    ". Care is " +
    money(pricing.care.amount) +
    " a month, locked for 12 months. First Automation stays one-time.";
  pricing.packagesMeta =
    "Cleavo pricing: free checkup, First Automation " +
    money(pricing.quick.amount) +
    ", Business Setup " +
    money(pricing.starter.amount) +
    ", Care " +
    money(pricing.care.amount) +
    " a month. Bigger builds quoted after the checkup.";

  window.CLEAVO_PRICING = pricing;

  var values = {
    checkup: money(pricing.checkup.amount),
    quick: money(pricing.quick.amount),
    "quick-regular": money(pricing.quick.regular),
    starter: money(pricing.starter.amount),
    "starter-regular": money(pricing.starter.regular),
    "starter-monthly": money(pricing.starter.monthlyAmount),
    standard: "from " + money(pricing.standard.amount),
    "standard-regular": "from " + money(pricing.standard.regular),
    care: money(pricing.care.amount),
    "care-regular": money(pricing.care.regular),
    "home-basic": money(pricing.homeBasic.amount),
    "home-full": money(pricing.homeFull.amount),
    "home-upkeep": money(pricing.homeBasic.upkeep),
    starting: "from " + money(pricing.quick.amount)
  };

  var copies = {
    founding: pricing.founding,
    "quick-note": pricing.quick.note,
    "packages-answer": pricing.packagesAnswer,
    "home-answer": pricing.homeAnswer,
    "care-pay": pricing.carePayNote,
    "starter-once-note": "or " + pricing.starter.payments + " payments of " + money(pricing.starter.monthlyAmount),
    "starter-monthly-note":
      money(pricing.starter.amount) +
      " founding price, or " +
      pricing.starter.payments +
      " payments of " +
      money(pricing.starter.monthlyAmount),
    "home-basic-includes": pricing.homeBasic.includes,
    "home-full-includes": pricing.homeFull.includes,
    "home-upkeep-note": "+ optional " + money(pricing.homeBasic.upkeep) + "/mo for fixes",
    "home-basic-monthly-note":
      money(pricing.homeBasic.amount) + " setup, then optional " + money(pricing.homeBasic.upkeep) + "/month for fixes",
    "home-full-monthly-note":
      money(pricing.homeFull.amount) + " setup, then optional " + money(pricing.homeFull.upkeep) + "/month for fixes",
    "care-sample":
      money(pricing.care.amount) + "/mo locked for 12 months, regular " + money(pricing.care.regular) + "/mo",
    "setup-invoice": "Business Setup, " + money(pricing.starter.amount),
    "setup-deposit": "deposit due " + money(pricing.starter.amount / 2),
    "setup-balance": "balance " + money(pricing.starter.amount / 2) + " at handoff"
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
