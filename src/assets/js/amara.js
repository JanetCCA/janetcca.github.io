// Amara: CCA's article-reading companion.
// Reads the article aloud with the visitor's own browser voice. Nothing is uploaded, tracked or paid for.
//
// To switch Amara on for a post, add its slug to src/_data/amara.json ("posts"), or set "all" to true.
// Words that are read badly can be fixed in the SAY list below.
(function () {
  "use strict";

  var mount = document.getElementById("amara");
  if (!mount || mount.getAttribute("data-ready")) return;

  var synth = window.speechSynthesis;
  if (!synth || typeof window.SpeechSynthesisUtterance !== "function") { mount.hidden = true; return; }
  mount.setAttribute("data-ready", "1");

  var SOURCE = mount.getAttribute("data-source") || ".prose";
  var KEY_VOICE = "cca-amara-voice", KEY_SPEED = "cca-amara-speed";
  var SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
  var WPM = 160;          // a calm listening pace at 1x
  var MAX_CHUNK = 190;    // short pieces keep phones and Chrome from cutting off mid-article

  /* ───────── how words are said ───────── */
  // [pattern, spoken]. Add a line here whenever Amara says something wrongly.
  var SAY = [
    [/\b(Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\s+(\d{1,3}):(\d{1,3})/g, "$1 $2, verse $3"],
    [/\b1:1\b/g, "one to one"],
    [/\b(\d+)\s*\/\s*(\d+)\b/g, "$1 $2"],
    [/(\d)\s*[-\u2013]\s*(\d)/g, "$1 to $2"],
    [/\bEAT\b/g, "East Africa Time"],
    [/\bPM\b/g, "P M"],
    [/\bAM\b/g, "A M"],
    [/@/g, " at "],
    [/(\d)\.(\d)/g, "$1 point $2"],
    [/(\d)\s*%/g, "$1 percent"],
    [/%/g, " percent"],
    [/\b(?:KSh|KES|Ksh)\.?\s*(\d[\d,]*)/g, "$1 Kenya shillings"],
    [/\b(?:KSh|KES)\b/g, "Kenya shillings"],
    [/\bCCA\b/g, "C C A"],
    [/\bKISS\b/g, "Kiss"],
    [/\bROAS\b/g, "Roas"],
    [/\bROI\b/g, "R O I"],
    [/\bKPIs?\b/g, "K P I"],
    [/\bCTA\b/g, "C T A"],
    [/\bCRM\b/g, "C R M"],
    [/\bUX\b/g, "U X"],
    [/\bAI\b/g, "A I"],
    [/\bSEO\b/g, "S E O"],
    [/\bFAQs?\b/g, "F A Q"],
    [/\be\.g\./gi, "for example"],
    [/\bi\.e\./gi, "that is"],
    [/\betc\./gi, "et cetera"],
    [/\bvs\.?\b/gi, "versus"],
    [/\b(Mr|Mrs|Ms|Dr|St)\./g, "$1"],
    [/&/g, " and "],
    [/\+/g, " plus "],
    [/\bhttps?:\/\/\S+/g, ""],
    [/[\u2014\u2013]/g, ", "],
    [/\s-\s/g, ", "],
    [/[\u00a0\u200b]/g, " "],
    [/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ""],
    [/[*_`#>|~^\[\]{}]/g, ""]
  ];
  if (Array.isArray(window.AMARA_SAY)) SAY = SAY.concat(window.AMARA_SAY);

  function speakable(t) {
    for (var i = 0; i < SAY.length; i++) t = t.replace(SAY[i][0], SAY[i][1]);
    return t.replace(/\s+/g, " ").trim();
  }

  /* ───────── the article, read live from the page ───────── */
  var SKIP = "figure, nav, .embed, .cca-block, .toc, .share, [aria-hidden='true'], [data-no-listen], script, style, .amara";

  function articleBlocks() {
    var root = document.querySelector(SOURCE);
    var blocks = [];
    var h1 = document.querySelector("h1");
    if (h1) blocks.push(h1.textContent);
    if (!root) return blocks.map(speakable).filter(Boolean);
    var els = root.querySelectorAll("h2, h3, h4, p, li, blockquote");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(SKIP)) continue;
      if (el.matches("li, blockquote") && el.querySelector(":scope > p")) continue;
      var c = el.cloneNode(true);
      var junk = c.querySelectorAll("ul, ol, script, style, .visually-hidden, figure");
      for (var j = 0; j < junk.length; j++) junk[j].parentNode.removeChild(junk[j]);
      var kids = c.querySelectorAll("*");                  // "<strong>6</strong><span>checks</span>" must not become "6checks"
      for (var q = 0; q < kids.length; q++) if (kids[q].nextSibling && kids[q].nextSibling.nodeType === 1) kids[q].parentNode.insertBefore(document.createTextNode(" "), kids[q].nextSibling);
      var text = (c.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      if (!/[.!?:;\u2026"\u201d)]$/.test(text)) text += ".";   // headings and list items get a natural pause
      blocks.push(text);
    }
    return blocks.map(speakable).filter(Boolean);
  }

  function splitLong(s) {
    var out = [];
    while (s.length > MAX_CHUNK) {
      var cut = -1, seps = [", ", "; ", ": ", " "];
      for (var k = 0; k < seps.length && cut < 0; k++) cut = s.lastIndexOf(seps[k], MAX_CHUNK);
      if (cut < 40) cut = MAX_CHUNK;
      out.push(s.slice(0, cut + 1).trim());
      s = s.slice(cut + 1).trim();
    }
    if (s) out.push(s);
    return out;
  }

  function buildChunks() {
    var chunks = [], total = 0;
    articleBlocks().forEach(function (block) {
      var sentences = block.match(/[^.!?\u2026]+[.!?\u2026]+["\u201d\u2019)]*\s*|[^.!?\u2026]+$/g) || [block];
      var part = "";
      sentences.forEach(function (sn) {
        sn = sn.trim();
        if (!sn) return;
        if (part && (part + " " + sn).length > MAX_CHUNK) { splitLong(part).forEach(push); part = sn; }
        else part = part ? part + " " + sn : sn;
      });
      if (part) splitLong(part).forEach(push);
    });
    function push(t) { chunks.push({ text: t, start: total }); total += t.length; }
    return { list: chunks, total: total };
  }

  /* ───────── the player ───────── */
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.2" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.8" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" transform="translate(1 1) scale(.92)"/></svg>'
  };

  var css = [
    ".amara{max-width:var(--read,68ch);margin:26px auto 0;position:relative;z-index:30}",
    ".amara.is-active{position:sticky;top:var(--amara-top,78px)}",
    ".amara__card{background:var(--surface,#fff);border:1px solid var(--line-strong,#AE7F62);border-radius:20px;padding:10px 12px 8px;box-shadow:0 10px 26px -20px rgba(97,61,40,.55);font-family:var(--f-body,Georgia,serif);color:var(--text,#231810)}",
    ".amara.is-active .amara__card{box-shadow:0 14px 30px -18px rgba(35,24,16,.5)}",
    ".amara__row{display:flex;align-items:center;gap:12px}",
    ".amara button,.amara select{font:inherit;color:inherit}",
    ".amara__btn{flex:none;display:inline-grid;place-items:center;width:42px;height:42px;padding:0;border-radius:50%;border:1px solid var(--line-strong,#AE7F62);background:transparent;color:var(--c-brown,#613D28);cursor:pointer;transition:background-color .18s,color .18s,border-color .18s,opacity .18s}",
    ".amara__btn svg{width:20px;height:20px;display:block}",
    "@media (hover:hover){.amara__btn:hover:not(:disabled){background:var(--c-brown,#613D28);border-color:var(--c-brown,#613D28);color:#fff}}",
    ".amara__btn:disabled{opacity:.35;cursor:default}",
    ".amara__btn[aria-expanded='true']{background:color-mix(in srgb,var(--c-peach,#FCCDAC) 55%,transparent)}",
    ".amara__play{width:46px;height:46px;background:var(--c-brown,#613D28);border-color:var(--c-brown,#613D28);color:#fff}",
    "@media (hover:hover){.amara__play:hover:not(:disabled){background:var(--c-espresso,#231810);border-color:var(--c-espresso,#231810)}}",
    ".amara__play svg{width:22px;height:22px}",
    ".amara__txt{flex:1;min-width:0;line-height:1.15}",
    ".amara__t{display:block;font-family:var(--f-heading,Georgia,serif);font-weight:600;font-size:1.22rem;color:var(--heading,#231810);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".amara__s{display:block;margin-top:3px;font-size:.88rem;font-weight:500;letter-spacing:.01em;color:var(--text-2,#625F5D);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".amara__bar{position:relative;display:block;height:20px;margin:6px 4px 0;cursor:pointer;touch-action:none;border-radius:6px}",
    ".amara__bar::before{content:'';position:absolute;left:0;right:0;top:9px;height:2px;border-radius:2px;background:var(--line,rgba(174,127,98,.4))}",
    ".amara__fill{position:absolute;left:0;top:9px;height:2px;width:0;border-radius:2px;background:var(--c-tan,#AE7F62);transition:width .25s linear}",
    ".amara__dot{position:absolute;top:5px;left:0;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--c-brown,#613D28);transition:left .25s linear,transform .15s;transform:scale(.9)}",
    ".amara__bar:hover .amara__dot,.amara__bar:focus-visible .amara__dot{transform:scale(1.25)}",
    ".amara__set{margin:6px 4px 4px;padding-top:12px;border-top:1px solid var(--line,rgba(174,127,98,.4));display:grid;gap:14px}",
    ".amara__set[hidden]{display:none}",
    ".amara__lab{display:block;margin:0 0 6px;font-size:.74rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--text-2,#625F5D)}",
    ".amara__sel{width:100%;min-height:44px;padding:8px 36px 8px 12px;border:1px solid var(--line-strong,#AE7F62);border-radius:12px;background:var(--surface,#fff);color:var(--text,#231810);font-size:.98rem;font-weight:500;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:calc(100% - 19px) 52%,calc(100% - 14px) 52%;background-size:5px 5px;background-repeat:no-repeat;text-overflow:ellipsis}",
    ".amara__speeds{display:flex;flex-wrap:wrap;gap:8px}",
    ".amara__sp{min-width:56px;min-height:40px;padding:6px 12px;border:1px solid var(--line-strong,#AE7F62);border-radius:999px;background:transparent;color:var(--c-brown,#613D28);font-size:.95rem;font-weight:600;cursor:pointer;transition:background-color .18s,color .18s}",
    "@media (hover:hover){.amara__sp:hover{background:color-mix(in srgb,var(--c-peach,#FCCDAC) 55%,transparent)}}",
    ".amara__sp[aria-checked='true']{background:var(--c-brown,#613D28);border-color:var(--c-brown,#613D28);color:#fff}",
    ".amara__note{margin:0;font-size:.82rem;color:var(--text-2,#625F5D);line-height:1.4}",
    ".amara :focus-visible{outline:3px solid var(--c-brown,#613D28);outline-offset:2px}",
    "[data-theme='dark'] .amara :focus-visible{outline-color:var(--c-peach,#FCCDAC)}",
    "[data-theme='dark'] .amara__btn{color:var(--c-peach,#FCCDAC);border-color:var(--c-tan,#AE7F62)}",
    "@media (hover:hover){[data-theme='dark'] .amara__btn:hover:not(:disabled){background:var(--c-peach,#FCCDAC);border-color:var(--c-peach,#FCCDAC);color:var(--c-espresso,#231810)}}",
    "[data-theme='dark'] .amara__btn[aria-expanded='true']{background:color-mix(in srgb,var(--c-tan,#AE7F62) 35%,transparent)}",
    "[data-theme='dark'] .amara__play{background:var(--c-peach,#FCCDAC);border-color:var(--c-peach,#FCCDAC);color:var(--c-espresso,#231810)}",
    "@media (hover:hover){[data-theme='dark'] .amara__play:hover:not(:disabled){background:#fff;border-color:#fff;color:var(--c-espresso,#231810)}}",
    "[data-theme='dark'] .amara__dot{background:var(--c-peach,#FCCDAC)}",
    "[data-theme='dark'] .amara__sp{color:var(--c-peach,#FCCDAC);border-color:var(--c-tan,#AE7F62)}",
    "[data-theme='dark'] .amara__sp[aria-checked='true']{background:var(--c-peach,#FCCDAC);border-color:var(--c-peach,#FCCDAC);color:var(--c-espresso,#231810)}",
    "@media (max-width:480px){.amara__card{padding:9px 10px 6px;border-radius:18px}.amara__row{gap:9px}.amara__btn{width:40px;height:40px}.amara__play{width:44px;height:44px}.amara__t{font-size:1.1rem}.amara__s{font-size:.82rem}.amara__sp{flex:1 0 28%;min-width:0}}",
    "@media (prefers-reduced-motion:reduce){.amara *{transition:none!important}}",
    "@media print{.amara{display:none}}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "amara-css";
  st.textContent = css;
  document.head.appendChild(st);

  mount.className = "amara";
  mount.innerHTML =
    '<section class="amara__card" aria-label="Listen to this article with Amara">' +
      '<div class="amara__row">' +
        '<button type="button" class="amara__btn amara__play" aria-label="Play article">' + ICON.play + '</button>' +
        '<div class="amara__txt"><span class="amara__t">Listen to this article</span><span class="amara__s" aria-live="polite">Amara</span></div>' +
        '<button type="button" class="amara__btn amara__stop" aria-label="Stop and go back to the start" disabled>' + ICON.stop + '</button>' +
        '<button type="button" class="amara__btn amara__cog" aria-label="Voice and speed settings" aria-expanded="false" aria-controls="amara-set">' + ICON.gear + '</button>' +
      '</div>' +
      '<div class="amara__bar" role="slider" tabindex="0" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0 percent">' +
        '<span class="amara__fill"></span><span class="amara__dot"></span>' +
      '</div>' +
      '<div class="amara__set" id="amara-set" hidden>' +
        '<div><label class="amara__lab" for="amara-voice">Voice</label><select id="amara-voice" class="amara__sel"><option>Loading voices\u2026</option></select></div>' +
        '<div><span class="amara__lab" id="amara-sp-l">Reading speed</span><div class="amara__speeds" role="radiogroup" aria-labelledby="amara-sp-l"></div></div>' +
        '<p class="amara__note">Amara uses the voice built into your device, so voices differ between phones and computers. Your choices are saved on this device only. <a href=\"/blog/choose-a-better-reading-voice/\">Need help choosing a voice?</a></p>' +
      '</div>' +
    '</section>';

  function $(s) { return mount.querySelector(s); }
  var playBtn = $(".amara__play"), stopBtn = $(".amara__stop"), cogBtn = $(".amara__cog");
  var sub = $(".amara__s"), bar = $(".amara__bar"), fill = $(".amara__fill"), dot = $(".amara__dot");
  var panel = $(".amara__set"), voiceSel = $("#amara-voice"), speedBox = $(".amara__speeds");

  /* state */
  var chunks = [], total = 0, idx = 0;
  var state = "idle";            // idle | playing | paused | done
  var fast = 0, token = 0, utter = null, startTimer = null, watchdog = null, wordsTotal = 0;
  var voices = [];
  var speed = 1;
  try { var sv = parseFloat(localStorage.getItem(KEY_SPEED)); if (SPEEDS.indexOf(sv) > -1) speed = sv; } catch (e) {}

  /* speed chips */
  SPEEDS.forEach(function (v) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "amara__sp"; b.setAttribute("role", "radio");
    b.setAttribute("data-v", v); b.textContent = (v === 1 ? "1" : String(v)) + "\u00d7";
    speedBox.appendChild(b);
  });
  function paintSpeeds() {
    [].forEach.call(speedBox.children, function (b) { b.setAttribute("aria-checked", parseFloat(b.getAttribute("data-v")) === speed ? "true" : "false"); });
  }
  paintSpeeds();

  /* voices */
  var NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Princess|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/;
  function vKey(v) { return v.voiceURI + "|" + v.lang; }
  function score(v) {
    var s = 0, l = v.lang.replace("_", "-").toLowerCase();
    if (l === "en-ke") s += 50; else if (l === "en-gb") s += 30; else if (l === "en-za" || l === "en-ng" || l === "en-ie") s += 20; else if (l === "en-us") s += 12; else s += 5;
    if (/natural|neural|enhanced|premium|online/i.test(v.name)) s += 40;
    if (/google/i.test(v.name)) s += 8;
    if (v.localService) s += 2;
    return s;
  }
  function loadVoices() {
    var all = synth.getVoices() || [];
    voices = all.filter(function (v) { return /^en([-_]|$)/i.test(v.lang) && !NOVELTY.test(v.name); });
    if (!voices.length) {
      voiceSel.innerHTML = '<option value="">Your device\u2019s default voice</option>';
      return;
    }
    voices.sort(function (a, b) { return score(b) - score(a) || a.name.localeCompare(b.name); });
    var saved = ""; try { saved = localStorage.getItem(KEY_VOICE) || ""; } catch (e) {}
    var keep = voiceSel.value;
    voiceSel.innerHTML = voices.map(function (v, i) {
      return '<option value="' + i + '">' + v.name.replace(/&/g, "&amp;").replace(/</g, "&lt;") + " \u00b7 " + v.lang.replace("_", "-") + "</option>";
    }).join("");
    var pick = -1;
    if (keep !== "" && voiceSel.getAttribute("data-user")) pick = Number(keep);
    if (pick < 0 && saved) pick = voices.findIndex(function (v) { return vKey(v) === saved; });
    voiceSel.value = String(pick >= 0 ? pick : 0);
  }
  loadVoices();
  if (synth.addEventListener) synth.addEventListener("voiceschanged", loadVoices);
  else synth.onvoiceschanged = loadVoices;
  setTimeout(loadVoices, 600); // some browsers fill the list late and never say so

  /* helpers */
  function pct() {
    if (!chunks.length || !total) return 0;
    if (state === "done") return 100;
    var c = chunks[Math.min(idx, chunks.length - 1)];
    return Math.min(100, Math.round((c.start / total) * 100));
  }
  function mins() {
    var m = Math.max(1, Math.round(wordsTotal / (WPM * speed)));
    return m + " min listen";
  }
  function paint() {
    var p = pct();
    fill.style.width = p + "%";
    dot.style.left = p + "%";
    bar.setAttribute("aria-valuenow", p);
    bar.setAttribute("aria-valuetext", p + " percent");
    var playing = state === "playing";
    playBtn.innerHTML = playing ? ICON.pause : ICON.play;
    playBtn.setAttribute("aria-label", playing ? "Pause" : state === "paused" ? "Resume" : state === "done" ? "Listen again" : "Play article");
    stopBtn.disabled = (state === "idle");
    mount.classList.toggle("is-active", state === "playing" || state === "paused");
    var s = "Amara";
    if (state === "idle") s = "Amara \u00b7 " + mins();
    else if (state === "playing") s = "Reading \u00b7 " + p + "%";
    else if (state === "paused") s = "Paused \u00b7 " + p + "%";
    else if (state === "done") s = "Finished \u00b7 tap play to listen again";
    if (msg) s = msg;
    sub.textContent = s;
  }
  var msg = "";
  function say(m) { msg = m; paint(); if (m) setTimeout(function () { if (msg === m) { msg = ""; paint(); } }, 6000); }

  function prepare() {
    var b = buildChunks();
    chunks = b.list; total = b.total;
    wordsTotal = chunks.reduce(function (n, c) { return n + c.text.split(/\s+/).length; }, 0);
  }

  /* speaking */
  function clearTimers() { clearTimeout(startTimer); clearTimeout(watchdog); }
  function speakFrom(i) {
    token++;
    var mine = token;
    clearTimers();
    try { synth.cancel(); } catch (e) {}
    idx = i;
    if (idx >= chunks.length) { finish(); return; }
    state = "playing";
    paint();
    startTimer = setTimeout(function () {             // a short breath after cancel() stops browsers from dropping the next sentence
      if (mine !== token) return;
      var u = new SpeechSynthesisUtterance(chunks[idx].text);
      var v = voices[Number(voiceSel.value)];
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = speed; u.pitch = 1; u.volume = 1;
      u.onstart = function () { if (mine === token) clearTimeout(watchdog); };
      var began = Date.now();
      u.onend = function () {
        if (mine !== token || state !== "playing") return;
        // a sentence that "finishes" almost instantly means the device is not really speaking (muted or no voice)
        if (chunks[idx].text.length > 40 && Date.now() - began < 200) fast++; else fast = 0;
        if (fast >= 3) { fast = 0; state = "paused"; paint(); say("No sound. Check your volume or try another voice"); return; }
        idx++;
        paint();
        if (idx >= chunks.length) finish(); else speakFrom(idx);
      };
      u.onerror = function (e) {
        if (mine !== token) return;
        var er = e && e.error;
        if (er === "canceled" || er === "interrupted") return;
        state = "paused"; paint();
        say(er === "not-allowed" ? "Tap play to start" : "Couldn\u2019t play. Try another voice");
      };
      utter = u;                                       // keep a reference: some browsers discard it and never fire onend
      synth.speak(u);
      watchdog = setTimeout(function () {              // no sound after 5 seconds: a voice that has not finished downloading
        if (mine === token && state === "playing" && !synth.speaking) { state = "paused"; paint(); say("No sound yet. Try another voice"); }
      }, 5000);
    }, 60);
  }
  function finish() {
    token++; clearTimers();
    try { synth.cancel(); } catch (e) {}
    state = "done"; idx = 0; paint();
  }
  function play() {
    if (state === "paused") { speakFrom(idx); return; }
    prepare();
    if (!chunks.length) { say("Nothing to read here"); return; }
    speakFrom(state === "done" ? 0 : idx);
  }
  function pause() {
    token++; clearTimers();                            // cancel + remember the place: the only pause that behaves the same on every phone
    try { synth.cancel(); } catch (e) {}
    state = "paused"; paint();
  }
  function stop() {
    token++; clearTimers();
    try { synth.cancel(); } catch (e) {}
    state = "idle"; idx = 0; paint();
  }
  function restartIfPlaying() { if (state === "playing") speakFrom(idx); }

  /* seeking */
  function seekTo(frac) {
    if (state === "idle" || state === "done" || !chunks.length) { prepare(); if (!chunks.length) return; if (state === "done") state = "idle"; }
    var target = frac * total, i = 0;
    for (var k = 0; k < chunks.length; k++) { if (chunks[k].start <= target) i = k; else break; }
    idx = i;
    if (state === "playing") speakFrom(idx);
    else { state = "paused"; paint(); }
  }
  function fracFromEvent(e) {
    var r = bar.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
  }
  var dragging = false;
  bar.addEventListener("pointerdown", function (e) { dragging = true; try { bar.setPointerCapture(e.pointerId); } catch (x) {} seekTo(fracFromEvent(e)); });
  bar.addEventListener("pointermove", function (e) { if (dragging && state !== "playing") seekTo(fracFromEvent(e)); });
  bar.addEventListener("pointerup", function (e) { if (!dragging) return; dragging = false; if (state === "playing") seekTo(fracFromEvent(e)); });
  bar.addEventListener("pointercancel", function () { dragging = false; });
  bar.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    if (state === "idle" || state === "done") { prepare(); if (state === "done") state = "idle"; }
    var n = chunks.length; if (!n) return;
    var i = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.max(0, Math.min(n - 1, idx + (e.key === "ArrowRight" ? 3 : -3)));
    idx = i;
    if (state === "playing") speakFrom(idx); else { state = "paused"; paint(); }
  });

  /* buttons and settings */
  playBtn.addEventListener("click", function () { if (state === "playing") pause(); else play(); });
  stopBtn.addEventListener("click", stop);
  cogBtn.addEventListener("click", function () {
    var open = panel.hidden;
    panel.hidden = !open;
    cogBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  mount.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; cogBtn.setAttribute("aria-expanded", "false"); cogBtn.focus(); }
  });
  voiceSel.addEventListener("change", function () {
    voiceSel.setAttribute("data-user", "1");
    var v = voices[Number(voiceSel.value)];
    try { if (v) localStorage.setItem(KEY_VOICE, vKey(v)); } catch (e) {}
    restartIfPlaying();
  });
  speedBox.addEventListener("click", function (e) {
    var b = e.target.closest(".amara__sp"); if (!b) return;
    speed = parseFloat(b.getAttribute("data-v"));
    try { localStorage.setItem(KEY_SPEED, String(speed)); } catch (x) {}
    paintSpeeds(); paint(); restartIfPlaying();
  });
  speedBox.addEventListener("keydown", function (e) {
    var i = SPEEDS.indexOf(speed), n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") n = Math.min(SPEEDS.length - 1, i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") n = Math.max(0, i - 1);
    if (n < 0) return;
    e.preventDefault();
    speedBox.children[n].click(); speedBox.children[n].focus();
  });

  /* keep the sticky player clear of the site menu */
  function offset() {
    var h = document.querySelector(".site-head");
    // the site's reading-progress label pops out just under the menu, so leave room for it
    mount.style.setProperty("--amara-top", ((h ? h.offsetHeight : 70) + (document.querySelector(".rp") ? 38 : 8)) + "px");
  }
  offset(); addEventListener("resize", offset); addEventListener("load", offset); setTimeout(offset, 1200);   // the reading-progress label is added a moment later

  addEventListener("pagehide", function () { token++; try { synth.cancel(); } catch (e) {} });

  prepare();
  paint();
})();
