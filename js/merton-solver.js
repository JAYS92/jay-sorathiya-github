(function () {
  "use strict";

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

  /* 2x2 Newton-Raphson solver for Merton (1974) unobserved (V, sigmaV) */
  function solveMerton(E, sigmaE, D, r, T, mu) {
    var discD = D * Math.exp(-r * T);
    var V = E + discD;
    var sigmaV = Math.max(0.05, Math.min(1.5, sigmaE * (E / Math.max(1e-6, V))));
    var sqrtT = Math.sqrt(T);
    var maxIter = 80;
    var tol = 1e-10;
    var iter = 0;
    var residual = Infinity;

    for (iter = 1; iter <= maxIter; iter++) {
      var d1 = (Math.log(V / D) + (r + 0.5 * sigmaV * sigmaV) * T) / (sigmaV * sqrtT);
      var d2 = d1 - sigmaV * sqrtT;
      var Nd1 = normCdf(d1);
      var Nd2 = normCdf(d2);
      var nd1 = normPdf(d1);

      var f1 = V * Nd1 - discD * Nd2 - E;
      var f2 = Nd1 * sigmaV * V - sigmaE * E;
      residual = Math.max(Math.abs(f1) / Math.max(1, E), Math.abs(f2) / Math.max(1, sigmaE * E));

      if (residual < tol) {
        break;
      }

      /* Analytical Jacobian */
      var J11 = Nd1;
      var J12 = V * nd1 * sqrtT;
      var J21 = sigmaV * Nd1 + nd1 / sqrtT;
      var J22 = V * (Nd1 - nd1 * d2);

      var det = J11 * J22 - J12 * J21;
      if (!isFinite(det) || Math.abs(det) < 1e-16) {
        return { ok: false, error: "Jacobian became singular for these inputs. Try less extreme leverage or volatility." };
      }

      var stepV = (-f1 * J22 + f2 * J12) / det;
      var stepS = (-J11 * f2 + J21 * f1) / det;

      /* Backtracking line search to keep V > 0 and sigmaV > 0 */
      var alpha = 1.0;
      var nextV = V + alpha * stepV;
      var nextS = sigmaV + alpha * stepS;
      while ((nextV <= D * 0.05 || nextS <= 0.001 || nextS > 3.0) && alpha > 1e-5) {
        alpha *= 0.5;
        nextV = V + alpha * stepV;
        nextS = sigmaV + alpha * stepS;
      }

      V = nextV;
      sigmaV = nextS;
    }

    if (!isFinite(V) || !isFinite(sigmaV) || residual > 1e-6) {
      return { ok: false, error: "Solver did not converge to tolerance. Check input ranges and try again." };
    }

    var dd = (Math.log(V / D) + (mu - 0.5 * sigmaV * sigmaV) * T) / (sigmaV * sqrtT);
    var pd = normCdf(-dd);
    var ddRN = (Math.log(V / D) + (r - 0.5 * sigmaV * sigmaV) * T) / (sigmaV * sqrtT);
    var pdRN = normCdf(-ddRN);
    var debtMarket = V - E;
    var spread = (-Math.log(Math.max(1e-12, debtMarket / D)) / T) - r;

    var spreadBps = Math.max(0, spread * 10000);
    return {
      ok: true,
      V: V,
      sigmaV: sigmaV,
      leverage: D / V,
      dd: dd,
      pd: pd,
      pdRN: pdRN,
      debtMarket: debtMarket,
      spreadBps: spreadBps,
      iter: iter,
      residual: residual
    };
  }

  var presets = {
    ig: { E: 120, sigmaE: 24, D: 65, r: 4.5, T: 1.0, mu: 4.5 },
    hy: { E: 48, sigmaE: 58, D: 78, r: 4.5, T: 1.0, mu: 4.5 },
    distressed: { E: 18, sigmaE: 95, D: 85, r: 4.5, T: 1.0, mu: 4.5 }
  };

  var inputs = {
    E: document.getElementById("inpE"),
    sigmaE: document.getElementById("inpSigmaE"),
    D: document.getElementById("inpD"),
    r: document.getElementById("inpR"),
    T: document.getElementById("inpT"),
    mu: document.getElementById("inpMu")
  };

  var out = {
    V: document.getElementById("resV"),
    sigmaV: document.getElementById("resSigmaV"),
    lev: document.getElementById("resLev"),
    dd: document.getElementById("resDD"),
    pd: document.getElementById("resPD"),
    spread: document.getElementById("resSpread"),
    iter: document.getElementById("diagIter"),
    resid: document.getElementById("diagResid"),
    debtVal: document.getElementById("diagDebtVal"),
    error: document.getElementById("solverError"),
    normalSvg: document.getElementById("normalSvg"),
    sensSvg: document.getElementById("sensSvg")
  };

  function fmtPd(pd) {
    var pct = pd * 100;
    if (pct < 0.001) return "< 0.001%";
    if (pct < 0.1) return pct.toFixed(3) + "%";
    return pct.toFixed(2) + "%";
  }

  function drawNormalSvg(dd) {
    var W = 380, H = 200, padL = 24, padR = 20, padT = 24, padB = 30;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xMin = -4.5, xMax = 4.5;
    var maxY = normPdf(0) * 1.08;
    var baseY = padT + plotH;

    function sx(x) { return padL + ((x - xMin) / (xMax - xMin)) * plotW; }
    function sy(y) { return padT + plotH - (y / maxY) * plotH; }

    var curve = "";
    for (var i = 0; i <= 120; i++) {
      var x = xMin + (i / 120) * (xMax - xMin);
      curve += (i === 0 ? "M" : "L") + sx(x).toFixed(2) + "," + sy(normPdf(x)).toFixed(2);
    }

    var cut = Math.max(xMin, Math.min(xMax, -dd));
    var tail = "M" + sx(xMin).toFixed(2) + "," + baseY.toFixed(2);
    for (var j = 0; j <= 60; j++) {
      var tx = xMin + (j / 60) * (cut - xMin);
      tail += "L" + sx(tx).toFixed(2) + "," + sy(normPdf(tx)).toFixed(2);
    }
    tail += "L" + sx(cut).toFixed(2) + "," + baseY.toFixed(2) + "Z";

    var warn = dd < 2.0;
    var fill = warn ? "rgba(180,83,9,0.24)" : "rgba(15,106,98,0.22)";
    var stroke = warn ? "#B45309" : "#0F6A62";

    var ticks = [-4, -2, 0, 2, 4].map(function (t) {
      var x = sx(t).toFixed(2);
      return '<text x="' + x + '" y="' + (H - 9) + '" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="IBM Plex Mono, monospace">' + t + '</text>';
    }).join("");

    var cutX = sx(cut);
    var anchor = cut < -2.6 ? "start" : cut > 2.6 ? "end" : "middle";
    var lx = cut < -2.6 ? cutX + 4 : cut > 2.6 ? cutX - 4 : cutX;

    out.normalSvg.innerHTML =
      '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '" stroke="#CBD5E1" />' +
      '<line x1="' + sx(0).toFixed(2) + '" y1="' + padT + '" x2="' + sx(0).toFixed(2) + '" y2="' + baseY + '" stroke="#E2E8F0" stroke-dasharray="3,3" />' +
      '<path d="' + tail + '" fill="' + fill + '" />' +
      '<path d="' + curve + '" fill="none" stroke="#0F172A" stroke-width="1.75" />' +
      '<line x1="' + cutX.toFixed(2) + '" y1="' + (padT + 2) + '" x2="' + cutX.toFixed(2) + '" y2="' + baseY + '" stroke="' + stroke + '" stroke-width="1.5" stroke-dasharray="4,3" />' +
      '<text x="' + lx.toFixed(2) + '" y="' + (padT - 6) + '" text-anchor="' + anchor + '" fill="' + stroke + '" font-size="10" font-family="IBM Plex Mono, monospace">−DD = ' + (-dd).toFixed(2) + '</text>' +
      ticks;
  }

  function drawSensitivitySvg(V, sigmaV, D, mu, T) {
    var W = 380, H = 200, padL = 42, padR = 18, padT = 20, padB = 32;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var baseY = padT + plotH;

    var minVol = Math.max(0.05, sigmaV - 0.15);
    var maxVol = Math.min(0.95, sigmaV + 0.15);
    var points = [];
    var maxPd = 0.01;

    for (var i = 0; i <= 50; i++) {
      var s = minVol + (i / 50) * (maxVol - minVol);
      var d = (Math.log(V / D) + (mu - 0.5 * s * s) * T) / (s * Math.sqrt(T));
      var p = normCdf(-d) * 100;
      if (p > maxPd) maxPd = p;
      points.push({ s: s, p: p });
    }
    maxPd = Math.max(1, maxPd * 1.15);

    function sx(s) { return padL + ((s - minVol) / (maxVol - minVol)) * plotW; }
    function sy(p) { return padT + plotH - (p / maxPd) * plotH; }

    var pathD = points.map(function (pt, idx) {
      return (idx === 0 ? "M" : "L") + sx(pt.s).toFixed(2) + "," + sy(pt.p).toFixed(2);
    }).join("");

    var curDd = (Math.log(V / D) + (mu - 0.5 * sigmaV * sigmaV) * T) / (sigmaV * Math.sqrt(T));
    var curPd = normCdf(-curDd) * 100;
    var cx = sx(sigmaV).toFixed(2);
    var cy = sy(curPd).toFixed(2);

    var yTicks = [0, 0.5, 1].map(function (frac) {
      var val = maxPd * frac;
      var y = sy(val).toFixed(2);
      return (
        '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#E2E8F0" />' +
        '<text x="' + (padL - 6) + '" y="' + (parseFloat(y) + 3) + '" text-anchor="end" fill="#64748B" font-size="9" font-family="IBM Plex Mono, monospace">' + val.toFixed(1) + '%</text>'
      );
    }).join("");

    var xTicks = [minVol, sigmaV, maxVol].map(function (val) {
      var x = sx(val).toFixed(2);
      return '<text x="' + x + '" y="' + (H - 10) + '" text-anchor="middle" fill="#64748B" font-size="9" font-family="IBM Plex Mono, monospace">' + (val * 100).toFixed(0) + '%</text>';
    }).join("");

    out.sensSvg.innerHTML =
      yTicks +
      '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '" stroke="#CBD5E1" />' +
      '<path d="' + pathD + '" fill="none" stroke="#0F6A62" stroke-width="2" />' +
      '<line x1="' + cx + '" y1="' + padT + '" x2="' + cx + '" y2="' + baseY + '" stroke="#0F172A" stroke-dasharray="3,3" stroke-opacity="0.4" />' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#0F6A62" stroke="#FFFFFF" stroke-width="1.5" />' +
      '<text x="' + cx + '" y="' + (padT - 5) + '" text-anchor="middle" fill="#0F172A" font-size="9.5" font-family="IBM Plex Mono, monospace">Current σᵥ</text>' +
      xTicks;
  }

  function run() {
    var E = parseFloat(inputs.E.value);
    var sigmaE = parseFloat(inputs.sigmaE.value) / 100;
    var D = parseFloat(inputs.D.value);
    var r = parseFloat(inputs.r.value) / 100;
    var T = parseFloat(inputs.T.value);
    var mu = parseFloat(inputs.mu.value) / 100;

    if (!isFinite(E) || !isFinite(sigmaE) || !isFinite(D) || !isFinite(r) || !isFinite(T) || !isFinite(mu) || E <= 0 || D <= 0 || sigmaE <= 0.01 || T <= 0.05) {
      out.error.style.display = "block";
      out.error.textContent = "Please enter positive values for E, D, σE (> 1%), and T (> 0.05 yrs).";
      return;
    }

    var res = solveMerton(E, sigmaE, D, r, T, mu);
    if (!res.ok) {
      out.error.style.display = "block";
      out.error.textContent = res.error;
      return;
    }

    out.error.style.display = "none";
    out.V.textContent = "$" + res.V.toFixed(2) + "M";
    out.sigmaV.textContent = (res.sigmaV * 100).toFixed(2) + "%";
    out.lev.textContent = (res.leverage * 100).toFixed(1) + "%";
    out.dd.textContent = res.dd.toFixed(2) + " σ";
    out.pd.textContent = fmtPd(res.pd);
    out.spread.textContent = res.spreadBps < 1000 ? Math.max(0, Math.round(res.spreadBps)) + " bps" : (res.spreadBps / 100).toFixed(2) + "%";
    out.iter.textContent = String(res.iter);
    out.resid.textContent = res.residual.toExponential(2);
    out.debtVal.textContent = "$" + res.debtMarket.toFixed(2) + "M";

    drawNormalSvg(res.dd);
    drawSensitivitySvg(res.V, res.sigmaV, D, mu, T);
  }

  Object.keys(inputs).forEach(function (k) {
    inputs[k].addEventListener("input", run);
  });

  var presetBtns = document.querySelectorAll(".preset-btn");
  presetBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-preset");
      var p = presets[key];
      if (!p) return;
      presetBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      inputs.E.value = p.E;
      inputs.sigmaE.value = p.sigmaE;
      inputs.D.value = p.D;
      inputs.r.value = p.r;
      inputs.T.value = p.T;
      inputs.mu.value = p.mu;
      run();
    });
  });

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  run();
})();
