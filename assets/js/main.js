/* Nea Greek website – shared script. No libraries, no tracking. */

// ▼▼ Fill this in when the app is live on the App Store (for example "https://apps.apple.com/app/id1234567890"). ▼▼
const APP_STORE_URL = "";
// ▲▲ The site text already says the app is available. Fill this in BEFORE you make the website public. ▲▲
// (While it is empty, the "Get the App" buttons only scroll to the last section of the home page.)

(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var root = doc.getAttribute("data-root") || "";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  // Opened from a local folder? Folder links need "index.html" to work.
  if (location.protocol === "file:") {
    $$("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (/^(https?:|mailto:|#)/.test(h)) return;
      var parts = h.split("#");
      if (/\/$/.test(parts[0])) a.setAttribute("href", parts[0] + "index.html" + (parts[1] ? "#" + parts[1] : ""));
    });
  }

  // "Get the App" buttons
  $$("[data-appstore]").forEach(function (a) {
    if (APP_STORE_URL) {
      a.setAttribute("href", APP_STORE_URL);
      a.setAttribute("rel", "noopener");
    } else {
      a.setAttribute("href", root + (location.protocol === "file:" ? "index.html" : "") + "#get");
    }
  });

  // mobile menu
  var btn = $(".menu-btn"), nav = document.getElementById("site-nav");
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("open", open);
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  }

  // reveal on scroll (fallback; browsers with CSS scroll-driven animation ignore this)
  var cssDriven = window.CSS && CSS.supports && CSS.supports("animation-timeline: view()");
  var reveals = $$(".reveal");
  if (reduce || cssDriven || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // ---------- scroll-driven scene ----------
  var layers = $$(".scene-layer"), vid = null;
  window.addEventListener("load", function () {
    layers.forEach(function (el) { if (el.dataset.bg) el.style.backgroundImage = "url(" + el.dataset.bg + ")"; });
    // Optional: a short looping video on the last background (assets/video/harbour.mp4). If the file is missing, the photo stays.
    var last = layers[layers.length - 1];
    var saveData = navigator.connection && navigator.connection.saveData;
    if (last && last.dataset.video && !reduce && !saveData && !inner) {
      var v = document.createElement("video");
      v.className = "scene-video"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
      v.setAttribute("aria-hidden", "true"); v.setAttribute("muted", "");
      v.addEventListener("canplay", function () {
        v.classList.add("ready");
        setTimeout(function () { last.style.backgroundImage = "none"; }, 1700); // the video now stands in for the photo, so there is no double image
      });
      v.addEventListener("error", function () { v.remove(); });
      v.src = last.dataset.video;
      last.appendChild(v);
      vid = v;
      if (harbour) { v.preload = "auto"; v.load(); var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); }
      requestAnimationFrame(function () { update(); });
    }
  });
  var inner = document.body.classList.contains("inner");
  var heroPhones = $(".hero-phones");
  var stage = $(".stage"), stageImgs = $$(".stage .phone-stack > img, .stage .phone-stack > video"), stops = $$(".stops .stop");
  var ticking = false;

  // ---------- demo videos: muted, looping screen recordings inside the phones (the podcast one can also play with sound) ----------
  var demoVids = $$("video.demo-video"), soundOn = false;
  var pod = document.getElementById("podcast"), podBtn = pod && $(".sound-btn", pod);
  var soundVids = demoVids.filter(function (v) { return v.classList.contains("podcast-video"); });
  var stageVids = demoVids.filter(function (v) { return v.closest(".stage"); }).map(function (v) { return { v: v, k: stageImgs.indexOf(v) }; });
  function vLoad(v) { if (v && !v.getAttribute("src")) { v.src = v.dataset.src; v.load(); } }
  function vPlay(v) { if (!v) return; vLoad(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  function setSound(on) {
    soundOn = on;
    soundVids.forEach(function (v) { v.muted = !on; });
    if (podBtn) {
      podBtn.setAttribute("aria-pressed", on ? "true" : "false");
      $(".sound-label", podBtn).textContent = on ? "Sound on. Tap to mute" : "Play with sound";
    }
  }
  function vPause(v) {
    if (!v.paused) v.pause();
    if (soundOn && v.classList.contains("podcast-video")) setSound(false);
  }
  function visibleSound() { return soundVids.filter(function (v) { return v.offsetParent !== null; })[0] || null; }
  if (demoVids.length && "IntersectionObserver" in window) {
    if (podBtn) podBtn.addEventListener("click", function () {
      var v = visibleSound(); if (!v) return;
      if (soundOn) { setSound(false); return; }
      setSound(true); v.currentTime = 0; vPlay(v);
    });
    demoVids.forEach(function (v) {
      var near = v.closest(".stop") || v.closest(".feature") || v.parentNode;
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vLoad(v); }); }, { rootMargin: "100% 0px" }).observe(near);
      if (v.closest(".stage")) return; // the sticky phone is driven by update() below
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (v.offsetParent === null) return;
          if (e.intersectionRatio >= 0.5 && !reduce) vPlay(v);
          else if (e.intersectionRatio < 0.5) vPause(v);
        });
      }, { threshold: [0, 0.5] }).observe(v.closest(".phone"));
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { demoVids.forEach(function (v) { if (!v.paused) v.pause(); }); if (soundOn) setSound(false); return; }
      demoVids.forEach(function (v) {
        if (v.closest(".stage") || v.offsetParent === null || reduce) return;
        var r = v.getBoundingClientRect();
        if (r.top < innerHeight * 0.75 && r.bottom > innerHeight * 0.25) vPlay(v);
      });
      onScroll();
    });
  }
  var getEl = document.getElementById("get"), priceEl = document.getElementById("pricing-teaser");
  var home = !!(getEl && priceEl) && !inner, harbour = false, harbourTimer = null;
  function setHarbour(on) {
    harbour = on;
    var pair = [layers[layers.length - 2], layers[layers.length - 1]];
    if (!reduce) {
      pair.forEach(function (el) { el.classList.add("swap", "timed"); });
      setTimeout(function () { pair.forEach(function (el) { el.classList.remove("swap", "timed"); }); }, 1950);
    }
    clearTimeout(harbourTimer);
    if (!vid) return;
    if (on) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
    else harbourTimer = setTimeout(function () { if (!harbour) { vid.pause(); try { vid.currentTime = 0; } catch (e) {} } }, 2000);
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight, sy = window.scrollY || window.pageYOffset;
    var docH = Math.max(1, doc.scrollHeight - vh);
    var p = clamp(sy / docH, 0, 1);
    doc.style.setProperty("--p", p.toFixed(3));

    // On the home page the harbour (last photo or video) arrives when the "Get the App" section does.
    // It is a timed, softly blurred cross-fade, so it looks smooth at any scroll speed.
    var f = 0, pos;
    if (home) {
      f = clamp((vh * 0.85 - getEl.getBoundingClientRect().top) / (vh * 0.55), 0, 1);
      var end = priceEl.getBoundingClientRect().top + sy - vh * 0.35;
      pos = clamp(sy / Math.max(1, end), 0, 1) * (layers.length - 2);
      if (!harbour && f > 0.3) setHarbour(true);
      else if (harbour && f < 0.12) setHarbour(false);
    } else {
      pos = inner ? 1 + p : p * (layers.length - 1);
      var footEl = inner ? $(".site-footer") : null;
      if (footEl) { var fr = footEl.getBoundingClientRect(); f = clamp((vh - fr.top) / Math.max(1, fr.height * 0.9), 0, 1); }
    }

    if (vid && p > 0.3 && vid.preload !== "auto") { vid.preload = "auto"; vid.load(); }

    // five photos, dawn to blue hour, cross-fading with a slow drift
    if (layers.length) {
      layers.forEach(function (el, i) {
        var o = clamp(1 - Math.abs(pos - i), 0, 1);
        if (home) o = i === layers.length - 1 ? (harbour ? 1 : 0) : (harbour ? 0 : o);
        else if (inner) o = i === layers.length - 1 ? f : o * (1 - f);
        el.style.opacity = o.toFixed(3);
        if (!reduce) el.style.transform = "translate3d(0," + (-p * 3).toFixed(2) + "%,0) scale(" + (1.06 + p * 0.05).toFixed(3) + ")";
      });
    }

    // hero phones drift apart as you leave the hero
    if (heroPhones && !reduce) {
      var hp = clamp(sy / (vh * 0.9), 0, 1);
      heroPhones.style.setProperty("--hp", hp.toFixed(3));
    }

    // the big phone: changes side and screen as you pass each stop
    if (stage && stops.length && getComputedStyle(stage).display !== "none") {
      var mid = vh * 0.5, centers = stops.map(function (s) { var r = s.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
      var side = function (i) { return i % 2 === 0 ? 1 : -1; };
      var x = side(0), idx = 0;
      if (centers[0] <= 0) {
        var i = 0;
        while (i < stops.length - 1 && centers[i + 1] <= 0) i++;
        if (i >= stops.length - 1) { x = side(stops.length - 1); }
        else {
          var t = clamp(-centers[i] / (centers[i + 1] - centers[i]), 0, 1);
          t = t * t * (3 - 2 * t);
          x = side(i) + (side(i + 1) - side(i)) * t;
        }
      }
      var best = 0, bd = 1e9;
      centers.forEach(function (c, k) { if (Math.abs(c) < bd) { bd = Math.abs(c); best = k; } });
      idx = best;
      stage.style.setProperty("--x", reduce ? side(idx) : x.toFixed(3));
      // after the last stop the phone leaves, so it never covers the pricing and "Get the App" cards
      var gone = clamp(-centers[centers.length - 1] / (vh * 0.3), 0, 1);
      stage.style.opacity = (1 - gone).toFixed(3);
      stage.style.visibility = gone >= 1 ? "hidden" : "visible";
      stageImgs.forEach(function (img, k) { img.classList.toggle("on", k === idx); });
      stageVids.forEach(function (o) {
        if (idx >= o.k - 1) vLoad(o.v);
        if (idx === o.k && gone < 1) { if (o.v.paused && !reduce) vPlay(o.v); }
        else vPause(o.v);
      });
    }

  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", update);
  update();
})();
