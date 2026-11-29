/* yukisan.tech — small, hand-written. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "yuki:theme";

  /* ── theme ─────────────────────────────────────────────────────────── */
  var themeBtn = document.getElementById("theme");
  var themeValue = document.getElementById("theme-value");
  var metaColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, remember) {
    root.setAttribute("data-theme", theme);
    if (themeValue) themeValue.textContent = theme;
    if (themeBtn) themeBtn.setAttribute("aria-label", "Toggle colour theme, currently " + theme);
    if (metaColor) metaColor.setAttribute("content", theme === "light" ? "#f6f5f1" : "#080b0f");
    if (remember) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
    }
  }

  try {
    var saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") applyTheme(saved, false);
  } catch (e) { /* ignore */ }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next, true);
      if (out) {
        printLine("theme → " + next, "ok");
      }
    });
  }

  /* ── console ───────────────────────────────────────────────────────── */
  var out = document.getElementById("out");
  var form = document.getElementById("console-form");
  var input = document.getElementById("cmd");
  var history = [];
  var cursor = 0;

  function printLine(text, cls) {
    if (!out) return;
    var line = document.createElement("div");
    if (cls) line.className = cls;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  function printBlock(text, cls) {
    text.split("\n").forEach(function (l) { printLine(l, cls); });
  }

  var sections = {
    about: "Where the interest started.",
    services: "What runs as a user unit.",
    guests: "The Proxmox node.",
    hardware: "Field work with power budgets.",
    notes: "Failures worth publishing.",
    contact: "How to reach me."
  };

  var commands = {
    help: function () {
      printBlock(
        "available: ls · cat <name> · open <section> · whoami · stack · theme <dark|light> · neofetch · clear\n" +
        "the page is fully readable without this box — this is just the fun way in.", "ok");
    },
    ls: function (arg) {
      if (arg === "services" || arg === "~/services") {
        printBlock("portal      LAN dashboard, 15 services\nstockroom   inventory with an audit trail\nkotoba      Japanese subtitle reader (building)");
        return;
      }
      printBlock(
        "about/     " + sections.about + "\n" +
        "services/  " + sections.services + "\n" +
        "guests/    " + sections.guests + "\n" +
        "hardware/  " + sections.hardware + "\n" +
        "notes/     " + sections.notes + "\n" +
        "contact/   " + sections.contact);
    },
    cat: function (arg) {
      var name = (arg || "").replace(/^~?\//, "").replace(/\.md$|\.txt$/, "");
      var el = document.getElementById(name);
      if (el && el.tagName === "DETAILS") {
        el.open = true;
        el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "center" });
        printLine("cat " + name + " → opened above", "ok");
        return;
      }
      if (el) {
        el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
        printLine("cat " + name + " → moved to ~/" + name, "ok");
        return;
      }
      printLine("cat: " + (arg || "") + ": no such file. try: ls", "err");
    },
    open: function (arg) {
      var name = (arg || "").replace(/^~?\//, "");
      var el = document.getElementById(name);
      if (!el) { printLine("open: " + (arg || "") + ": not found", "err"); return; }
      el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
      printLine("open ~/" + name, "ok");
    },
    whoami: function () {
      printBlock("yusuf aiva yuki\nteknik komputer, telkom university · bandung\nruns the infrastructure he learns on", "ok");
    },
    stack: function () {
      printBlock(
        "infra     proxmox ve · debian · systemd · openwrt\n" +
        "automation home assistant · esphome · mqtt\n" +
        "media     frigate · immich · nginx proxy manager\n" +
        "code      python · flask · sqlite · bash · javascript · yaml\n" +
        "hardware  esp32 · sensors · 18650 + solar · a soldering iron");
    },
    theme: function (arg) {
      if (arg !== "dark" && arg !== "light") {
        printLine("usage: theme dark | theme light", "warn");
        return;
      }
      applyTheme(arg, true);
      printLine("theme → " + arg, "ok");
    },
    neofetch: function () {
      printBlock(
        "pve-01                    yuki@homelab\n" +
        "─────────────────────     ────────────────────\n" +
        "guests      10            role    student + operator\n" +
        "cameras      2            shell   bash\n" +
        "cloud deps   0            editor  whatever opens fastest\n" +
        "uptime       months       locale  Jakarta ⇄ Bandung");
    },
    sudo: function () {
      printLine("yuki is not in the sudoers file. this incident has been reported to the family.", "warn");
    },
    pwd: function () { printLine("/home/yuki/site"); },
    exit: function () {
      printLine("there is no exit on a static page. there is only contact.", "warn");
    },
    clear: function () { if (out) out.textContent = ""; }
  };

  function prefersReduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function run(raw) {
    var line = raw.trim();
    if (!line) return;
    printLine("yuki@site:~$ " + line, "in");
    var parts = line.split(/\s+/);
    var cmd = parts.shift().toLowerCase();
    var arg = parts.join(" ");
    if (commands[cmd]) {
      commands[cmd](arg);
    } else {
      printLine(cmd + ": command not found — try help", "err");
    }
  }

  if (form && input) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value;
      input.value = "";
      if (value.trim()) {
        history.push(value.trim());
        cursor = history.length;
      }
      run(value);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && history.length) {
        e.preventDefault();
        cursor = Math.max(0, cursor - 1);
        input.value = history[cursor] || "";
      } else if (e.key === "ArrowDown" && history.length) {
        e.preventDefault();
        cursor = Math.min(history.length, cursor + 1);
        input.value = history[cursor] || "";
      } else if (e.key === "Escape") {
        input.blur();
      }
    });
  }

  /* ── copy to clipboard ─────────────────────────────────────────────── */
  document.querySelectorAll(".copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy") || "";
      var done = function () {
        var label = btn.textContent;
        btn.textContent = "copied";
        btn.setAttribute("data-done", "true");
        setTimeout(function () {
          btn.textContent = label;
          btn.removeAttribute("data-done");
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () {
          printLine("copy failed — select the address instead", "err");
        });
      } else {
        done();
      }
    });
  });

  /* ── nav state ─────────────────────────────────────────────────────── */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var targets = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && targets.length) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) seen.add(entry.target.id);
        else seen.delete(entry.target.id);
      });
      links.forEach(function (a) {
        var id = a.getAttribute("href").slice(1);
        if (seen.has(id)) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    targets.forEach(function (t) { io.observe(t); });
  }
})();
