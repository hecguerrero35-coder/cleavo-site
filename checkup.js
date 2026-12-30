(function () {
  var form = document.querySelector("#checkup-form");
  if (!form) return;

  var results = document.querySelector("#checkup-results");
  var leadStatus = document.querySelector("#lead-status");
  var stepped = form.getAttribute("data-stepped") === "true";
  var stepIndex = 0;
  var steps = Array.prototype.slice.call(form.querySelectorAll("fieldset"));
  var backButton = document.querySelector("#checkup-back");
  var nextButton = document.querySelector("#checkup-next");
  var submitButton = document.querySelector("#checkup-submit");
  var progress = document.querySelector("#checkup-progress");

  try {
    localStorage.removeItem("cleavo-checkup-v1");
  } catch (error) {
    /* Ignore blocked storage. */
  }

  function selectedValues(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (input) {
        return input.value;
      }
    );
  }

  function numberValue(name) {
    var field = form.elements[name];
    var value = field ? Number(field.value) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  function radioValue(name) {
    var field = form.querySelector('input[name="' + name + '"]:checked');
    return field ? field.value : "";
  }

  function toolsScore(stack, aiTools) {
    var stackPoints = Math.min(stack.length, 5) * 2;
    var usableAi = aiTools.filter(function (item) {
      return item !== "none";
    });
    var aiPoints = 0;
    if (usableAi.length >= 3) aiPoints = 15;
    else if (usableAi.length === 2) aiPoints = 12;
    else if (usableAi.length === 1) aiPoints = 8;
    return Math.min(25, stackPoints + aiPoints);
  }

  function comfortScore(comfort) {
    if (comfort === "very") return 30;
    if (comfort === "comfortable") return 22;
    if (comfort === "little") return 14;
    if (comfort === "none") return 6;
    return 0;
  }

  function timeScore(hours) {
    if (hours >= 21) return 25;
    if (hours >= 13) return 21;
    if (hours >= 7) return 16;
    if (hours >= 3) return 10;
    if (hours > 0) return 5;
    return 0;
  }

  function painScore(pains) {
    return Math.min(20, pains.length * 4);
  }

  function levelFor(score) {
    if (score >= 75) return "Scaling";
    if (score >= 50) return "Applying";
    if (score >= 25) return "Experimenting";
    return "Exploring";
  }

  function savingsRate(level) {
    if (level === "Scaling") return 0.5;
    if (level === "Applying") return 0.4;
    if (level === "Experimenting") return 0.3;
    return 0.2;
  }

  function recommendTool(stack, aiTools) {
    var hasWorkspace = stack.indexOf("workspace") !== -1;
    var hasM365 = stack.indexOf("m365") !== -1;
    if (hasWorkspace && hasM365) {
      return "Gemini for Google Workspace work, and Microsoft Copilot for Microsoft 365 work.";
    }
    if (hasWorkspace) {
      return "Gemini, because Google Workspace is already in use.";
    }
    if (hasM365) {
      return "Microsoft Copilot, because Microsoft 365 is already in use.";
    }
    if (aiTools.indexOf("claude") !== -1 && aiTools.indexOf("chatgpt") === -1) {
      return "Claude, because that is already in use and no Workspace or Microsoft 365 suite was selected.";
    }
    return "ChatGPT or Claude, because neither Google Workspace nor Microsoft 365 was selected.";
  }

  function hourMap(answers) {
    return {
      email: answers.hoursEmail,
      scheduling: answers.hoursScheduling,
      followups: answers.hoursFollowups,
      docs: answers.hoursFollowups,
      invoicing: answers.hoursInvoicing,
      social: answers.hoursSocial,
      research: answers.hoursResearch
    };
  }

  function pickWorkflows(answers) {
    var hours = hourMap(answers);
    var library = window.OWNERS_DESK_LIBRARY || [];
    return library
      .map(function (item) {
        var score = 0;
        item.tags.forEach(function (tag) {
          if (hours[tag]) score += hours[tag];
          if (answers.pains.indexOf(tag) !== -1) score += 4;
        });
        if (item.industries.indexOf("any") !== -1) score += 1;
        if (item.industries.indexOf(answers.industry) !== -1) score += 5;
        return { item: item, score: score };
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 3)
      .map(function (entry) {
        return entry.item;
      });
  }

  function collectAnswers() {
    return {
      industry: form.elements.industry.value,
      teamSize: form.elements.teamSize.value,
      stack: selectedValues("stack"),
      aiTools: selectedValues("aiTools"),
      hoursEmail: numberValue("hoursEmail"),
      hoursScheduling: numberValue("hoursScheduling"),
      hoursFollowups: numberValue("hoursFollowups"),
      hoursInvoicing: numberValue("hoursInvoicing"),
      hoursSocial: numberValue("hoursSocial"),
      hoursResearch: numberValue("hoursResearch"),
      pains: selectedValues("pains"),
      comfort: radioValue("comfort"),
      sensitive: selectedValues("sensitive"),
      timeBack: selectedValues("timeBack"),
      businessUse: radioValue("businessUse")
    };
  }

  function scoreAnswers(answers) {
    var totalHours =
      answers.hoursEmail +
      answers.hoursScheduling +
      answers.hoursFollowups +
      answers.hoursInvoicing +
      answers.hoursSocial +
      answers.hoursResearch;
    var parts = {
      tools: toolsScore(answers.stack, answers.aiTools),
      comfort: comfortScore(answers.comfort),
      time: timeScore(totalHours),
      pain: painScore(answers.pains)
    };
    var total = parts.tools + parts.comfort + parts.time + parts.pain;
    var level = levelFor(total);
    var rate = Math.min(0.5, savingsRate(level));
    return {
      parts: parts,
      total: total,
      level: level,
      totalHours: totalHours,
      rate: rate,
      hoursSaved: Math.round(totalHours * rate * 10) / 10,
      tool: recommendTool(answers.stack, answers.aiTools),
      workflows: pickWorkflows(answers)
    };
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderResults(answers, scored) {
    var sensitive = answers.sensitive.filter(function (item) {
      return item !== "none";
    });
    var timeBack = answers.timeBack.length
      ? answers.timeBack.map(escapeHtml).join(", ")
      : "Not specified";
    results.classList.remove("hidden");
    var circumference = 2 * Math.PI * 46;
    var dash = (scored.total / 100) * circumference;
    results.innerHTML =
      "<h2>Your Cleavo checkup results</h2>" +
      '<div class="score-hero">' +
      '<div class="score-ring" role="img" aria-label="Score ' +
      scored.total +
      ' out of 100">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<defs><linearGradient id="cleavoScoreGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#2F6BFF"/><stop offset="1" stop-color="#FF7A1A"/>' +
      "</linearGradient></defs>" +
      '<circle class="ring-bg" cx="60" cy="60" r="46"></circle>' +
      '<circle class="ring-fg" cx="60" cy="60" r="46" stroke-dasharray="' +
      dash +
      " " +
      circumference +
      '"></circle></svg>' +
      "<strong>" +
      scored.total +
      "</strong></div>" +
      "<div><p><strong>Score:</strong> " +
      scored.total +
      " / 100 · <strong>Level:</strong> " +
      scored.level +
      "</p><p>Cleavo uses this score to suggest a starting point. It is not a guarantee of results.</p></div></div>" +
      '<div class="score-grid">' +
      scoreCard("Tools", scored.parts.tools, 25) +
      scoreCard("Comfort", scored.parts.comfort, 30) +
      scoreCard("Time on repeatable tasks", scored.parts.time, 25) +
      scoreCard("Pain points", scored.parts.pain, 20) +
      "</div>" +
      "<h3>Top 3 workflows to set up first</h3><ol>" +
      scored.workflows
        .map(function (item) {
          return "<li>" + escapeHtml(item.title) + "</li>";
        })
        .join("") +
      "</ol>" +
      "<p><strong>Estimated hours back:</strong> " +
      scored.hoursSaved +
      " hours a week. This is an estimate: your reported " +
      scored.totalHours +
      " repeatable hours × " +
      Math.round(scored.rate * 100) +
      "%, capped at 50%.</p>" +
      "<p><strong>Suggested starting tool:</strong> " +
      escapeHtml(scored.tool) +
      "</p>" +
      useBlock(answers) +
      packageBlock(answers, scored) +
      "<p><strong>What you would do with time back:</strong> " +
      timeBack +
      "</p>" +
      (sensitive.length
        ? '<div class="notice"><h3>Privacy tips for sensitive data</h3><ul>' +
          "<li>Keep tax, legal, or health details in the business accounts you already control.</li>" +
          "<li>Leave out Social Security numbers, full account numbers, and unnecessary health details.</li>" +
          "<li>Review every draft before it is sent.</li>" +
          "<li>Use the privacy settings on the plan you actually pay for. Features change by plan.</li>" +
          "</ul></div>"
        : "<p>No sensitive-data category was selected. Still review drafts before anything is sent.</p>") +
      '<p class="fine-print">Your contact details, answers, and score were saved so Cleavo can follow up about these results.</p>' +
      '<div class="button-row no-print"><button class="btn" type="button" id="print-results">Print or save as PDF</button>' +
      '<a class="btn" href="mailto:cleavoai@gmail.com?subject=Cleavo%20free%2015-minute%20call">Email Cleavo for a free 15-minute call</a>' +
      '<a class="btn btn-ghost" href="index.html#after">See what happens after the checkup</a></div>';

    var printButton = document.querySelector("#print-results");
    if (printButton) {
      printButton.addEventListener("click", function () {
        window.print();
      });
    }
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function scoreCard(label, value, max) {
    var width = Math.round((value / max) * 100);
    return (
      '<div class="card"><strong>' +
      label +
      "</strong><p>" +
      value +
      " / " +
      max +
      '</p><div class="meter" aria-hidden="true"><span style="width:' +
      width +
      '%"></span></div></div>'
    );
  }

  function syncNoneBoxes() {
    var aiNone = form.querySelector('input[name="aiTools"][value="none"]');
    var aiOthers = form.querySelectorAll('input[name="aiTools"]:not([value="none"])');
    if (aiNone) {
      aiNone.addEventListener("change", function () {
        if (aiNone.checked) {
          aiOthers.forEach(function (input) {
            input.checked = false;
          });
        }
      });
      aiOthers.forEach(function (input) {
        input.addEventListener("change", function () {
          if (input.checked) aiNone.checked = false;
        });
      });
    }

    var sensitiveNone = form.querySelector('input[name="sensitive"][value="none"]');
    var sensitiveOthers = form.querySelectorAll(
      'input[name="sensitive"]:not([value="none"])'
    );
    if (sensitiveNone) {
      sensitiveNone.addEventListener("change", function () {
        if (sensitiveNone.checked) {
          sensitiveOthers.forEach(function (input) {
            input.checked = false;
          });
        }
      });
      sensitiveOthers.forEach(function (input) {
        input.addEventListener("change", function () {
          if (input.checked) sensitiveNone.checked = false;
        });
      });
    }
  }

  function useBlock(answers) {
    if (answers.businessUse === "no") {
      return (
        '<div class="notice"><h3>Personal or household use</h3><p>Home Desk is OK for this setup. For personal and household use. Running a business? See business plans.</p><p><a href="home-desk.html">See Home Desk</a></p></div>'
      );
    }
    return (
      '<div class="notice"><h3>Business plans</h3><p>Yes means this setup uses business plans.</p><p><a href="packages.html">See business plans</a></p></div>'
    );
  }

  function packageBlock(answers, scored) {
    var pricing = window.CLEAVO_PRICING;
    if (!pricing) return "";
    if (answers.businessUse === "no") {
      return (
        '<div class="notice"><h3>A package that fits</h3><p><strong>Home Desk</strong></p><p>Basic ' +
        escapeHtml(pricing.money(pricing.homeBasic.amount)) +
        " or Full " +
        escapeHtml(pricing.money(pricing.homeFull.amount)) +
        ". Optional " +
        escapeHtml(pricing.money(pricing.homeBasic.upkeep)) +
        '/mo for fixes.</p><p><a href="home-desk.html">See Home Desk</a></p></div>'
      );
    }
    var choice = pricing.standard;
    var price = "from " + pricing.money(pricing.standard.amount);
    var regular = "from " + pricing.money(pricing.standard.regular);
    if (scored.totalHours <= 5 && answers.pains.length <= 2) {
      choice = pricing.quick;
      price = pricing.money(pricing.quick.amount);
      regular = pricing.money(pricing.quick.regular);
    } else if (scored.totalHours <= 14) {
      choice = pricing.starter;
      price = pricing.money(pricing.starter.amount);
      regular = pricing.money(pricing.starter.regular);
    }
    return (
      '<div class="notice"><h3>A package that fits</h3><p><strong>' +
      escapeHtml(choice.name) +
      "</strong> · " +
      escapeHtml(price) +
      " <s>" +
      escapeHtml(regular) +
      "</s>, founding price, first 5 clients</p><p>" +
      escapeHtml(choice.why || "") +
      '</p><p><a href="packages.html">See packages</a></p></div>'
    );
  }

  function showStatus(message, isError) {
    if (!leadStatus) return;
    leadStatus.hidden = false;
    leadStatus.textContent = message;
    leadStatus.classList.toggle("lead-error", Boolean(isError));
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    return digits.length === 10;
  }

  function contactPayload() {
    var email = (form.elements.leadEmail.value || "").trim();
    var phone = (form.elements.leadPhone.value || "").trim();
    if (email && !validEmail(email)) return { error: "Enter a valid email." };
    if (phone && !validPhone(phone)) return { error: "Enter a valid phone number." };
    if (!email && !phone) return { error: "Enter an email or a phone number." };
    if (!form.elements.leadConsent.checked) {
      return { error: "Confirm that Cleavo may contact you about your results." };
    }
    return {
      name: (form.elements.leadName.value || "").trim(),
      businessName: (form.elements.businessName.value || "").trim(),
      email: email,
      phone: phone,
      consent: true,
      companyWebsite: (form.elements.companyWebsite && form.elements.companyWebsite.value) || ""
    };
  }

  function showStep(index) {
    stepIndex = index;
    steps.forEach(function (step, stepNumber) {
      step.hidden = stepNumber !== stepIndex;
    });
    if (progress) {
      progress.textContent =
        stepIndex < steps.length - 1
          ? "Step " + (stepIndex + 1) + " of " + (steps.length - 1)
          : "Before your results";
    }
    if (backButton) backButton.hidden = stepIndex === 0;
    if (nextButton) nextButton.hidden = stepIndex === steps.length - 1;
    if (submitButton) submitButton.hidden = stepIndex !== steps.length - 1;
  }

  function currentStepValid() {
    var step = steps[stepIndex];
    var fields = step.querySelectorAll("input, select, textarea");
    for (var i = 0; i < fields.length; i += 1) {
      if (!fields[i].checkValidity()) {
        fields[i].reportValidity();
        return false;
      }
    }
    return true;
  }

  if (stepped) {
    showStep(0);
    if (nextButton) {
      nextButton.addEventListener("click", function () {
        if (!currentStepValid()) return;
        showStep(Math.min(stepIndex + 1, steps.length - 1));
      });
    }
    if (backButton) {
      backButton.addEventListener("click", function () {
        showStep(Math.max(stepIndex - 1, 0));
      });
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (stepped && stepIndex !== steps.length - 1) return;
    if (!form.reportValidity()) return;
    var answersReady = collectAnswers();
    if (answersReady.businessUse !== "yes" && answersReady.businessUse !== "no") {
      showStatus("Say whether any part of this setup will be used for work or a business.", true);
      return;
    }
    var contact = contactPayload();
    if (contact.error) {
      showStatus(contact.error, true);
      return;
    }
    var answers = collectAnswers();
    var scored = scoreAnswers(answers);
    showStatus("Saving your checkup…", false);
    fetch("https://cleavo.apps.grok.bot/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: contact.name,
        businessName: contact.businessName,
        email: contact.email,
        phone: contact.phone,
        consent: true,
        companyWebsite: contact.companyWebsite,
        answers: answers
      })
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          showStatus((result.body && result.body.error) || "Could not save your checkup. Try again.", true);
          return;
        }
        showStatus("Saved. Here are your results.", false);
        renderResults(answers, scored);
      })
      .catch(function () {
        showStatus("Could not save your checkup. Try again.", true);
      });
  });

  syncNoneBoxes();
})();
