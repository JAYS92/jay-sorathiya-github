(function () {
  "use strict";

  /* Standard normal PDF & CDF (Abramowitz & Stegun 7.1.26) */
  function normPdf(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  }

  function normCdf(x) {
    var sign = x < 0 ? -1 : 1;
    var z = Math.abs(x) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * z);
    var a1 = 0.254829592;
    var a2 = -0.284496736;
    var a3 = 1.421413741;
    var a4 = -1.453152027;
    var a5 = 1.061405429;
    var erf = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-z * z);
    return 0.5 * (1 + sign * erf);
  }

  /* Mobile navigation toggle */
  var menuBtn = document.getElementById("menuToggle");
  var nav = document.getElementById("primaryNav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Active section highlight in header */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'))
    .filter(function (a) { return a.getAttribute("href") !== "#contact"; });
  var sections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = "#" + entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === id);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* Copy email button */
  var copyBtn = document.getElementById("copyEmailBtn");
  var copyFeedback = document.getElementById("copyFeedback");
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyFeedback.textContent = "Copied " + email + " to clipboard.";
          setTimeout(function () { copyFeedback.textContent = ""; }, 3000);
        }).catch(function () {
          copyFeedback.textContent = email;
        });
      } else {
        copyFeedback.textContent = email;
      }
    });
  }

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Interactive Merton Preview Console (homepage) */
  var levRange = document.getElementById("levRange");
  var volRange = document.getElementById("volRange");
  var driftRange = document.getElementById("driftRange");
  var svg = document.getElementById("mertonPreviewSvg");

  if (levRange && volRange && driftRange && svg) {
    var levOut = document.getElementById("levOut");
    var volOut = document.getElementById("volOut");
    var driftOut = document.getElementById("driftOut");
    var outDD = document.getElementById("outDD");
    var outPD = document.getElementById("outPD");
    var outSpread = document.getElementById("outSpread");
    var pdCell = document.getElementById("pdCell");
    var tailCaption = document.getElementById("tailCaption");

    function formatPd(pd) {
      var pct = pd * 100;
      if (pct < 0.01) return pct.toFixed(4) + "%";
      if (pct < 1) return pct.toFixed(2) + "%";
      return pct.toFixed(2) + "%";
    }

    function drawNormalChart(dd) {
      var W = 460;
      var H = 175;
      var padL = 22;
      var padR = 22;
      var padT = 22;
      var padB = 28;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;
      var xMin = -4.2;
      var xMax = 4.2;
      var maxPdf = normPdf(0);

      function sx(x) {
        return padL + ((x - xMin) / (xMax - xMin)) * plotW;
      }
      function sy(y) {
        return padT + plotH - (y / (maxPdf * 1.08)) * plotH;
      }

      var baseY = padT + plotH;
      var steps = 120;
      var curveD = "";
      for (var i = 0; i <= steps; i++) {
        var x = xMin + (i / steps) * (xMax - xMin);
        var px = sx(x).toFixed(2);
        var py = sy(normPdf(x)).toFixed(2);
        curveD += (i === 0 ? "M" : "L") + px + "," + py;
      }

      var cut = Math.max(xMin, Math.min(xMax, -dd));
      var tailD = "M" + sx(xMin).toFixed(2) + "," + baseY.toFixed(2);
      var tailSteps = 60;
      for (var j = 0; j <= tailSteps; j++) {
        var tx = xMin + (j / tailSteps) * (cut - xMin);
        tailD += "L" + sx(tx).toFixed(2) + "," + sy(normPdf(tx)).toFixed(2);
      }
      tailD += "L" + sx(cut).toFixed(2) + "," + baseY.toFixed(2) + "Z";

      var isElevated = dd < 2.0;
      var tailFill = isElevated ? "rgba(251, 191, 36, 0.34)" : "rgba(94, 194, 183, 0.32)";
      var cutStroke = isElevated ? "#FBBF24" : "#5EC2B7";

      var ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
      var tickSvg = ticks.map(function (t) {
        var x = sx(t).toFixed(2);
        return (
          '<line x1="' + x + '" y1="' + baseY + '" x2="' + x + '" y2="' + (baseY + 4) + '" stroke="rgba(255,255,255,0.22)" />' +
          '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" fill="#8FA0B5" font-size="9" font-family="IBM Plex Mono, monospace">' + t + '</text>'
        );
      }).join("");

      var cutX = sx(cut);
      var labelAnchor = cut < -2.6 ? "start" : cut > 2.6 ? "end" : "middle";
      var labelX = cut < -2.6 ? cutX + 4 : cut > 2.6 ? cutX - 4 : cutX;
      var zeroX = sx(0).toFixed(2);

      svg.innerHTML =
        '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '" stroke="rgba(255,255,255,0.25)" stroke-width="1" />' +
        '<line x1="' + zeroX + '" y1="' + padT + '" x2="' + zeroX + '" y2="' + baseY + '" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3,3" />' +
        '<path d="' + tailD + '" fill="' + tailFill + '" />' +
        '<path d="' + curveD + '" fill="none" stroke="#E2E8F0" stroke-width="1.75" />' +
        '<line x1="' + cutX.toFixed(2) + '" y1="' + (padT + 4) + '" x2="' + cutX.toFixed(2) + '" y2="' + baseY + '" stroke="' + cutStroke + '" stroke-width="1.5" stroke-dasharray="4,3" />' +
        '<text x="' + labelX.toFixed(2) + '" y="' + (padT - 5) + '" text-anchor="' + labelAnchor + '" fill="' + cutStroke + '" font-size="9.5" font-family="IBM Plex Mono, monospace">−DD = ' + (-dd).toFixed(2) + '</text>' +
        tickSvg;
    }

    function updatePreview() {
      var lev = parseFloat(levRange.value) / 100;
      var vol = parseFloat(volRange.value) / 100;
      var mu = parseFloat(driftRange.value) / 100;
      var T = 1;

      levOut.textContent = Math.round(lev * 100) + "%";
      volOut.textContent = Math.round(vol * 100) + "%";
      driftOut.textContent = (mu * 100).toFixed(1) + "%";

      var dd = (Math.log(1 / lev) + (mu - 0.5 * vol * vol) * T) / (vol * Math.sqrt(T));
      var pd = normCdf(-dd);
      var lgd = 0.45;
      var spreadBps = (-Math.log(Math.max(1e-9, 1 - lgd * pd)) / T) * 10000;

      outDD.textContent = dd.toFixed(2) + " σ";
      outPD.textContent = formatPd(pd);
      outSpread.textContent = spreadBps < 1000 ? Math.round(spreadBps) + " bps" : (spreadBps / 100).toFixed(1) + "%";

      pdCell.classList.toggle("is-warn", pd >= 0.025);
      pdCell.classList.toggle("is-highlight", pd < 0.025);
      tailCaption.textContent = "Shaded tail: P(Z ≤ " + (-dd).toFixed(2) + ")";

      drawNormalChart(dd);
    }

    levRange.addEventListener("input", updatePreview);
    volRange.addEventListener("input", updatePreview);
    driftRange.addEventListener("input", updatePreview);
    updatePreview();
  }
})();
