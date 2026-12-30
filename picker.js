(function () {
  var mounts = document.querySelectorAll("[data-package-picker]");
  if (!mounts.length) return;

  var pricing = window.CLEAVO_PRICING;
  if (!pricing) return;

  var packages = {
    quick: {
      name: pricing.quick.name,
      price: pricing.money(pricing.quick.amount),
      why: pricing.quick.why
    },
    consult: {
      name: pricing.consult.name,
      price: pricing.money(pricing.consult.amount),
      why: pricing.consult.detail
    },
    starter: {
      name: pricing.starter.name,
      price: pricing.money(pricing.starter.amount),
      why: pricing.starter.why
    },
    standard: {
      name: pricing.standard.name,
      price: pricing.money(pricing.standard.amount),
      why: pricing.standard.why
    },
    care: {
      name: pricing.care.name,
      price: pricing.money(pricing.care.amount) + " / month",
      why: pricing.care.why
    },
    homeBasic: {
      name: pricing.homeBasic.name,
      price: pricing.money(pricing.homeBasic.amount) + " setup",
      why: pricing.homeBasic.why
    },
    homeFull: {
      name: pricing.homeFull.name,
      price: pricing.money(pricing.homeFull.amount) + " setup",
      why: pricing.homeFull.why
    }
  };

  function recommend(answers) {
    if (answers.who === "home" && answers.homePlan === "basic") return "homeBasic";
    if (answers.who === "home" && answers.homePlan === "full") return "homeFull";
    if (answers.help === "care") return "care";
    if (answers.scope === "quick") return "quick";
    if (answers.scope === "consult") return "consult";
    if (answers.scope === "starter") return "starter";
    if (answers.scope === "standard") return "standard";
    return null;
  }

  function stepsFor(answers) {
    var steps = [
      {
        key: "who",
        prompt: "Who is this for?",
        options: [
          { value: "business", label: "My business" },
          { value: "sales-consulting", label: "Sales / Consulting" },
          { value: "home", label: "Home or family" }
        ]
      }
    ];
    if (answers.who === "home") {
      steps.push({
        key: "homePlan",
        prompt: "Which Home Desk?",
        options: [
          { value: "basic", label: pricing.homeBasic.name },
          { value: "full", label: pricing.homeFull.name }
        ]
      });
    }
    if (answers.who === "business" || answers.who === "sales-consulting") {
      steps.push({
        key: "help",
        prompt: "What do you need help with?",
        options: [
          { value: "setup", label: "Setting up new automations" },
          { value: "care", label: "Keeping automations I already have working" }
        ]
      });
    }
    if ((answers.who === "business" || answers.who === "sales-consulting") && answers.help === "setup") {
      steps.push({
        key: "scope",
        prompt: "How much should we fix?",
        options: [
          { value: "quick", label: "One automation" },
          { value: "consult", label: "A consulting review" },
          { value: "starter", label: "One problem" },
          { value: "standard", label: "One whole process" }
        ]
      });
    }
    return steps;
  }

  mounts.forEach(function (mount) {
    var packagesHref = mount.getAttribute("data-packages-href") || "packages.html";
    var skipHref = mount.getAttribute("data-skip-href") || "#packages";
    var answers = {};
    var index = 0;
    var showingResult = false;

    mount.classList.add("fit-card");
    mount.setAttribute("role", "group");
    mount.setAttribute("aria-labelledby", mount.id ? mount.id + "-title" : "fit-card-title");

    function render(moveFocus) {
      var steps = stepsFor(answers);
      var total = 3;
      var html = "";
      html += '<p class="fit-progress-label" id="' + (mount.id || "fit-card") + '-title">Which package fits me?</p>';
      html += '<ol class="fit-dots" aria-label="Question progress">';
      for (var d = 0; d < total; d += 1) {
        var state = showingResult || d < index ? "done" : d === index ? "current" : "todo";
        html += '<li class="fit-dot is-' + state + '"' + (state === "current" ? ' aria-current="step"' : "") + '><span class="visually-hidden">Question ' + (d + 1) + (state === "current" ? ", current" : state === "done" ? ", done" : "") + "</span></li>";
      }
      html += "</ol>";

      if (showingResult) {
        var key = recommend(answers);
        var pack = packages[key];
        html += '<div class="fit-result" role="status">';
        html += "<h2>" + pack.name + "</h2>";
        html += '<p class="price"><span>' + pack.price + "</span></p>";
        html += "<p>" + pack.why + "</p>";
        html += '<p class="button-row"><a class="btn" href="book.html">Book a free checkup</a></p>';
        html += '<p><a href="' + packagesHref + '">See all packages</a></p>';
        html += "</div>";
        html += '<button class="fit-back" type="button">Back</button>';
      } else {
        var step = steps[index];
        html += '<fieldset class="fit-step">';
        html += "<legend>" + step.prompt + "</legend>";
        step.options.forEach(function (option) {
          html += '<button class="fit-choice" type="button" data-value="' + option.value + '">' + option.label + "</button>";
        });
        html += "</fieldset>";
        if (index > 0) html += '<button class="fit-back" type="button">Back</button>';
      }

      html += '<p class="fit-skip"><a href="' + skipHref + '">Skip, just show me pricing</a></p>';
      mount.innerHTML = html;

      if (moveFocus) {
        var heading = mount.querySelector("legend, .fit-result h2");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus();
        }
      }
    }

    mount.addEventListener("click", function (event) {
      var choice = event.target.closest(".fit-choice");
      if (choice) {
        var steps = stepsFor(answers);
        var step = steps[index];
        answers[step.key] = choice.getAttribute("data-value");
        if (step.key === "who" && answers.who === "home") {
          answers.help = null;
          answers.scope = null;
        }
        if (step.key === "who" && answers.who !== "home") {
          answers.homePlan = null;
        }
        if (step.key === "help" && answers.help === "care") answers.scope = null;
        var nextSteps = stepsFor(answers);
        if (recommend(answers)) {
          showingResult = true;
        } else {
          index += 1;
          if (index >= nextSteps.length) index = nextSteps.length - 1;
        }
        render(true);
        return;
      }
      if (event.target.closest(".fit-back")) {
        if (showingResult) {
          showingResult = false;
          var current = stepsFor(answers);
          index = current.length - 1;
        } else if (index > 0) {
          var leaving = stepsFor(answers)[index];
          answers[leaving.key] = null;
          index -= 1;
        }
        render(true);
      }
    });

    render(false);
  });
})();
