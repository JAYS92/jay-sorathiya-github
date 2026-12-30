(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Two-State Color Scheme Toggle (OS preference default + persistence)
     ------------------------------------------------------------------------ */
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeToggle = document.getElementById("themeToggle");
  var osDark = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      var val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(stored) {
    if (schemeMeta) schemeMeta.content = stored || "light dark";
  }

  function toggleTheme() {
    var rendered = getStoredScheme() || (osDark.matches ? "dark" : "light");
    var target = rendered === "dark" ? "light" : "dark";
    var osScheme = osDark.matches ? "dark" : "light";
    var nextStored = target === osScheme ? null : target;
    try {
      if (nextStored) localStorage.setItem("color-scheme", nextStored);
      else localStorage.removeItem("color-scheme");
    } catch (e) {}
    applyScheme(nextStored);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
    window.addEventListener("storage", function (e) {
      if (e.key === "color-scheme") applyScheme(getStoredScheme());
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuBtn = document.getElementById("menuToggle");
  var navList = document.getElementById("primaryNav");

  if (menuBtn && navList) {
    menuBtn.addEventListener("click", function () {
      var open = navList.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navList.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navList.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navList.classList.contains("open")) {
        navList.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* Active section highlight inside pill nav */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-list a[href^="#"]')
  );
  var navSections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var hash = "#" + entry.target.id;
            navLinks.forEach(function (a) {
              var active = a.getAttribute("href") === hash;
              a.classList.toggle("is-active", active);
              if (active) a.setAttribute("aria-current", "true");
              else a.removeAttribute("aria-current");
            });
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    navSections.forEach(function (sec) { navObserver.observe(sec); });
  }

  /* ------------------------------------------------------------------------
     3. Bento Hover Spotlight (fine-pointer devices, reduced-motion safe)
     ------------------------------------------------------------------------ */
  var canHover = window.matchMedia("(hover: hover)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !reduceMotion) {
    document.querySelectorAll(".bento-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left).toFixed(1) + "px");
        card.style.setProperty("--my", (e.clientY - r.top).toFixed(1) + "px");
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Observer (opt-in under prefers-reduced-motion: no-preference)
     ------------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window && revealEls.length) {
    var revObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-pending");
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add("is-pending");
        revObserver.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Live Navi Mumbai IST Clock
     ------------------------------------------------------------------------ */
  var istClock = document.getElementById("istClock");
  var istDate = document.getElementById("istDate");
  if (istClock && istDate && typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    var timeFmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    var dateFmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    function tick() {
      var now = new Date();
      istClock.textContent = timeFmt.format(now);
      istDate.textContent = "Navi Mumbai · " + dateFmt.format(now);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     6. Interactive CLO Compliance Pipeline Tabs
     ------------------------------------------------------------------------ */
  var pipelineData = [
    {
      phase: "Stage 01 / 04",
      title: "New Deal Onboarding & Amendments",
      desc: "Build and update CLO deal models on demand—including new deal onboarding and amendments for resets and refinancings—under variable, non-fixed deal volumes.",
      tags: ["New Deals", "Resets", "Refinancings"]
    },
    {
      phase: "Stage 02 / 04",
      title: "Three-Pillar Python Compliance Modelling",
      desc: "Implement and validate all three categories of CLO compliance tests—coverage tests, collateral quality tests, and concentration limit tests—as the team's dedicated Python modeller.",
      tags: ["Coverage Tests", "Collateral Quality", "Concentration Limits"]
    },
    {
      phase: "Stage 03 / 04",
      title: "Git Version Control & Jenkins CI/CD",
      desc: "Maintain model code in Git repositories for traceability and collaborate through Jenkins-managed workflows to control and deploy finalized models into production.",
      tags: ["Git", "Jenkins Workflows", "Controlled Releases"]
    },
    {
      phase: "Stage 04 / 04",
      title: "Repeatable, SLA-Backed Execution",
      desc: "Bridge traditional structured credit modelling with a code-first, automation-driven approach—reducing manual test-run effort and improving repeatability across deals.",
      tags: ["Code-First", "Repeatability", "Client SLAs"]
    }
  ];

  var pipeTabs = Array.prototype.slice.call(document.querySelectorAll(".pipe-step"));
  var pipePanel = document.getElementById("pipe-panel");
  var pipePhase = document.getElementById("pipePhase");
  var pipeTitle = document.getElementById("pipeTitle");
  var pipeDesc = document.getElementById("pipeDesc");
  var pipeTags = document.getElementById("pipeTags");

  function setPipelineStep(idx) {
    var d = pipelineData[idx];
    if (!d) return;
    pipeTabs.forEach(function (tab, i) {
      var active = i === idx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (pipePanel) pipePanel.setAttribute("aria-labelledby", "pipe-tab-" + idx);
    if (pipePhase) pipePhase.textContent = d.phase;
    if (pipeTitle) pipeTitle.textContent = d.title;
    if (pipeDesc) pipeDesc.textContent = d.desc;
    if (pipeTags) {
      pipeTags.innerHTML = d.tags
        .map(function (t, i) {
          return '<li class="tag' + (i === 0 ? " tag-accent" : "") + '">' + t + "</li>";
        })
        .join("");
    }
  }

  pipeTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () { setPipelineStep(idx); });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        var next = (idx + 1) % pipeTabs.length;
        setPipelineStep(next);
        pipeTabs[next].focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        var prev = (idx - 1 + pipeTabs.length) % pipeTabs.length;
        setPipelineStep(prev);
        pipeTabs[prev].focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Expandable Experience Timeline
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".exp-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("aria-controls");
      var panel = id ? document.getElementById(id) : null;
      if (!panel) return;
      var expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     8. Live Merton Verified Snapshot Switcher (2026-12-26 outputs)
     ------------------------------------------------------------------------ */
  var mertonSnapshots = {
    F: {
      E: "$50.91B",
      D: "$110.32B",
      V: "$156.38B",
      lev: "70.5%",
      dd: "3.14 σ",
      pd: "0.0842%",
      sE: 37.75,
      sV: 12.30,
      note: "Ford's consolidated debt includes Ford Motor Credit (captive auto-finance), de-levering volatility more than 3×."
    },
    MSFT: {
      E: "$3,465.29B",
      D: "$24.76B",
      V: "$3,488.96B",
      lev: "0.7%",
      dd: "14.21 σ",
      pd: "0.0000%",
      sE: 34.96,
      sV: 34.72,
      note: "With leverage under 1%, Microsoft's implied asset volatility closely tracks its equity volatility."
    },
    AAPL: {
      E: "$5,023.34B",
      D: "$46.01B",
      V: "$5,067.32B",
      lev: "0.9%",
      dd: "18.65 σ",
      pd: "0.0000%",
      sE: 25.50,
      sV: 25.28,
      note: "Low balance-sheet leverage leaves Apple with an 18.65 σ distance-to-default over a 1-year horizon."
    }
  };

  var tickBtns = Array.prototype.slice.call(document.querySelectorAll(".tick-btn"));
  var mkE = document.getElementById("mkE");
  var mkD = document.getElementById("mkD");
  var mkV = document.getElementById("mkV");
  var mkLev = document.getElementById("mkLev");
  var mkDD = document.getElementById("mkDD");
  var mkPD = document.getElementById("mkPD");
  var mkVolMeta = document.getElementById("mkVolMeta");
  var mkNote = document.getElementById("mkNote");
  var barEq = document.getElementById("barEq");
  var barAs = document.getElementById("barAs");

  tickBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-ticker");
      var d = mertonSnapshots[key];
      if (!d) return;
      tickBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (mkE) mkE.textContent = d.E;
      if (mkD) mkD.textContent = d.D;
      if (mkV) mkV.textContent = d.V;
      if (mkLev) mkLev.textContent = d.lev;
      if (mkDD) mkDD.textContent = d.dd;
      if (mkPD) mkPD.textContent = d.pd;
      if (mkVolMeta) mkVolMeta.textContent = d.sE.toFixed(2) + "% → " + d.sV.toFixed(2) + "%";
      if (mkNote) mkNote.textContent = d.note;
      var maxScale = 40;
      if (barEq) barEq.style.width = Math.min(100, (d.sE / maxScale) * 100).toFixed(1) + "%";
      if (barAs) barAs.style.width = Math.min(100, (d.sV / maxScale) * 100).toFixed(1) + "%";
    });
  });

  /* ------------------------------------------------------------------------
     9. Python-for-Finance Filter Pills
     ------------------------------------------------------------------------ */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-pill"));
  var nbRows = Array.prototype.slice.call(document.querySelectorAll("#nbTable tbody tr"));
  var nbCount = document.getElementById("nbCount");

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      var shown = 0;
      nbRows.forEach(function (row) {
        var match = filter === "all" || row.getAttribute("data-area") === filter;
        row.hidden = !match;
        if (match) shown++;
      });
      if (nbCount) {
        nbCount.textContent = shown + " / " + nbRows.length + " notebooks";
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Copy Email Button
     ------------------------------------------------------------------------ */
  var copyBtn = document.getElementById("copyEmailBtn");
  var copyFeedback = document.getElementById("copyFeedback");

  function copyEmail() {
    var email = "jaysorathiya107@gmail.com";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () {
        if (copyFeedback) {
          copyFeedback.textContent = "Copied " + email + " to clipboard.";
          setTimeout(function () { copyFeedback.textContent = ""; }, 3000);
        }
      }).catch(function () {
        if (copyFeedback) copyFeedback.textContent = "Email: " + email;
      });
    } else if (copyFeedback) {
      copyFeedback.textContent = "Email: " + email;
    }
  }

  if (copyBtn) copyBtn.addEventListener("click", copyEmail);

  /* ------------------------------------------------------------------------
     11. Native Command Palette (<dialog id="cmdPalette" closedby="any">)
     ------------------------------------------------------------------------ */
  var cmdDialog = document.getElementById("cmdPalette");
  var cmdTrigger = document.getElementById("cmdTrigger");
  var heroCmdBtn = document.getElementById("heroCmdBtn");
  var cmdInput = document.getElementById("cmdInput");
  var cmdList = document.getElementById("cmdList");

  var commands = [
    { label: "Jump to About & Live Clock", hint: "Section", run: function () { location.hash = "#profile"; } },
    { label: "Jump to Experience", hint: "Section", run: function () { location.hash = "#experience"; } },
    { label: "Jump to Selected Work", hint: "Section", run: function () { location.hash = "#work"; } },
    { label: "Jump to Core Skills", hint: "Section", run: function () { location.hash = "#skills"; } },
    { label: "Jump to Credentials", hint: "Section", run: function () { location.hash = "#credentials"; } },
    { label: "Jump to Contact", hint: "Section", run: function () { location.hash = "#contact"; } },
    { label: "Toggle Light / Matte-Black Theme", hint: "Theme", run: toggleTheme },
    { label: "Copy Email Address", hint: "Action", run: copyEmail },
    { label: "Download Resume PDF", hint: "File", run: function () { window.open("resume.pdf", "_blank", "noopener"); } },
    { label: "Open Merton Live Demo", hint: "External", run: function () { window.open("https://jays92.github.io/merton-credit-model/", "_blank", "noopener"); } },
    { label: "Open GitHub Profile", hint: "External", run: function () { window.open("https://github.com/JAYS92", "_blank", "noopener"); } },
    { label: "Open LinkedIn Profile", hint: "External", run: function () { window.open("https://www.linkedin.com/in/jay-sorathiya/", "_blank", "noopener"); } }
  ];

  var filtered = commands.slice();
  var selectedIdx = 0;

  function renderCommands() {
    if (!cmdList) return;
    if (!filtered.length) {
      cmdList.innerHTML = '<li class="cmd-empty">No matching commands.</li>';
      return;
    }
    cmdList.innerHTML = filtered
      .map(function (c, i) {
        return (
          '<li role="option" aria-selected="' + String(i === selectedIdx) + '">' +
          '<button type="button" class="cmd-item' + (i === selectedIdx ? " is-selected" : "") + '" data-idx="' + i + '">' +
          "<span>" + c.label + "</span>" +
          '<span class="cmd-hint">' + c.hint + "</span>" +
          "</button></li>"
        );
      })
      .join("");
  }

  function openPalette() {
    if (!cmdDialog || typeof cmdDialog.showModal !== "function") return;
    if (cmdInput) cmdInput.value = "";
    filtered = commands.slice();
    selectedIdx = 0;
    renderCommands();
    cmdDialog.showModal();
    if (cmdInput) cmdInput.focus();
  }

  function runCommand(idx) {
    var cmd = filtered[idx];
    if (!cmd) return;
    cmdDialog.close();
    cmd.run();
  }

  if (cmdDialog) {
    if (cmdTrigger) cmdTrigger.addEventListener("click", openPalette);
    if (heroCmdBtn) heroCmdBtn.addEventListener("click", openPalette);

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdDialog.open) cmdDialog.close();
        else openPalette();
      }
    });

    if (cmdInput) {
      cmdInput.addEventListener("input", function () {
        var q = cmdInput.value.trim().toLowerCase();
        filtered = commands.filter(function (c) {
          return c.label.toLowerCase().indexOf(q) !== -1 || c.hint.toLowerCase().indexOf(q) !== -1;
        });
        selectedIdx = 0;
        renderCommands();
      });

      cmdInput.addEventListener("keydown", function (e) {
        if (!filtered.length) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          selectedIdx = (selectedIdx + 1) % filtered.length;
          renderCommands();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
          renderCommands();
        } else if (e.key === "Enter") {
          e.preventDefault();
          runCommand(selectedIdx);
        }
      });
    }

    if (cmdList) {
      cmdList.addEventListener("click", function (e) {
        var btn = e.target.closest(".cmd-item");
        if (btn) runCommand(parseInt(btn.getAttribute("data-idx"), 10));
      });
    }

    /* Reset returnValue per modern-web-guidance dialog best practices */
    cmdDialog.addEventListener("close", function () {
      cmdDialog.returnValue = "";
    });

    /* Safari fallback for <dialog closedby="any"> */
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      var outside = function (e) {
        var r = cmdDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var pressedOutside = false;
      cmdDialog.addEventListener("pointerdown", function (e) { pressedOutside = outside(e); });
      cmdDialog.addEventListener("pointerup", function (e) {
        if (pressedOutside && outside(e)) cmdDialog.close();
      });
    }
  }

  /* Footer copyright year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
