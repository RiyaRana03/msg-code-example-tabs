

(function () {
  "use strict";

  var STORAGE_PREFIX = "msg-code-tabs:";

 
  var STRING_DQ_SQ = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/.source;
  var NUMBER = /\b\d+(?:\.\d+)?\b/.source;
  var FUNCTION_CALL = /\b[A-Za-z_$][\w$]*(?=\()/.source;

  var RULES = {
    bash: [
      ["comment", /#.*/.source],
      ["string", STRING_DQ_SQ],
      ["keyword", /\b(?:npm|yarn|pnpm|npx)\b/.source],
      ["prop", /\s--?[a-z][\w-]*/.source],
      ["number", NUMBER]
    ],
    html: [
      ["comment", /<!--[\s\S]*?-->/.source],
      ["string", STRING_DQ_SQ],
      ["keyword", /<\/?[A-Za-z][\w-]*|\/?>/.source],
      ["prop", /\s[\w-]+(?==)/.source]
    ],
    css: [
      ["comment", /\/\*[\s\S]*?\*\//.source],
      ["string", STRING_DQ_SQ],
      ["keyword", /@[\w-]+|!important/.source],
      ["prop", /[a-z-]+(?=\s*:\s)/.source],
      ["number", /#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|ms|s|%)?/.source]
    ],
    js: [
      ["comment", /\/\/.*|\/\*[\s\S]*?\*\//.source],
      ["string", /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/.source],
      ["keyword", /\b(?:const|let|var|function|return|if|else|for|while|new|class|import|from|export|default|await|async|true|false|null|of|in)\b/.source],
      ["number", NUMBER],
      ["function", FUNCTION_CALL]
    ],
    python: [
      ["comment", /#.*/.source],
      ["string", STRING_DQ_SQ],
      ["keyword", /\b(?:def|return|import|from|class|if|elif|else|for|while|in|as|with|and|or|not|True|False|None)\b/.source],
      ["number", NUMBER],
      ["function", FUNCTION_CALL]
    ],
    java: [
      ["comment", /\/\/.*|\/\*[\s\S]*?\*\//.source],
      ["string", /"(?:\\.|[^"\\\n])*"/.source],
      ["keyword", /\b(?:public|private|protected|static|final|void|class|new|return|if|else|for|while|int|long|boolean|String|import|extends|implements|try|catch|throw|true|false|null)\b/.source],
      ["number", NUMBER],
      ["function", FUNCTION_CALL]
    ]
  };

  var compiled = {};

  
  function compile(lang) {
    if (compiled[lang]) return compiled[lang];
    var rules = RULES[lang];
    if (!rules) return null;
    var source = rules.map(function (r) { return "(" + r[1] + ")"; }).join("|");
    compiled[lang] = {
      re: new RegExp(source, "g"),
      names: rules.map(function (r) { return r[0]; })
    };
    return compiled[lang];
  }

  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }


  function highlight(code, lang) {
    var lines = [""];

    function add(text, name) {
      text.split("\n").forEach(function (part, i) {
        if (i > 0) lines.push("");
        if (!part) return;
        var safe = escapeHtml(part);
        lines[lines.length - 1] += name
          ? '<span class="tok-' + name + '">' + safe + "</span>"
          : safe;
      });
    }

    var rule = compile(lang);
    if (!rule) {
      add(code, "");
      return lines;
    }

    var last = 0;
    var match;
    rule.re.lastIndex = 0;

    while ((match = rule.re.exec(code)) !== null) {
      if (match[0] === "") { rule.re.lastIndex++; continue; }
      if (match.index > last) add(code.slice(last, match.index), "");

      var group = 1;
      while (match[group] === undefined) group++;
      add(match[0], rule.names[group - 1]);
      last = rule.re.lastIndex;
    }

    if (last < code.length) add(code.slice(last), "");
    return lines;
  }

 
  var rawCode = new Map(); // <code> element -> original plain text

  function buildGroup(group, index) {
    var gid = group.id || "code-group-" + (index + 1);
    group.id = gid;
    var withNumbers = group.hasAttribute("data-line-numbers");

    group.querySelectorAll(".code-panel").forEach(function (panel) {
      var codeEl = panel.querySelector("code");
      var raw = codeEl.textContent.replace(/^\n+/, "").replace(/\s+$/, "");
      rawCode.set(codeEl, raw);

      var lines = highlight(raw, panel.getAttribute("data-lang"));
      codeEl.innerHTML = withNumbers
        ? lines.map(function (l) { return '<span class="line">' + l + "</span>"; }).join("")
        : lines.join("\n");

      
      var key = panel.getAttribute("data-tab");
      panel.id = gid + "-panel-" + key;
    });

    group.querySelectorAll('[role="tab"]').forEach(function (tab) {
      var key = tab.getAttribute("data-tab");
      tab.id = gid + "-tab-" + key;
      tab.setAttribute("aria-controls", gid + "-panel-" + key);
      var panel = group.querySelector('.code-panel[data-tab="' + key + '"]');
      if (panel) panel.setAttribute("aria-labelledby", tab.id);
    });
  }

 
  function activate(group, key) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    var target = tabs.filter(function (t) { return t.getAttribute("data-tab") === key; })[0];
    if (!target) return false;

    tabs.forEach(function (tab) {
      var on = tab === target;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });

    group.querySelectorAll(".code-panel").forEach(function (panel) {
      var show = panel.getAttribute("data-tab") === key;
      panel.hidden = !show;
      if (show) {
        group.querySelector(".code-file-name").textContent = panel.getAttribute("data-file") || "";
      }
    });
    return true;
  }

  function groupsNamed(name) {
    return document.querySelectorAll('.code-group[data-group="' + name + '"]');
  }

  function saveChoice(name, key) {
    try { localStorage.setItem(STORAGE_PREFIX + name, key); } catch (e) { /* storage blocked */ }
  }

  function loadChoice(name) {
    try { return localStorage.getItem(STORAGE_PREFIX + name); } catch (e) { return null; }
  }

  
  function selectEverywhere(name, key, persist) {
    groupsNamed(name).forEach(function (g) { activate(g, key); });
    if (persist) saveChoice(name, key);
  }

  function firstTabKey(group) {
    var first = group.querySelector('[role="tab"]');
    return first ? first.getAttribute("data-tab") : "";
  }

  function wireTabs(group) {
    var name = group.getAttribute("data-group");
    var list = group.querySelector('[role="tablist"]');

    list.addEventListener("click", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (!tab) return;
      selectEverywhere(name, tab.getAttribute("data-tab"), true);
    });


    list.addEventListener("keydown", function (event) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var i = tabs.indexOf(document.activeElement);
      if (i === -1) return;

      var next = i;
      if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;

      event.preventDefault();
      selectEverywhere(name, tabs[next].getAttribute("data-tab"), true);
      tabs[next].focus();
    });
  }

  
  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);

    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function wireCopy(group) {
    var button = group.querySelector(".copy-btn");
    var label = button.querySelector(".copy-label");
    var timer = null;

    function flash(text, className) {
      label.textContent = text;
      button.classList.remove("is-copied", "is-failed");
      button.classList.add(className);
      clearTimeout(timer);
      timer = setTimeout(function () {
        label.textContent = "Copy";
        button.classList.remove("is-copied", "is-failed");
      }, 1800);
    }

    button.addEventListener("click", function () {
      var panel = group.querySelector(".code-panel:not([hidden])");
      var codeEl = panel && panel.querySelector("code");
      if (!codeEl) return;

      
      copyText(rawCode.get(codeEl)).then(function (ok) {
        if (ok) flash("Copied!", "is-copied");
        else flash("Failed", "is-failed");
      });
    });
  }


  var groups = document.querySelectorAll(".code-group");

  groups.forEach(function (group, index) {
    buildGroup(group, index);
    wireTabs(group);
    wireCopy(group);
  });


  groups.forEach(function (group) {
    var saved = loadChoice(group.getAttribute("data-group"));
    if (!saved || !activate(group, saved)) {
      activate(group, firstTabKey(group));
    }
  });

  
  window.addEventListener("storage", function (event) {
    if (!event.key || event.key.indexOf(STORAGE_PREFIX) !== 0 || !event.newValue) return;
    selectEverywhere(event.key.slice(STORAGE_PREFIX.length), event.newValue, false);
  });
})();