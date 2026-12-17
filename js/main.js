/* Site behaviour. No dependencies, no inline handlers (CSP-safe).
   Hours come from data/hours.json so the owner edits one file. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initNav();
    initReveals();
    initCounters();
    initTabs();
    initHours();
    initForms();
    initMarquee();
    initFilters();
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  });

  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  /* Scroll-triggered reveals, staggered 100ms within each parent */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var n = groups.get(p) || 0;
      el.style.setProperty("--i", String(Math.min(n, 8)));
      groups.set(p, n + 1);
    });
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Count-ups: 0 -> data-count when scrolled into view. Real value stays readable for screen readers. */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var format = function (el, v) {
      var d = parseInt(el.dataset.decimals || "0", 10);
      return (el.dataset.prefix || "") + v.toFixed(d) + (el.dataset.suffix || "");
    };
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    var run = function (el) {
      var target = parseFloat(el.dataset.count);
      var duration = 1800, start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duration, 1);
        el.textContent = format(el, target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      var sr = document.createElement("span");
      sr.className = "visually-hidden";
      sr.textContent = format(el, parseFloat(el.dataset.count));
      el.after(sr);
      el.setAttribute("aria-hidden", "true");
      el.textContent = format(el, 0);
      io.observe(el);
    });
  }

  /* Pause button for any scrolling strip (WCAG 2.2.2) */
  function initMarquee() {
    document.querySelectorAll("[data-marquee-toggle]").forEach(function (btn) {
      var wrap = btn.closest("[data-marquee]");
      btn.addEventListener("click", function () {
        var paused = wrap.classList.toggle("is-paused");
        btn.setAttribute("aria-pressed", String(paused));
        btn.textContent = paused ? "Play" : "Pause";
      });
    });
  }

  /* Filter chips: buttons with data-filter inside [data-filter-group] show items whose data-cat matches. */
  function initFilters() {
    document.querySelectorAll("[data-filter-group]").forEach(function (group) {
      var target = document.getElementById(group.dataset.filterGroup);
      if (!target) return;
      var btns = group.querySelectorAll("[data-filter]");
      var live = document.querySelector("[data-filter-count]");
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          var f = b.dataset.filter, shown = 0;
          btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          target.querySelectorAll("[data-cat]").forEach(function (item) {
            var on = f === "all" || item.dataset.cat.split(" ").indexOf(f) !== -1;
            item.hidden = !on;
            if (on) { shown++; item.classList.add("is-in"); }
          });
          if (live) live.textContent = "Showing " + shown + (shown === 1 ? " item" : " items") + ".";
        });
      });
    });
  }

  /* Accessible tabs (arrow keys, Home/End). data-tabs-auto="time" picks a tab by Central Time:
     each tab may carry data-from="HH:MM" data-to="HH:MM". */
  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
      var select = function (tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t, false); });
        t.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === "Home") n = tabs[0];
          if (e.key === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
      var start = tabs[0];
      if (root.dataset.tabsAuto === "time") {
        var now = centralNow(0).minutes;
        tabs.forEach(function (t) {
          if (t.dataset.from && t.dataset.to && now >= toMin(t.dataset.from) && now < toMin(t.dataset.to)) start = t;
        });
        var note = root.querySelector("[data-tabs-note]");
        if (note && start !== tabs[0]) note.textContent = note.dataset.alt || "";
      }
      if (start) select(start, false);
    });
  }

  /* ---------------------------------------------------------------------
     Live hours, computed in Central Time for every visitor.
     Each day is a list of [open, close] ranges, so split shifts work.
     --------------------------------------------------------------------- */
  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var DAY_NAMES = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function initHours() {
    if (!document.querySelector("[data-status], [data-live], [data-week]")) return;
    var render = function (cfg) {
      update(cfg);
      setInterval(function () { update(cfg); }, 30000);
    };
    fetch("data/hours.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("hours"); return r.json(); })
      .then(function (cfg) { render(sanitize(cfg)); })
      .catch(function () { /* leave the static hours in the HTML */ });
  }

  function cleanRanges(v) {
    if (!Array.isArray(v)) return [];
    return v.filter(function (r) {
      return Array.isArray(r) && TIME_RE.test(r[0]) && TIME_RE.test(r[1]) && toMin(r[1]) > toMin(r[0]);
    }).slice(0, 4);
  }
  function sanitize(cfg) {
    var out = { weekly: {}, exceptions: [], notice: "" };
    if (!cfg || typeof cfg !== "object") cfg = {};
    DAYS.forEach(function (d) { out.weekly[d] = cleanRanges(cfg.weekly && cfg.weekly[d]); });
    (Array.isArray(cfg.exceptions) ? cfg.exceptions : []).forEach(function (e) {
      if (!e || !DATE_RE.test(e.date)) return;
      out.exceptions.push({ date: e.date, closed: !!e.closed, ranges: cleanRanges(e.hours),
        label: typeof e.label === "string" ? e.label.slice(0, 60) : "" });
    });
    if (typeof cfg.notice === "string") out.notice = cfg.notice.slice(0, 200);
    return out;
  }

  function centralNow(offsetDays) {
    var d = new Date(Date.now() + (offsetDays || 0) * 864e5);
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short"
    }).formatToParts(d);
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, day: o.weekday.toLowerCase().slice(0, 3),
      minutes: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
  }
  function toMin(t) { var p = t.split(":"); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }
  function fmt(t) {
    var m = toMin(t), h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap;
  }
  function dur(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    return ((h ? h + " hr " : "") + (m ? m + " min" : "")).trim();
  }
  function dayHours(cfg, info) {
    var ex = cfg.exceptions.filter(function (e) { return e.date === info.date; })[0];
    if (ex) {
      if (ex.closed) return { ranges: [], label: ex.label };
      if (ex.ranges.length) return { ranges: ex.ranges, label: ex.label };
    }
    return { ranges: cfg.weekly[info.day] || [], label: "" };
  }

  function update(cfg) {
    var now = centralNow(0);
    var today = dayHours(cfg, now);
    var state, sub, isOpen = false, closeAt = null;

    var cur = today.ranges.filter(function (r) { return now.minutes >= toMin(r[0]) && now.minutes < toMin(r[1]); })[0];
    var later = today.ranges.filter(function (r) { return now.minutes < toMin(r[0]); })[0];
    if (cur) {
      isOpen = true; closeAt = cur[1];
      var left = toMin(cur[1]) - now.minutes;
      state = "Open now";
      sub = "Until " + fmt(cur[1]) + (left <= 90 ? " (closes in " + dur(left) + ")" : "") + ".";
    } else if (later) {
      state = "Closed, opens at " + fmt(later[0]);
      sub = "Opens in " + dur(toMin(later[0]) - now.minutes) + ".";
    } else {
      var next = null, label = "";
      for (var i = 1; i <= 7; i++) {
        var info = centralNow(i), h = dayHours(cfg, info);
        if (h.ranges.length) { next = h.ranges[0]; label = i === 1 ? "tomorrow" : DAY_NAMES[info.day]; break; }
      }
      state = today.label && !today.ranges.length ? "Closed today (" + today.label + ")" : "Closed now";
      sub = next ? "Opens " + label + " at " + fmt(next[0]) + "." : "Call for hours.";
    }

    document.querySelectorAll("[data-live]").forEach(function (live) {
      live.classList.toggle("is-open", isOpen);
      live.classList.toggle("is-closed", !isOpen);
      var s = live.querySelector("[data-live-state]"), b = live.querySelector("[data-live-sub]");
      if (s) s.textContent = state;
      if (b) b.textContent = sub;
    });
    document.querySelectorAll("[data-status]").forEach(function (pill) {
      pill.classList.toggle("is-open", isOpen);
      pill.classList.toggle("is-closed", !isOpen);
      var t = pill.querySelector("[data-status-text]");
      if (t) t.textContent = isOpen ? "Open now · until " + fmt(closeAt) : state;
    });

    document.querySelectorAll("[data-week] tr[data-day]").forEach(function (tr) { tr.classList.remove("is-today", "is-exception"); });
    for (var d = 0; d < 7; d++) {
      var info2 = centralNow(d), h2 = dayHours(cfg, info2);
      var row = document.querySelector('[data-week] tr[data-day="' + info2.day + '"]');
      if (!row) continue;
      var cell = row.querySelector("td");
      cell.textContent = h2.ranges.length
        ? h2.ranges.map(function (r) { return fmt(r[0]) + " – " + fmt(r[1]); }).join(", ")
        : "Closed";
      if (h2.label) { cell.textContent += " (" + h2.label + ")"; row.classList.add("is-exception"); }
      if (d === 0) row.classList.add("is-today");
    }
    var notice = document.querySelector("[data-notice]");
    if (notice) { notice.textContent = cfg.notice || ""; notice.hidden = !cfg.notice; }
  }

  /* ---------------------------------------------------------------------
     Forms: client-side checks for a good experience only. A live site must
     validate again on the server. Rules come from data-rule on each field.
     --------------------------------------------------------------------- */
  function initForms() {
    var phoneOk = function (v) { return /^[0-9()+.\-\s]{10,20}$/.test(v) && v.replace(/\D/g, "").length >= 10; };
    var RULES = {
      name: function (v) { return v.length >= 2 && v.length <= 80 ? "" : "Please enter your name."; },
      phone: function (v) { return phoneOk(v) ? "" : "Please enter a 10-digit phone number, like 512-555-0123."; },
      email: function (v) { return !v || /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i.test(v) ? "" : "That email doesn't look right."; },
      required: function (v) { return v ? "" : "Please fill this in."; },
      future: function (v) { return v && v >= centralNow(0).date ? "" : "Pick today or a later date."; },
      message: function (v) { return v.length <= 1000 ? "" : "Please keep it under 1,000 characters."; }
    };
    document.querySelectorAll("form[data-form]").forEach(function (form) {
      var status = form.querySelector("[data-form-status]");
      var fields = Array.prototype.slice.call(form.querySelectorAll("[data-rule]"));
      form.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = centralNow(0).date; d.max = centralNow(90).date; });
      var check = function (f) {
        var msg = RULES[f.dataset.rule] ? RULES[f.dataset.rule](f.value.trim()) : "";
        f.setAttribute("aria-invalid", msg ? "true" : "false");
        var err = document.getElementById(f.id + "-err");
        if (err) err.textContent = msg;
        return !msg;
      };
      fields.forEach(function (f) { f.addEventListener("blur", function () { if (f.value) check(f); }); });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var hp = form.querySelector('[name="website"]');
        if (hp && hp.value) return;
        var bad = null;
        fields.forEach(function (f) { if (!check(f) && !bad) bad = f; });
        if (bad) { bad.focus(); if (status) status.textContent = ""; return; }
        // TODO before launch: POST to the shop's form service and validate again on the server.
        if (status) status.textContent = form.dataset.success || "Thanks! This is a demo, so nothing was sent.";
        form.reset();
      });
    });
  }
})();
