(function () {
  "use strict";

  /* Two-state color-scheme toggle (reverts to system when matching OS preference) */
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeToggle = document.getElementById("themeToggle");
  var systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      var val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(stored) {
    if (!schemeMeta) return;
    schemeMeta.content = stored || "light dark";
  }

  function getRenderedScheme() {
    var stored = getStoredScheme();
    if (stored) return stored;
    return systemDarkQuery.matches ? "dark" : "light";
  }

  if (themeToggle && schemeMeta) {
    themeToggle.addEventListener("click", function () {
      var target = getRenderedScheme() === "dark" ? "light" : "dark";
      var systemScheme = systemDarkQuery.matches ? "dark" : "light";
      var nextStored = target === systemScheme ? null : target;

      try {
        if (nextStored) {
          localStorage.setItem("color-scheme", nextStored);
        } else {
          localStorage.removeItem("color-scheme");
        }
      } catch (e) {}

      applyScheme(nextStored);
    });

    window.addEventListener("storage", function (event) {
      if (event.key === "color-scheme") {
        applyScheme(getStoredScheme());
      }
    });
  }

  /* Mobile navigation toggle */
  var menuBtn = document.getElementById("menuToggle");
  var navList = document.getElementById("primaryNav");

  if (menuBtn && navList) {
    menuBtn.addEventListener("click", function () {
      var open = navList.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    navList.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        navList.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navList.classList.contains("open")) {
        navList.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* Highlight active section in navigation (paired with non-color underline in CSS) */
  var navLinks = Array.prototype.slice
    .call(document.querySelectorAll('.nav-list a[href^="#"]'))
    .filter(function (a) {
      return a.getAttribute("href") !== "#contact";
    });

  var sections = navLinks
    .map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = "#" + entry.target.id;
            navLinks.forEach(function (a) {
              var active = a.getAttribute("href") === id;
              a.classList.toggle("is-active", active);
              if (active) {
                a.setAttribute("aria-current", "true");
              } else {
                a.removeAttribute("aria-current");
              }
            });
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* Copy email to clipboard */
  var copyBtn = document.getElementById("copyEmailBtn");
  var copyFeedback = document.getElementById("copyFeedback");

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            copyFeedback.textContent = "Copied " + email + " to clipboard.";
            setTimeout(function () {
              copyFeedback.textContent = "";
            }, 3000);
          })
          .catch(function () {
            copyFeedback.textContent = "Email: " + email;
          });
      } else {
        copyFeedback.textContent = "Email: " + email;
      }
    });
  }

  /* Current copyright year */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
