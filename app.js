/* Ahmed Magdy — scroll journey */
(function () {
  'use strict';

  /* ---------------- one language ----------------
     English only. The recordings sit at the repository root: open.mp3, problem.mp3, ... */
  function T(key, def) { return def; }
  function fmt(key, def, vars) {
    var s = T(key, def);
    for (var k in vars) { s = s.replace('{' + k + '}', vars[k]); }
    return s;
  }

  /* the owner's instruction: the journey plays the same on every machine, so the
     system's reduced-motion setting is read but never used to shorten or skip anything */
  var reduce = false;
  /* phones get the journey as a document: no pinned frames, no scroll-progress reveals.
     Everything that a desktop scroll would reveal is simply shown. */
  var narrow = window.matchMedia('(max-width: 820px)').matches;
  /* phones get the document treatment; a reduced-motion setting does NOT skip the
     journey's motion, because the motion is the thing being asked for. The scenes and
     the reveals run, kept short and gentle. */
  var simple = narrow;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------- reveal focus ----------------
     When a tap reveals something, the revealed thing has to become the thing you are
     looking at: it comes into view, and it pulses once so the change cannot be missed. */
  function topSafe() {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-safe'));
    return isNaN(v) ? 88 : v;
  }
  /* after a tap the thing the tap produced has to be the thing you are looking at:
     it is scrolled into the band between the fixed header and the guide, and it
     takes real focus, so the keyboard and a screen reader land on it too. */
  /* the tour moves on a fixed beat instead of the browser's own smooth scroll, which
     takes longer the further it has to go: a station is never more than 420ms away */
  var glideRaf = null;
  /* this page scrolls inside the body, not the window, so every travel reads and
     writes the same element it measures */
  function scrollBox() {
    var b = document.body;
    if (b && b.scrollHeight > b.clientHeight + 2 && getComputedStyle(b).overflowY !== 'visible') return b;
    return document.scrollingElement || document.documentElement;
  }
  function scrollNow() {
    var box = scrollBox();
    return box === document.body ? document.body.scrollTop : (window.scrollY || box.scrollTop || 0);
  }
  function glideTo(top) {
    var box = scrollBox();
    var startY = scrollNow(), delta = Math.max(0, top) - startY;
    if (reduce || Math.abs(delta) < 2) { box.scrollTop = Math.max(0, top); return; }
    if (glideRaf) cancelAnimationFrame(glideRaf);
    var t0 = performance.now(), ms = 420;
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      box.scrollTop = startY + delta * ease(k);
      if (k < 1) glideRaf = requestAnimationFrame(step); else glideRaf = null;
    }
    glideRaf = requestAnimationFrame(step);
  }
  function focusRevealed(el) {
    if (!el) return;
    var safe = topSafe();
    var r = el.getBoundingClientRect();
    var topBand = safe + 8;
    var bottomBand = window.innerHeight - (narrow ? 170 : 150);
    if (r.top < topBand || r.bottom > bottomBand) {
      var target = window.scrollY + r.top - Math.max(safe + 16, (window.innerHeight - Math.min(r.height, bottomBand - topBand)) / 2);
      window.scrollTo({ top: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    try { el.focus({ preventScroll: true }); } catch (e) {}
    el.classList.remove('focus-flash');
    void el.offsetWidth;
    el.classList.add('focus-flash');
    clearTimeout(el._flashTimer);
    el._flashTimer = setTimeout(function () { el.classList.remove('focus-flash'); }, 1600);
  }

  /* ---------------- data (his words) ---------------- */
  var stages = [
    ['Create', 'A task is created with its owner, its flow, and its dependencies.'],
    ['Distribute', 'The task is assigned to the responsible team and person.'],
    ['Execute', 'The owner works the task and moves it through the production flow.'],
    ['Follow up', 'Progress, delays, and issues are tracked and acted on.'],
    ['Measure', 'Performance is measured per person and per team against the KPIs.'],
    ['Report', 'Management sees the state of production without asking for updates.']
  ];

  var publishSteps = [
    ['Prepare', 'Content is prepared and processed before it can be reviewed.'],
    ['Review', 'Questions are reviewed and answers confirmed in the review interface.'],
    ['Push', 'Approved content goes through the reviewer workflow to the backend.'],
    ['Verify', 'The published result is checked against what was approved.'],
    ['Close', 'The operation is closed, tracked, and noted for the record.']
  ];

  var loopSteps = [
    ['Understand', 'I start from how work actually moves between teams: the steps, the hand-offs, and where it waits.'],
    ['Identify', 'I look for the gap between how the process is meant to run and how it runs in practice.'],
    ['Design', 'I define the business rules, the task structure, the controls, and how progress will be seen.'],
    ['Build', 'I build it in Sheets and Apps Script, or as an internal tool with AI-assisted development.'],
    ['Measure', 'I test it in the real environment, measure what changed, and keep improving what people actually use.']
  ];

  var path = [
    ['2021 – 2022', 'Sales Specialist', 'Elharamen Group', 'Handled customer inquiries and sales activity, built relationships, and followed up on opportunities.', [
      'Managed customer inquiries and sales activity, and built lasting customer relationships.',
      'Followed up on potential customers and sales opportunities, contributing to monthly revenue growth.'
    ]],
    ['2022 – 2023', 'Sales Manager', 'Elharamen Group', 'Led and coached three sales representatives. Handled more than 25 customers a month on average, and moved conversion from about 30% to 50%.', [
      'Led and coached a team of three sales representatives.',
      'Managed more than 25 customers a month on average, and achieved approximately 80% of monthly revenue targets.',
      'Improved sales conversion from approximately 30% to 50%.'
    ]],
    ['2023 – 2025', 'Facilitator and Entrepreneurship Trainer', 'Tamkeen Project, Plan International', 'Delivered entrepreneurship and business development workshops, trained more than 90 participants, and helped teams turn ideas into early-stage projects.', [
      'Delivered entrepreneurship and business development workshops using structured and game-based learning.',
      'Trained more than 90 participants, in workshops serving more than 100.',
      'Contributed to a program where approximately 65% of trainees launched project ideas.'
    ]],
    ['2024 – now', 'Operations Specialist, Operations and Systems', 'ElKheta', 'Moved into operations and production management inside a 300+ employee EdTech company, then into the systems behind it: process design, automation and internal tools.', [
      'Distribute tasks and coordinate execution across production teams, and follow up on progress, deadlines, and operational performance.',
      'Designed and built an internal task and production management system, under Production Manager supervision, covering task distribution, tracking, KPIs, issue management, and management reporting.',
      'Built operational automation in Google Sheets and Apps Script, and consolidated operational data from more than 15 team spreadsheets into centralized reporting.'
    ]]
  ];

  var skillGroups = [
    ['Operations', ['Operations management', 'Task distribution and follow-up', 'Team coordination', 'Execution supervision', 'Performance monitoring', 'Operational problem solving', 'Cross-functional coordination', 'Quality and process control']],
    ['Business analysis', ['Business requirements analysis', 'Business process analysis', 'Workflow analysis', 'Requirements translation', 'Business rules definition', 'Gap identification', 'Root-cause analysis', 'Process documentation', 'Stakeholder coordination']],
    ['Business systems', ['Task management systems', 'Production management systems', 'Workflow design', 'Process controls', 'KPI frameworks', 'Performance tracking', 'Issue management', 'Historical traceability', 'System implementation']],
    ['Data and reporting', ['Operational data analysis', 'Data consolidation', 'Data validation', 'KPI development', 'Performance measurement', 'Dashboard development', 'Management reporting', 'Bottleneck identification']],
    ['Automation and tools', ['Google Sheets', 'Google Apps Script', 'Google Drive', 'Google Forms', 'Microsoft Excel', 'Microsoft Word', 'Microsoft PowerPoint', 'PDF automation', 'Workflow automation', 'AI-assisted development', 'Claude Code', 'ChatGPT', 'Claude']],
    ['Project management', ['Project coordination', 'Workflow planning', 'Requirements management', 'Implementation planning', 'Progress monitoring', 'Testing and verification', 'Change tracking', 'Documentation', 'Rollout and training']]
  ];

  /* ---------------- build the flow ---------------- */
  var flowEl = document.getElementById('flow');
  var flowNodes = document.getElementById('flowNodes');
  var flowDetail = document.getElementById('flowDetail');
  var flowFill = document.getElementById('flowFill');
  var flowLen = 0, flowTapped = false;
  var activeStage = 0;

  /* the guided walkthrough: six stages in order, with the voice. It only ever starts
     from a tap on its own control. Nothing plays on load, and scrolling never starts it. */
  var auto = { on: false, i: 0, finished: false, seen: false, timer: null };
  var AUTO_GAP = 600;   /* beat between one stage and the next */
  var AUTO_BASE = 3000; /* a stage with no line still moves on its own */

  stages.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'node' + (i === 0 ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.innerHTML = '<span class="node-dot"></span><span class="node-name">' + s[0] + '</span>';
    b.addEventListener('click', function () { flowTapped = true; autoYield(); setStage(i); speakItem('nodes-' + (i + 1)); focusRevealed(flowDetail); refit(); });
    flowNodes.appendChild(b);
  });

  if (flowFill && flowFill.getTotalLength) {
    flowLen = flowFill.getTotalLength();
    flowFill.style.strokeDasharray = flowLen + ' ' + flowLen;
    flowFill.style.strokeDashoffset = flowLen;
  }

  function paintFlow() {
    var el = document.getElementById('system');
    if (!el || !flowLen) return;
    var r = el.getBoundingClientRect();
    var hold = Math.max(1, r.height - window.innerHeight);
    var p = clamp(-r.top / hold, 0, 1);
    flowFill.style.strokeDashoffset = (flowLen * (1 - clamp(p * 1.15, 0, 1))).toFixed(1);
    if (flowTapped || auto.on) return;
    var idx = Math.min(stages.length - 1, Math.floor(clamp(p * 1.1, 0, 0.999) * stages.length));
    if (idx !== activeStage) setStage(idx);
  }

  function setStage(i) {
    activeStage = i;
    Array.prototype.forEach.call(flowNodes.children, function (n, j) {
      n.classList.toggle('on', j === i);
      n.setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
    flowDetail.style.opacity = '0';
    setTimeout(function () {
      flowDetail.textContent = stages[i][1];
      flowDetail.style.opacity = '1';
    }, 120);
  }

  /* ---------------- guided walkthrough of the flow ----------------
     Tap the control and the six stages open in order, each with its own recorded line.
     The tap is the gesture that lets the voice play; nothing here fires on load or on
     scroll. A stage tap, the control, leaving the station, or reduced-motion stops it
     and leaves the station to the visitor. */
  var flowCtrl = null, flowBtn = null, flowCount = null, flowNarr = null;
  var autoMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function autoBlocked() { return false; }

  (function buildFlowControl() {
    if (!flowEl || !flowEl.parentNode) return;
    flowCtrl = document.createElement('div');
    flowCtrl.className = 'flow-auto';
    flowCtrl.innerHTML = '<button class="flow-play" type="button" aria-pressed="false">' +
      '<span class="flow-play-ico" aria-hidden="true"></span>' +
      '<span class="flow-play-lab"></span></button>' +
      '<span class="flow-count" aria-live="polite"></span>';
    flowEl.parentNode.insertBefore(flowCtrl, flowEl);
    flowBtn = flowCtrl.querySelector('.flow-play');
    flowCount = flowCtrl.querySelector('.flow-count');
    /* the robot's line, carried inside the card while the walkthrough runs, so a visitor
       with the sound off still reads it without the bubble covering anything */
    flowNarr = document.createElement('p');
    flowNarr.className = 'flow-narr';
    /* it sits directly under the control, so the words appear where the visitor's
       thumb just was, and it travels with the card like everything else */
    flowCtrl.appendChild(flowNarr);
    flowBtn.addEventListener('click', function () { if (auto.on) autoPause(); else autoStart(); });
    autoPaint(-1);
  })();

  function autoPos(i) { return fmt('flowPos', '{i} / {total}', { i: i + 1, total: stages.length }); }

  /* the line the robot is speaking, copied into the card for the length of the run */
  function showNarr() {
    if (!flowNarr || !flowEl) return;
    var cap = document.querySelector('.station-caption[data-for="system"]');
    var line = cap ? (cap.textContent || '').trim() : '';
    if (!line) { hideNarr(); return; }
    flowNarr.textContent = line;
    flowEl.classList.add('narrating');
    flowCtrl.classList.add('narrating');
  }
  function hideNarr() {
    if (flowEl) flowEl.classList.remove('narrating');
    if (flowCtrl) flowCtrl.classList.remove('narrating');
  }

  function autoPaint(i) {
    Array.prototype.forEach.call(flowNodes.children, function (n, j) {
      n.classList.toggle('playing', auto.on && j === i);
      n.classList.toggle('done', (auto.on || auto.finished || auto.seen) && j < i);
    });
    if (flowCount) flowCount.textContent = i < 0 ? '' : autoPos(Math.min(i, stages.length - 1));
    if (flowBtn) {
      flowBtn.classList.toggle('on', auto.on);
      flowBtn.setAttribute('aria-pressed', auto.on ? 'true' : 'false');
      var lab = flowBtn.querySelector('.flow-play-lab');
      if (lab) lab.textContent = auto.on ? T('flowPause', 'Pause') : T('flowPlay', 'Play the walkthrough');
      flowBtn.setAttribute('aria-label', auto.on ? T('flowPause', 'Pause') : T('flowPlay', 'Play the walkthrough'));
    }
  }

  function autoStart() {
    if (autoBlocked() || !flowNodes) return;
    if (auto.finished) { auto.i = 0; auto.finished = false; }
    auto.on = true;
    auto.seen = true;
    flowTapped = false;
    unlocked = true;
    if (!soundOn) setSound(true);   /* the tap is the gesture; the walkthrough is voiced */
    showNarr();
    autoStep(auto.i);
  }

  function autoStep(i) {
    if (!auto.on) return;
    auto.i = i;
    setStage(i);
    autoPaint(i);
    speakItem('nodes-' + (i + 1));
    clearTimeout(auto.timer);
    auto.timer = setTimeout(function () {
      /* never cut a line: if it is still speaking, let it finish, then move on */
      if (voiceEl && !voiceEl.paused && isFinite(voiceEl.duration)) {
        var left = (voiceEl.duration - voiceEl.currentTime) * 1000;
        if (left > 200) { auto.timer = setTimeout(autoNext, left + AUTO_GAP); return; }
      }
      autoNext();
    }, AUTO_BASE);
  }

  function autoNext() {
    if (!auto.on) return;
    if (auto.i >= stages.length - 1) { autoFinish(); return; }
    autoStep(auto.i + 1);
  }

  function autoFinish() {
    auto.on = false;
    auto.finished = true;
    hideNarr();
    clearTimeout(auto.timer);
    autoPaint(stages.length - 1);
  }

  function autoPause() {
    if (!auto.on) return;
    auto.on = false;
    hideNarr();
    clearTimeout(auto.timer);
    if (voiceEl) { try { voiceEl.pause(); } catch (e) {} }
    autoPaint(auto.i);
  }

  /* a stage tap hands the station back without stopping the line the visitor just asked for */
  function autoYield() {
    var wasActive = auto.seen;
    hideNarr();
    auto.on = false;
    auto.finished = false;
    auto.seen = false;
    clearTimeout(auto.timer);
    if (wasActive) autoPaint(-1);
  }

  function autoReset() {
    auto.on = false;
    auto.finished = false;
    auto.seen = false;
    auto.i = 0;
    clearTimeout(auto.timer);
    if (voiceEl) { try { voiceEl.pause(); voiceEl.currentTime = 0; } catch (e) {} }
    setStage(0);
    autoPaint(-1);
  }

  /* leaving the station stops it: it does not talk to an empty screen */
  if (window.IntersectionObserver) {
    var sysStation = document.getElementById('system');
    if (sysStation) new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting && (auto.on || auto.finished)) autoReset();
      });
    }, { threshold: 0.25 }).observe(sysStation);
  }

  /* ---------------- the system itself, as a page ----------------
     A separate file, opened deliberately in a new tab. It is never embedded in this
     station and never loaded with this page. */
  (function demoCue() {
    if (!flowEl || !flowEl.parentNode) return;
    var panel = flowEl.parentNode;
    var url = 'tms/';
    var wrap = document.createElement('div');
    wrap.className = 'demo-cue';
    wrap.innerHTML = '<p class="demo-line">' + T('demoLine', 'A working demo of this system with sample data: the tasks, the boards, the tickets and the publishing centre. It opens in its own tab, and it is in Arabic.') + '</p>' +
      '<a class="demo-open" href="' + url + '" target="_blank" rel="noopener noreferrer">' + T('demoBtn', 'Open the demo') + '<span class="arr" aria-hidden="true">\u2197</span></a>';
    panel.appendChild(wrap);
  })();

  /* reduced motion: no auto-advance and no auto-audio, the taps stay exactly as they were */
  if (autoMQ && autoMQ.addEventListener) autoMQ.addEventListener('change', function () {
    if (autoBlocked()) { autoReset(); if (flowCtrl) flowCtrl.style.display = 'none'; }
    else if (flowCtrl) flowCtrl.style.display = '';
  });

  /* ---------------- stepper (publishing) ---------------- */
  var stepWrap = document.getElementById('stepperSteps');
  var stepDetail = document.getElementById('stepperDetail');
  var stepCount = document.getElementById('stepCount');
  var stepFill = document.getElementById('stepperFill');
  var stepIndex = 0;

  publishSteps.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'step' + (i === 0 ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.textContent = s[0];
    b.addEventListener('click', function () { setStep(i); speakItem('steps-' + (i + 1)); focusRevealed(stepDetail); refit(); });
    stepWrap.appendChild(b);
  });

  function setStep(i) {
    stepIndex = (i + publishSteps.length) % publishSteps.length;
    Array.prototype.forEach.call(stepWrap.children, function (n, j) {
      n.classList.toggle('on', j === stepIndex);
      n.setAttribute('aria-selected', j === stepIndex ? 'true' : 'false');
    });
    stepDetail.textContent = publishSteps[stepIndex][1];
    stepCount.textContent = (stepIndex + 1) + ' / ' + publishSteps.length;
    stepFill.style.width = ((stepIndex + 1) / publishSteps.length * 100) + '%';
  }
  setStep(0);
  document.getElementById('stepPrev').addEventListener('click', function () { setStep(stepIndex - 1); focusRevealed(stepDetail); });
  document.getElementById('stepNext').addEventListener('click', function () { setStep(stepIndex + 1); focusRevealed(stepDetail); });

  /* ---------------- loop ---------------- */
  var loopWrap = document.getElementById('loopSteps');
  loopSteps.forEach(function (s) {
    var d = document.createElement('div');
    d.className = 'loop-step';
    d.innerHTML = '<p class="loop-name">' + s[0] + '</p><p class="loop-detail">' + s[1] + '</p>';
    loopWrap.appendChild(d);
  });

  /* ---------------- path ---------------- */
  var pathEl = document.getElementById('path');
  var pathFolds = [];
  /* most recent role first: a recruiter should meet the current work before the ladder */
  var pathOrder = path.map(function (_, i) { return i; }).reverse();
  pathOrder.forEach(function (pi) {
    var p = path[pi];
    var li = document.createElement('li');
    li.className = 'path-row';
    /* the bullet detail lives in the CV drawer and the PDF: the page keeps the line */
    var more = '';
    li.innerHTML = '<span class="path-years">' + p[0] + '</span><div class="path-body">'
      + '<p class="path-title">' + p[1] + '</p><p class="path-org">' + p[2] + '</p><p class="path-line">' + p[3] + '</p>'
      + '<ul class="path-more">' + more + '</ul>'
      + '</div><span class="path-toggle" aria-hidden="true">+</span>';
    /* the fold only exists on a phone. On a wide screen the whole record is already
       visible, so the row must not be announced as a button that does nothing. */
    function paintFold() {
      if (window.matchMedia('(max-width: 760px)').matches) {
        li.setAttribute('role', 'button');
        li.setAttribute('tabindex', '0');
        li.setAttribute('aria-expanded', li.classList.contains('open') ? 'true' : 'false');
      } else {
        li.removeAttribute('role');
        li.removeAttribute('tabindex');
        li.removeAttribute('aria-expanded');
        li.classList.remove('open');
        var tg = li.querySelector('.path-toggle');
        if (tg) tg.textContent = '+';
      }
    }
    pathFolds.push(paintFold);
    function toggle() {
      /* on wide screens the whole record is already visible: no fold, no tint */
      if (window.matchMedia('(min-width: 761px)').matches) return;
      var open = li.classList.toggle('open');
      li.setAttribute('aria-expanded', open ? 'true' : 'false');
      li.querySelector('.path-toggle').textContent = open ? '\u2212' : '+';
      refit();
      if (open) {
        speakItem('roles-' + (pi + 1));
        /* the bullet detail lives in the CV now, so when there is none the row
           itself is what the viewport and the focus go to */
        var more = li.querySelector('.path-more');
        var target = more && more.children.length ? more : li;
        focusRevealed(target);
        setTimeout(function () {
          if (li.classList.contains('open')) focusRevealed(target);
        }, 360);
      }
    }
    li.addEventListener('click', toggle);
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    pathEl.appendChild(li);
  });
  /* the current role reads open: it is the one a recruiter needs without a tap */
  (function () {
    var first = pathEl.firstElementChild;
    if (!first) return;
    first.classList.add('open');
    first.setAttribute('aria-expanded', 'true');
    var tg = first.querySelector('.path-toggle');
    if (tg) tg.textContent = '\u2212';
  })();
  /* the row's role follows the fold: a button on a phone, a plain row on a wide screen */
  pathFolds.forEach(function (f) { f(); });

  /* ---------------- skill tabs ---------------- */
  var tabsEl = document.getElementById('tabs');
  var panelEl = document.getElementById('tabPanel');
  skillGroups.forEach(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab' + (i === 0 ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.textContent = g[0];
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(tabsEl.children, function (n) { n.classList.remove('on'); n.setAttribute('aria-selected', 'false'); });
      b.classList.add('on');
      b.setAttribute('aria-selected', 'true');
      renderSkills(i);
      speakItem('skills-' + (i + 1));
      focusRevealed(panelEl);
      refit();
    });
    tabsEl.appendChild(b);
  });
  function renderSkills(i) {
    panelEl.innerHTML = skillGroups[i][1].map(function (s) { return '<li>' + s + '</li>'; }).join('');
  }
  renderSkills(0);

  /* ---------------- rail ---------------- */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('.rail a'));
  railLinks.forEach(function (a) {
    var label = a.getAttribute('data-label');
    var s = document.createElement('span');
    s.textContent = label;
    a.appendChild(s);
    a.setAttribute('aria-label', label);
  });

  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      railLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('on', on);
        if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
      });
      setSection(e.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(function (s) { io.observe(s); });

  /* ---------------- reveal ---------------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce) {
    Array.prototype.forEach.call(reveals, function (r) { r.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    Array.prototype.forEach.call(reveals, function (r) { ro.observe(r); });
  }

  /* ---------------- flow draw ---------------- */
  var drawn = false;
  var flowObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || drawn) return;
      drawn = true;
      flowEl.classList.add('drawn');
      paintFlow();
    });
  }, { threshold: 0.4 });
  flowObserver.observe(flowEl);

  /* ---------------- figures ---------------- */
  /* the figures are his reported numbers and they are printed once, as text.
     nothing counts up, abbreviates or rewrites them at any width: whatever
     the screen size or the moment you look, the same digits are on screen. */
  var figures = document.getElementById('figures');

  /* ---------------- scroll scenes ---------------- */
  var progressEl = document.getElementById('progress');
  var walkerEl = document.getElementById('walker');
  /* his own character takes the guide's place: one pose per station, held for the
     whole station, and a squash when it changes so the swap is seen, not blinked */
  var mascotImg = document.getElementById('mascotImg');
  /* his character reacts to the beat, not only to the station. Each station opens on
     the pose its own line calls for, and inside a scene the pose changes with the words:
     the chaos is the shock, the pieces coming together is him working it out, and the
     line that it became one structure is the idea landing. */
  var MASCOT_BEATS = {
    open:       [['heroic', 'nod']],
    problem:    [['surprised', 'shock']],
    system:     [['heroic', '']],
    automation: [['cool', '']],
    numbers:    [['excited', '']],
    person:     [['thinking', '']],
    publishing: [['heroic', '']],
    route:      [['cool', '']],
    cv:         [['heroic', 'nod']]
  };
  var SCENE_BEATS = {
    assemble: [[0.00, 'surprised', 'shock'], [0.46, 'thinking', ''], [0.82, 'thinking', 'idea']],
    swap:     [[0.00, 'cool', ''], [0.85, 'excited', 'idea']]
  };
  var scenePoseIdx = { assemble: -1, swap: -1 };
  var mascotPose = '';
  function mascotTargets() {
    var list = [];
    if (mascotImg) list.push(mascotImg);
    if (currentSection) {
      Array.prototype.forEach.call(document.querySelectorAll('.mascot-mini[data-for="' + currentSection + '"]'), function (m) { list.push(m); });
    }
    return list;
  }
  function setMascotPose(pose, accent) {
    if (!pose) return;
    var changed = pose !== mascotPose;
    if (changed) mascotPose = pose;
    var src = 'mascot-' + pose + '.png';
    mascotTargets().forEach(function (el) {
      if (changed && el.getAttribute('src') !== src) el.setAttribute('src', src);
      el.classList.remove('pop', 'acc-shock', 'acc-idea', 'acc-nod');
      el.classList.toggle('think', pose === 'thinking');
      void el.offsetWidth;
      if (accent) el.classList.add('acc-' + accent);
      else if (changed) el.classList.add('pop');
      clearTimeout(el._popTimer);
      el._popTimer = setTimeout(function () { el.classList.remove('pop', 'acc-shock', 'acc-idea', 'acc-nod'); }, 960);
    });
  }
  /* he answers what the visitor touches: every tap on a thing on screen gets a
     small nod from him, so the character is never parked while the page is being used */
  function mascotReact(accent) { setMascotPose(mascotPose || 'cool', accent || 'nod'); }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.frag, .node, .figure, .tab, .path-row, .step, .shot, .demo-cue')) mascotReact('nod');
  }, true);

  function stationPose(id, accent) {
    var b = MASCOT_BEATS[id] || [['cool', '']];
    setMascotPose(b[0][0], accent ? b[0][1] : '');
  }
  /* the scene's own clock drives the pose, so the face cannot run ahead of the words */
  function scenePose(key, p) {
    var beats = SCENE_BEATS[key];
    if (!beats) return;
    if (currentSection !== sceneStationId(key)) return;
    var idx = 0;
    for (var i = 0; i < beats.length; i++) { if (p >= beats[i][0]) idx = i; }
    if (idx === scenePoseIdx[key]) return;
    scenePoseIdx[key] = idx;
    setMascotPose(beats[idx][1], beats[idx][2]);
  }
  /* the idea is staged, not swapped: at the beat where he works out that the mess
     needed one system, a bulb comes up over his head, flickers, and holds lit */
  var ideaBulb = document.getElementById('ideaBulb');
  var bulbState = '';
  /* the narration for this station is 5.96s: the line runs to 5.53s, then silence.
     the bulb arrives as he says the last words and lights as the sentence ends, so it
     is cued by the voice itself rather than by a guessed offset. With the sound off
     it falls back to the scene clock, where the line arrives at 0.82. */
  var BULB_VOICE_ARRIVE = 5.24;
  var BULB_VOICE_LIT = 5.66;
  var BULB_ARRIVE_AT = 0.72;
  var BULB_LIT_AT = 0.82;
  function applyBulb(state) {
    var targets = [];
    if (ideaBulb) targets.push(ideaBulb);
    /* the bulb belongs to the problem station only: it never rides along to another one */
    Array.prototype.forEach.call(document.querySelectorAll('.idea-bulb[data-for="problem"]'), function (b) { targets.push(b); });
    targets.forEach(function (el) {
      el.classList.remove('arrive', 'lit');
      if (state === 'arrive' || state === 'lit') el.classList.add(state);
    });
  }
  function paintIdeaBulb(state) {
    if (state === bulbState) return;
    bulbState = state;
    applyBulb(state);
  }
  /* a bulb built after the beat has already passed still shows the state it is in */
  function syncIdeaBulb() { if (bulbState) applyBulb(bulbState); }
  function voiceClock() {
    if (!soundOn || !voiceEl || voiceEl.paused) return -1;
    var src = voiceEl.getAttribute('src') || '';
    if (src.indexOf('problem.mp3') === -1) return -1;
    var t = voiceEl.currentTime;
    return (isFinite(t) && t > 0) ? t : -1;
  }
  function sceneBulb(p) {
    if (currentSection !== 'problem') return;
    if (p < 0) { paintIdeaBulb('off'); return; }
    var vt = voiceClock();
    var arrive, lit;
    if (vt >= 0) { arrive = vt >= BULB_VOICE_ARRIVE; lit = vt >= BULB_VOICE_LIT; }
    else { arrive = p >= BULB_ARRIVE_AT; lit = p >= BULB_LIT_AT; }
    paintIdeaBulb(lit ? 'lit' : (arrive ? 'arrive' : 'off'));
  }
  (function preloadMascot() {
    ['surprised', 'thinking', 'heroic', 'cool', 'excited'].forEach(function (n) {
      var i = new Image(); i.src = 'mascot-' + n + '.png';
    });
  })();
  var walkerBody = document.getElementById('walkerBody');
  var roadFill = document.getElementById('roadFill');
  var bubble = document.getElementById('bubble');
  /* on a phone the line belongs to the dock, not to the robot: full width, never clipped */
  /* the caption always belongs to the guide's band, not to the robot's moving box */
  if (bubble && walkerEl) { walkerEl.appendChild(bubble); }
  var sunEl = document.getElementById('sun');
  var walkTimer = null;
  var bubbleTimer = null;

  var sectionLines = {
    open: ['Meet Ahmed. He does not wait to be handed the task. He finds the problem and builds the fix.', 'wave'],
    problem: ['Start with the mess he walked into: tasks, owners and progress, all kept apart.', 'walk'],
    system: ['So he built one system inside ElKheta: tasks, stages, and who owns what.', 'walk'],
    automation: ['Then he took the repeated steps out of the workflow, one at a time.', 'walk'],
    publishing: ['Next, publishing: preparation, review, go-live, then verification, all in one flow.', 'walk'],
    numbers: ['The numbers, and what each one came from. Open any of the seven.', 'paper'],
    person: ['How he works: understand, design, build, then prove it in the room.', 'walk'],
    route: ['The path here: the roles he held, newest first, and the degree behind them.', 'walk'],
    cv: ['The whole record on paper, plus the CV and how to reach him.', 'wave']
  };
  var currentSection = 'open';


  /* ---------------- narration ----------------
     The caption is always on screen; the voice is opt-in. A tap on the sound control is
     the gesture that unlocks audio, and from then on the voice speaks when the visitor
     taps a station. Nothing plays on load, and nothing plays on scroll. */
  var soundBtn = document.getElementById('sound');
  var voiceEl = document.getElementById('voice');
  var soundOn = false;
  var voiceTimer;

  /* one file per station, at the repository root: open.mp3, problem.mp3, ... */
  function voiceFile(id) { return id + '.mp3'; }

  /* the first gesture anywhere on the page is what unlocks audio; after it the
     browser lets the voice start on its own when the visitor reaches a station */
  var unlocked = false;
  function unlock() { unlocked = true; }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { once: true, passive: true, capture: true });
  });

  function playFile(src, fallback) {
    if (!soundOn || !voiceEl || !unlocked) return;
    voiceEl.setAttribute('data-fallback', fallback || '');
    if (voiceEl.getAttribute('src') !== src) {
      voiceEl.setAttribute('src', src);
      try { voiceEl.load(); } catch (e) {}
    }
    try { voiceEl.currentTime = 0; } catch (e) {}
    var p = voiceEl.play();
    if (p && p.catch) p.catch(function (err) {
      /* never let the control say on while nothing plays */
      if (err && (err.name === 'NotAllowedError' || err.name === 'NotSupportedError')) setSound(false);
    });
  }

  function speak(id) {
    if (!sectionLines[id]) return;
    playFile(voiceFile(id), '');
  }

  /* one short line per thing a visitor can tap, recorded in the same voice.
     The path is built from the key instead of a hand-written map, so a line can never
     be left out by accident. Counts are the number of tappable items. */
  var ITEM_COUNTS = { fig: 7, frag: 8, nodes: 6, steps: 5, step: 6, skills: 6, roles: 4 };
  function itemPath(key) {
    var parts = String(key).split('-');
    var group = parts[0], n = parseInt(parts[1], 10);
    if (!ITEM_COUNTS[group] || !(n >= 1 && n <= ITEM_COUNTS[group])) return null;
    return 'items/' + key + '.mp3';
  }
  var itemLockUntil = 0;
  function speakItem(key) {
    var src = itemPath(key);
    if (!src) return;
    clearTimeout(voiceTimer);
    /* an item's own line wins over a station line that is about to start */
    itemLockUntil = Date.now() + 1600;
    playFile(src, '');
  }

  function setSound(on) {
    soundOn = !!on;
    if (!soundBtn) return;
    soundBtn.classList.toggle('on', soundOn);
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', soundOn ? T('ariaOn', 'Narration is on. Turn it off.') : T('ariaOff', 'Narration is off. Turn it on.'));
    var lab = soundBtn.querySelector('.sound-label');
    if (lab) lab.textContent = soundOn ? T('soundOn', 'Sound on') : T('soundOff', 'Sound off');
    if (!soundOn && voiceEl) { try { voiceEl.pause(); voiceEl.currentTime = 0; } catch (e) {} }
  }

  /* volume and a stop control for the voice: the panel is the only place the level
     lives, and the pill shows a small dot while a line is speaking */
  var volEl = document.getElementById('vol');
  var stopBtn = document.getElementById('soundStop');
  var moreBtn = document.getElementById('soundMore');
  var soundPanel = document.getElementById('soundPanel');
  var soundWrap = document.getElementById('soundWrap');
  if (volEl && voiceEl) {
    var setVol = function (v) {
      var n = Math.max(0, Math.min(100, parseInt(v, 10) || 0));
      try { voiceEl.volume = n / 100; } catch (e) {}
      try { localStorage.setItem('am-vol', String(n)); } catch (e) {}
    };
    var stored = null;
    try { stored = localStorage.getItem('am-vol'); } catch (e) {}
    if (stored !== null) volEl.value = stored;
    setVol(volEl.value);
    volEl.addEventListener('input', function () { setVol(volEl.value); });
  }
  if (moreBtn && soundPanel) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = soundPanel.classList.toggle('open');
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!soundPanel.contains(e.target) && e.target !== moreBtn) {
        soundPanel.classList.remove('open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && soundPanel.classList.contains('open')) {
        soundPanel.classList.remove('open');
        moreBtn.setAttribute('aria-expanded', 'false');
        moreBtn.focus();
      }
    });
  }
  if (stopBtn) {
    stopBtn.addEventListener('click', function () {
      if (!voiceEl) return;
      try { voiceEl.pause(); voiceEl.currentTime = 0; } catch (e) {}
    });
  }
  if (voiceEl) {
    var markSpeaking = function (on) { if (soundBtn) soundBtn.classList.toggle('speaking', !!on); };
    voiceEl.addEventListener('play', function () { markSpeaking(true); });
    voiceEl.addEventListener('playing', function () { markSpeaking(true); });
    voiceEl.addEventListener('pause', function () { markSpeaking(false); });
    voiceEl.addEventListener('ended', function () { markSpeaking(false); });
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      unlocked = true;
      setSound(!soundOn);
      if (soundOn) speak(currentSection);
    });
    if (voiceEl) voiceEl.addEventListener('error', function () {
      /* a language set that is not recorded yet plays the English line instead of silence */
      var fb = voiceEl.getAttribute('data-fallback');
      if (fb) {
        voiceEl.setAttribute('data-fallback', '');
        voiceEl.setAttribute('src', fb);
        try { voiceEl.load(); } catch (e) {}
        var retry = voiceEl.play();
        if (retry && retry.catch) retry.catch(function () {});
        return;
      }
      if (soundOn) setSound(false);
    });
  }

  /* a station tap is the gesture; the voice follows the visitor, never the scroll.
     Only in-page station links are wired here: a link that leaves the page or starts a
     download (read.html, cv.pdf) is deliberately silent, because its line would be cut
     off by the navigation it causes. */
  document.addEventListener('click', function (e) {
    if (!soundOn || !e.target || !e.target.closest) return;
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = (a.getAttribute('href') || '').slice(1);
    if (!sectionLines[id]) return;
    captionLockUntil = Date.now() + 1800;
    var same = id === currentSection;
    setSection(id, true);
    if (same) speak(id);
  });

  setSound(false);
  /* the opening caption is written from the same table, so the first station is never stale */
  if (bubble && sectionLines.open) bubble.textContent = sectionLines.open[0];

  var navToggle = document.getElementById('navToggle');
  var navList = document.getElementById('navList');
  var navListItems = [];
  var prevBtn = document.getElementById('prevStation');
  var nextBtn = document.getElementById('nextStation');

  function paintStationNav(idx) {
    var nav = document.getElementById('stationNav');
    navBaseHidden = (idx === 0 || idx === stationOrder.length - 1);
    /* a station change earns the bar a moment on screen before it may slip away */
    navHold(1500);
    applyNavVisibility();
    var phone = window.matchMedia('(max-width: 760px)').matches;
    if (prevBtn) {
      var prevId = stationOrder[idx - 1];
      prevBtn.disabled = !prevId;
      prevBtn.textContent = prevId ? (phone ? '\u2039 ' + (stationNames[prevId] || '') : T('prevWith', 'Previous: ') + (stationNames[prevId] || '')) : T('prev', 'Previous');
    }
    if (nextBtn) {
      var nextId = stationOrder[idx + 1];
      nextBtn.disabled = !nextId;
      nextBtn.textContent = nextId ? (phone ? (stationNames[nextId] || '') + ' \u203a' : T('nextWith', 'Next: ') + (stationNames[nextId] || '')) : T('next', 'Next');
    }
  }

  function goStation(id) {
    var target = document.getElementById(id);
    if (!target) return;
    /* a jump is a station change too: the bar stays up while the page travels and
       for a moment after it lands, so the next jump is right where the reader tapped */
    navHold(2000);
    applyNavVisibility();
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { focusStation(id); }, reduce ? 0 : 190);
    setSection(id, true);
    /* the station is linkable: a colleague can be sent straight to it */
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  var topBtn = document.getElementById('topStation');
  if (topBtn) topBtn.addEventListener('click', function () { goStation('open'); });

  /* swipe between stations on a phone, arrows on a keyboard */
  var touchX = null, touchY = null;
  window.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1) { touchX = null; return; }
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (touchX === null || !e.changedTouches || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    var i = stationOrder.indexOf(currentSection);
    if (i < 0) return;
    /* a right swipe belongs to the browser's back gesture on a phone, so the
       swipe only ever moves forward; back is the Previous control and the arrows */
    if (dx < 0 && i < stationOrder.length - 1) goStation(stationOrder[i + 1]);
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var el = document.activeElement;
    var tag = (el && el.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    /* inside a control that uses the arrows itself, the arrows stay with it */
    if (el && el.closest && el.closest('.flow-nodes, .stepper-steps, .tabs, #path, .nav-list')) return;
    var i = stationOrder.indexOf(currentSection);
    if (i < 0) return;
    if (e.key === 'ArrowRight' && i < stationOrder.length - 1) { goStation(stationOrder[i + 1]); }
    if (e.key === 'ArrowLeft' && i > 0) { goStation(stationOrder[i - 1]); }
  });

  /* a link with a station fragment lands on that station */
  (function landOnHash() {
    var id = (location.hash || '').replace('#', '');
    if (!id || stationOrder.indexOf(id) < 0) return;
    setTimeout(function () { goStation(id); }, 260);
    /* the page settles at the top first; hold the landed station after that */
    setTimeout(function () { goStation(id); setSection(id, true); }, 1100);
  })();

  var stationNames = {
    open: 'Arrival', problem: 'The problem', system: 'The system', automation: 'The automation',
    publishing: 'Publishing hub', numbers: 'The numbers', person: 'How I work',
    route: 'The path here', cv: 'CV and contact'
  };
  var stationOrder = ['open', 'problem', 'system', 'automation', 'numbers', 'person', 'publishing', 'route', 'cv'];

  /* the previous/next bar is station chrome: it belongs to the walkthrough, so it
     shows while a station is on screen and fades away over anything that is not one
     (the demo strip, the sections after the last station). The jumps are unchanged. */
  var navBaseHidden = true;
  var navCover = 1;
  var navQueued = false;
  var navLastY = 0;
  var navScrolledAway = false;
  var navLockUntil = 0;
  var navHoldTimer = null;
  function navPhone() { return window.matchMedia('(max-width: 760px)').matches; }
  function navHold(ms) {
    var until = Date.now() + ms;
    if (until > navLockUntil) navLockUntil = until;
    if (navHoldTimer) clearTimeout(navHoldTimer);
    navHoldTimer = setTimeout(navSchedule, ms + 60);
  }
  function applyNavVisibility() {
    var nav = document.getElementById('stationNav');
    if (!nav) return;
    nav.hidden = navBaseHidden;
    /* a station has to be the thing on screen: a sliver of the next one peeking
       under the demo strip is not "in the station". On a phone the bar also gets
       out of the reader's way: down hides it, up brings it straight back, and a
       station change keeps it up long enough to be used. */
    var held = Date.now() < navLockUntil;
    var out = navCover < 1 || (!held && navPhone() && navScrolledAway);
    nav.classList.toggle('is-out', out);
  }
  function navMeasure() {
    navQueued = false;
    var nav = document.getElementById('stationNav');
    if (!nav) return;
    var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
    var dy = sy - navLastY;
    navLastY = sy;
    var holding = Date.now() < navLockUntil;
    if (!navPhone()) navScrolledAway = false;
    else if (!holding && Math.abs(dy) > 6) navScrolledAway = dy > 0;
    var r = nav.getBoundingClientRect();
    if (!r.width) { applyNavVisibility(); return; }
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!vh) return;
    /* on a phone the bar is parked at the top of the reading area, so it has to
       be standing on a station; in the desktop corner it goes when the stations
       no longer fill most of the screen */
    var mid = r.top + r.height / 2;
    var ok = false;
    if (mid < vh / 2) {
      for (var i = 0; i < stationOrder.length; i++) {
        var el = document.getElementById(stationOrder[i]);
        if (!el) continue;
        var s = el.getBoundingClientRect();
        if (s.top <= mid && s.bottom >= mid) { ok = true; break; }
      }
    } else {
      var covered = 0;
      for (var j = 0; j < stationOrder.length; j++) {
        var e2 = document.getElementById(stationOrder[j]);
        if (!e2) continue;
        var s2 = e2.getBoundingClientRect();
        var t2 = Math.max(0, s2.top), b2 = Math.min(vh, s2.bottom);
        if (b2 > t2) covered += b2 - t2;
      }
      ok = (covered / vh) >= 0.6;
    }
    navCover = ok ? 1 : 0;
    applyNavVisibility();
  }
  function navSchedule() {
    if (navQueued) return;
    navQueued = true;
    if (window.requestAnimationFrame) requestAnimationFrame(navMeasure); else setTimeout(navMeasure, 60);
  }
  /* the page scrolls inside the body on some browsers, and the window on others:
     a listener on the window alone never hears the body, which left the scenes frozen
     until some other event forced a repaint. A capture listener on the document hears
     both, so the journey plays for a visitor who has done nothing but scroll. */
  document.addEventListener('scroll', navSchedule, { passive: true, capture: true });
  window.addEventListener('resize', navSchedule);
  navSchedule();

  if (navList) {
    stationOrder.forEach(function (id, i) {
      var a = document.createElement('a');
      a.href = '#' + id;
      a.innerHTML = '<span class="nav-num">' + (i + 1) + '</span><span class="nav-name">' + (stationNames[id] || id) + '</span>';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        setNavOpen(false);
        goStation(id);
      });
      navList.appendChild(a);
      navListItems.push(a);
    });
    var plain = document.createElement('a');
    plain.href = './read.html';
    plain.className = 'nav-plain';
    plain.innerHTML = '<span class="nav-plain-icon" aria-hidden="true">\u2197</span><span class="nav-name">' + T('readPage', 'Read it as a page') + '</span>';
    navList.appendChild(plain);
  }
  var navScrim = document.getElementById('navScrim');
  function setNavOpen(open) {
    if (!navList || !navToggle) return;
    navList.hidden = !open;
    if (navScrim) navScrim.hidden = !open;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.classList.toggle('open', open);
    if (open) { var first = navList.querySelector('a'); if (first) first.focus({ preventScroll: true }); }
  }
  if (navScrim) navScrim.addEventListener('click', function () { setNavOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navList && !navList.hidden) setNavOpen(false);
  });
  /* the menu button opens and closes a list of stations; it is silent itself, and each
     row inside it speaks the line of the station it goes to */
  if (navToggle) {
    navToggle.addEventListener('click', function () { setNavOpen(navList.hidden); });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () {
    var i = stationOrder.indexOf(currentSection);
    if (i > 0) goStation(stationOrder[i - 1]);
  });
  if (nextBtn) nextBtn.addEventListener('click', function () {
    var i = stationOrder.indexOf(currentSection);
    if (i > -1 && i < stationOrder.length - 1) goStation(stationOrder[i + 1]);
  });
  paintStationNav(0);

  /* phones have no band and no fixed overlay: the guide and its line belong to the
     station, at the end of it, so neither can ever sit on a line of text */
  (function buildStationGuides() {
    var sourceSvg = walkerBody ? walkerBody.querySelector('svg') : null;
    stationOrder.forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec || !sectionLines[id]) return;
      var host = sec.querySelector('.station-inner') || sec.querySelector('.scene-sticky');
      if (!host) return;
      var block = document.createElement('div');
      block.className = 'station-guide';
      if (narrow) {
        /* the same character, at the size the station line can hold on a phone */
        var mini = document.createElement('span');
        mini.className = 'guide-mini';
        var mimg = document.createElement('img');
        mimg.className = 'mascot-mini';
        mimg.alt = '';
        mimg.decoding = 'async';
        mimg.setAttribute('data-for', id);
        var mb = document.createElement('span');
        mb.className = 'idea-bulb';
        mb.setAttribute('data-for', id);
        mb.setAttribute('aria-hidden', 'true');
        mb.innerHTML = '<span class="idea-glow"></span>' + (ideaBulb ? ideaBulb.querySelector('svg').outerHTML : '');
        mini.appendChild(mb);
        mimg.src = 'mascot-' + ((MASCOT_BEATS[id] || [['cool']])[0][0]) + '.png';
        mini.appendChild(mimg);
        block.appendChild(mini);
      }
      var cap = document.createElement('p');
      cap.className = 'station-caption';
      cap.setAttribute('data-for', id);
      cap.textContent = sectionLines[id][0];
      block.appendChild(cap);
      host.appendChild(block);
    });
    if (narrow) {
      syncIdeaBulb();
      var top = document.querySelector('.top');
      var hire = top && top.querySelector('.hire');
      var sw = document.getElementById('soundWrap') || soundBtn;
      if (top && sw && hire) top.insertBefore(sw, hire);
    }
  })();

  /* on a phone a card taller than the window is always sliced by the fixed band,
     so a tall card becomes two stops instead: same surface, one after the other */
  function splitTallCards() {
    if (!narrow) return;
    var limit = window.innerHeight - 152 - 84;
    function over(el) { return el.getBoundingClientRect().height > limit; }
    function newCard(after, cls) {
      var c = document.createElement('div');
      c.className = cls + ' split-card';
      after.parentNode.insertBefore(c, after.nextSibling);
      return c;
    }
    var panels = document.querySelectorAll('.station .panel');
    Array.prototype.forEach.call(panels, function (panel) {
      if (panel.dataset.split || !over(panel)) return;
      var card = newCard(panel, panel.className);
      var kids = Array.prototype.slice.call(panel.children);
      for (var i = kids.length - 1; i >= 0; i--) {
        card.insertBefore(kids[i], card.firstChild);
        if (!over(panel)) break;
      }
      panel.dataset.split = '1';
      /* the moved block can still be taller than the window: split its longest
         list across a further card rather than letting the band slice a line */
      var guard = 0;
      while (over(card) && guard++ < 6) {
        var lists = card.querySelectorAll('ol, ul');
        var longest = null;
        Array.prototype.forEach.call(lists, function (l) {
          if (!longest || l.children.length > longest.children.length) longest = l;
        });
        if (!longest || longest.children.length < 3) break;
        var tail = newCard(card, panel.className);
        var list = longest.cloneNode(false);
        tail.appendChild(list);
        while (longest.children.length > 2 && over(card)) {
          list.insertBefore(longest.lastElementChild, list.firstChild);
        }
        if (!list.children.length) { tail.parentNode.removeChild(tail); break; }
      }
      /* a panel that handed everything to the cards behind it is left holding nothing
         but its label: drop the empty card instead of showing a box with no content */
      var leftovers = Array.prototype.slice.call(panel.children).filter(function (k) {
        return !(k.classList && k.classList.contains('label'));
      });
      if (!leftovers.length) panel.style.display = 'none';
    });
  }
  splitTallCards();

  /* anything that changes a station's height (an opened role, a chosen tab, a placed
     fragment) re-runs the fit, so the composition always stays inside the frame */
  var refitTimer = null;
  function refit() {
    clearTimeout(refitTimer);
    refitTimer = setTimeout(function () { fitStations(); }, 120);
    setTimeout(function () { fitStations(); }, 460);
  }
  var stNum = document.getElementById('stNum');
  var stName = document.getElementById('stName');
  var topEl = document.querySelector('.top');

  function paintStationTag(id) {
    if (topEl) topEl.classList.toggle('on-dark', id === 'numbers' || id === 'problem' || id === 'automation');
  }
  paintStationTag('open');

  /* a tapped station owns the caption until the page arrives there, so the words on
     screen and the words being spoken are always the same station */
  var captionLockUntil = 0;

  /* ---------------- the guide reacts to what the visitor does ----------------
     Three moments, and each one earns its line: an invitation on the figures, a nudge
     if the CV is reached and nothing is touched, and a warning that the LinkedIn card
     leaves the page. Nothing here narrates what the visitor just did. */
  var REACT = {
    figs: { en: 'Open any of the seven and I\u2019ll say what it counts.', file: 'react-figures', ar: '' },
    cv:   { en: 'The CV is the PDF at the bottom of this station.', file: 'react-cv', ar: '' },
    li:   { en: 'That opens LinkedIn in a new tab.', file: 'react-linkedin', ar: '' }
  };
  function reactText(k) { return REACT[k].en; }
  var reactTimer = null, figuresTouched = false, cvTouched = false, liWarned = false;
  /* on a phone the caption is a per-station element, not the robot's bubble, so the
     same words have to be written to whichever one the visitor can actually see */
  function paintCaption(txt) {
    if (!narrow) return;
    var cap = document.querySelector('.station-caption[data-for="' + currentSection + '"]');
    if (cap) cap.textContent = txt;
  }
  function reactLine(k) {
    var r = REACT[k];
    if (!r || !bubble) return;
    bubble.textContent = reactText(k);
    bubble.classList.add('show');
    paintCaption(reactText(k));
    if (typeof paintWalker === 'function') paintWalker();
    if (soundOn && unlocked) playFile(r.file + '.mp3', '');
  }
  function armReaction(id) {
    clearTimeout(reactTimer);
    if (id === 'numbers' && !figuresTouched) {
      reactTimer = setTimeout(function () {
        if (currentSection === 'numbers' && !figuresTouched) reactLine('figs');
      }, 2600);
    } else if (id === 'cv' && !cvTouched) {
      reactTimer = setTimeout(function () {
        if (currentSection === 'cv' && !cvTouched) reactLine('cv');
      }, 4000);
    }
  }

  function setSection(id, force) {
    if (!sectionLines[id] || id === currentSection) return;
    if (!force && Date.now() < captionLockUntil) return;
    currentSection = id;
    paintStationTag(id);
    var sIdx = stationOrder.indexOf(id);
    if (sIdx > -1) {
      paintStationNav(sIdx);
      Array.prototype.forEach.call(navListItems, function (a) {
        if (a.getAttribute('href') === '#' + id) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
      });
    }
    if (soundOn && unlocked) {
      clearTimeout(voiceTimer);
      voiceTimer = setTimeout(function () {
        if (currentSection !== id || Date.now() < itemLockUntil) return;
        speak(id);
      }, 380);
    }
    var line = sectionLines[id];
    walkerEl.setAttribute('data-pose', line[1]);
    stationPose(id, true);
    if (id === 'problem') syncIdeaBulb(); else paintIdeaBulb('off');
    bubble.textContent = fmt('bubble', '{i} of {total} · ', { i: stationOrder.indexOf(id) + 1, total: stationOrder.length }) + line[0];
    bubble.classList.add('show');
    paintCaption(line[0]);
    /* the line's width changes with its text, so re-place the guide once it has laid out */
    requestAnimationFrame(function () { requestAnimationFrame(paintWalker); });
    setTimeout(paintWalker, 90);
    /* the caption is the station's line, not a passing remark: it stays while you are here */
    clearTimeout(bubbleTimer);
    paintWalker();
    kickWalker();
    armReaction(id);
  }

  var WALK_ANCHORS = [0.04, 0.62, 0.26, 0.70, 0.30, 0.60, 0.28, 0.64, 0.30];
  var walkX = 24;

  /* the guide's lane is measured from the left edge */
  function placeWalker(x) {
    var w = walkerBody.offsetWidth || 84;
    var left = x;
    walkerBody.style.left = left.toFixed(1) + 'px';
    walkerEl.classList.toggle('flip', left > window.innerWidth / 2 - 42);
  }
  var walkRaf = null;
  var lastScrollAt = 0;

  /* the caption owns the left end of the band, so the guide's lane starts after it
     and the two can never stand on each other */
  function captionLane() {
    /* the character owns the left end of the band and the caption reads to its right,
       so the guide's lane no longer has to clear the bubble */
    return 0;
  }

  function walkTarget() {
    var w = walkerBody.offsetWidth || 84;
    /* he stands his ground on the left instead of travelling under the station nav */
    return 24;
  }

  function walkStep() {
    var target = walkTarget();
    var d = target - walkX;
    walkX += d * 0.18;
    if (Math.abs(d) < 0.6) walkX = target;
    placeWalker(walkX);
    var moving = Math.abs(target - walkX) > 0.8;
    var wheeling = Date.now() - lastScrollAt < 160;
    walkerEl.classList.toggle('walking', moving || wheeling);
    if (moving || wheeling) {
      walkRaf = requestAnimationFrame(walkStep);
    } else {
      walkRaf = null;
    }
  }

  function kickWalker() {
    if (reduce) {
      walkX = walkTarget();
      placeWalker(walkX);
      paintWalker();
      return;
    }
    if (!walkRaf) walkRaf = requestAnimationFrame(walkStep);
  }

  function paintWalker() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    var w = walkerBody.offsetWidth || 84;
    var travel = window.innerWidth - w - 56;
    var x = walkX;
    placeWalker(x);
    if (bubble) {
      var cx = x + w / 2;
      var bw = bubble.getBoundingClientRect().width || bubble.offsetWidth || 240;
      if (narrow) {
        /* phone: the line is anchored to the dock itself (see the mobile CSS) */
        bubble.style.left = '';
        bubble.style.right = '';
        bubble.style.marginLeft = '0px';
        bubble.style.transform = '';
      } else {
        /* desktop: the caption reads to the right of the character, on the band's line.
           Measured from the art itself, so it holds for every pose width and every
           viewport instead of guessing at an offset */
        bubble.style.left = '0px';
        bubble.style.right = 'auto';
        bubble.style.marginLeft = '0px';
        bubble.style.transform = 'none';
        if (mascotImg && mascotImg.getBoundingClientRect().width) {
          var mRight = mascotImg.getBoundingClientRect().right;
          var bLeft = bubble.getBoundingClientRect().left;
          bubble.style.transform = 'translate(' + Math.round(mRight + 18 - bLeft) + 'px, -6px)';
        }
      }
    }
    roadFill.style.width = (p * 100).toFixed(2) + '%';
    if (sunEl && !reduce) {
      sunEl.style.transform = 'translateY(' + (scrollNow() * 0.06).toFixed(1) + 'px)';
    }
  }
  var openName = document.getElementById('openName');
  var assembleScene = document.getElementById('problem');
  var swapScene = document.getElementById('automation');
  var loopEl = document.getElementById('loop');
  var loopFill = document.getElementById('loopFill');
  var loopStepEls = Array.prototype.slice.call(loopWrap.children);
  var scatter = document.getElementById('scatter');
  var frags = Array.prototype.slice.call(scatter.querySelectorAll('.frag'));
  var assembleNote = document.getElementById('assembleNote');
  var swapCount = document.getElementById('swapCount');
  var beforeItems = Array.prototype.slice.call(document.querySelectorAll('.swap-col[data-side="before"] li'));
  var afterItems = Array.prototype.slice.call(document.querySelectorAll('.swap-col[data-side="after"] li'));
  var swapEl = document.getElementById('swap');

  /* the six steps and what replaced each one, in the order they are told */
  var swapReplace = [
    'Automated PDF generation and processing',
    'Automated folder creation and Drive organization',
    'HR attendance and fingerprint workflows',
    'Automated payslip generation and archiving',
    'Data Entry task distribution and monitoring',
    'Automated reporting and dashboards'
  ];
  /* every replacement line already exists in the page, collapsed: the scroll opens it,
     so nothing is built mid-animation and nothing jumps while the list is being read */
  var swapOuts = [];
  var afterIdx = [];
  var matchedAfter = [];
  beforeItems.forEach(function (li, i) {
    var out = document.createElement('p');
    out.className = 'swap-out is-hidden';
    out.textContent = T('replacedBy', 'replaced by ') + (swapReplace[i] || '');
    li.insertAdjacentElement('afterend', out);
    swapOuts.push(out);
  });
  (function () {
    var idx = {};
    afterItems.forEach(function (a, j) { idx[a.textContent.trim()] = j; });
    swapReplace.forEach(function (name, i) {
      var j = idx[name];
      afterIdx[i] = (typeof j === 'number') ? j : -1;
      if (typeof j === 'number') matchedAfter[j] = true;
    });
  })();

  /* the automation station is pinned on a wide screen and a plain document on a phone,
     so its progress comes from the pinned scene on desktop and from the swap block's own
     travel through the viewport on a phone: the same six beats, no timers */
  function swapProgress() {
    var total = swapScene.getBoundingClientRect().height - window.innerHeight;
    if (!narrow && total > 60) return sceneProgress(swapScene);
    var r = swapEl.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var start = vh * 0.94;
    var span = Math.max(360, vh * 0.95);
    return clamp((start - r.top) / span, 0, 1);
  }

  /* the mess, the answer, the tidy: one scroll beat, no timers.
     The chips sit in a hand-tossed mess and drift a little; the answer lands at the top
     of the stage; then each chip travels to its place in an ordered board, one after the
     other, and the frame closes behind them. It ends tidied and stays tidied: nothing
     loops, and scrolling back up plays it backwards. */
  var CHAOS = [
    /* x and y as a fraction of the stage, rotation, scale */
    [-0.30, -0.30, -6.5, 0.97],
    [ 0.25, -0.22,  7.0, 1.00],
    [-0.20, -0.02, -3.0, 0.99],
    [ 0.18,  0.12,  5.0, 0.96],
    [-0.28,  0.33, -8.0, 1.00],
    [ 0.30, -0.06,  4.0, 0.97],
    [ 0.02,  0.26, -4.0, 0.98]
  ];
  var SLOT_Y = [0.32, 0.49, 0.66, 0.83];
  var PILL_Y = 0.11;
  function slotFor(i) {
    if (i === 6) return [0.50, SLOT_Y[3]];
    return [i % 2 === 0 ? 0.27 : 0.73, SLOT_Y[Math.floor(i / 2)]];
  }
  /* a short, quiet overshoot: the chip arrives and settles, it does not bounce */
  function easeSettle(t) {
    var u = t - 1;
    return 1 + 2.2 * u * u * u + 1.2 * u * u;
  }

  function sceneProgress(el) {
    var rect = el.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  /* on a phone this station is not a tall scroll scene, so its progress is read from the
     scatter's own travel through the viewport instead: the same three beats, no timers */
  function assembleProgress() {
    var total = assembleScene.getBoundingClientRect().height - window.innerHeight;
    if (!narrow && total > 60) return sceneProgress(assembleScene);
    var r = scatter.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var start = vh * 0.92;
    var span = Math.max(260, vh * 0.55);
    return clamp((start - r.top) / span, 0, 1);
  }

  /* where each piece will sit once tidied, measured as it is drawn */
  var bounds = { l: 1e4, r: -1e4, t: 1e4, b: -1e4 };
  var pillHalf = 17;
  function box(i, cx, cy, el) {
    var hw = (el.offsetWidth || 80) / 2, hh = (el.offsetHeight || 34) / 2;
    if (i === 7) pillHalf = hh;
    bounds.l = Math.min(bounds.l, cx - hw);
    bounds.r = Math.max(bounds.r, cx + hw);
    bounds.t = Math.min(bounds.t, cy - hh);
    bounds.b = Math.max(bounds.b, cy + hh);
  }

  /* ---------------- the scenes play on their own clock ----------------
     No scroll progress and no input: when the stage is properly in view the sequence
     starts, runs in order at reading pace, settles, and replays from the beginning if
     the visitor leaves the section and comes back. The scroll position is no longer
     what drives either scene. */
  var sceneClock = {
    assemble: { p: null, t0: 0, dur: 7600, playing: false, done: false },
    swap: { p: null, t0: 0, dur: 7600, playing: false, done: false }
  };

  function paintAssemble() {
    var p = (sceneClock.assemble.p !== null ? sceneClock.assemble.p : assembleProgress());
    bounds = { l: 1e4, r: -1e4, t: 1e4, b: -1e4 };
    if (narrow) {
      /* the phone stylesheet turns the scatter into a flat list; the sequence needs a
         fixed stage, so the box is given one here rather than in the stylesheet */
      scatter.style.setProperty('height', '44vh', 'important');
      scatter.style.setProperty('min-height', '300px', 'important');
      scatter.style.setProperty('max-height', '380px', 'important');
      scatter.style.setProperty('display', 'block', 'important');
      scatter.style.setProperty('margin', '16px 0 6px', 'important');
    }
    var w = scatter.clientWidth;
    var h = scatter.clientHeight;
    var lean = clamp((p - 0.16) / 0.22, 0, 1);     /* the mess starts leaning in */
    var arrive = clamp((p - 0.24) / 0.14, 0, 1);   /* the answer lands */
    var close = clamp((p - 0.52) / 0.22, 0, 1);    /* the board closes behind it */
    frags.forEach(function (f, i) {
      /* the phone stylesheet parks the chips in a flat list; the sequence needs them
         where the scroll puts them, so the inline values carry the important flag */
      f.style.setProperty('position', 'absolute', 'important');
      var placed = f.classList.contains('placed');
      if (i === 7) {
        /* the structure is not one of the fragments: it arrives first, and it stays */
        var a = placed ? 1 : arrive;
        var ae = 1 - Math.pow(1 - a, 3);
        f.style.setProperty('opacity', a.toFixed(2), 'important');
        f.style.setProperty('transform', 'translate(-50%, -50%) translate(0px, ' + (((PILL_Y - 0.5) * h) + (1 - ae) * 26).toFixed(1) + 'px) scale(' + (0.86 + 0.14 * ae).toFixed(3) + ')', 'important');
        f.style.pointerEvents = a > 0.4 ? '' : 'none';
        f.setAttribute('aria-hidden', a > 0.4 ? 'false' : 'true');
        f.style.zIndex = '20';
        box(7, w / 2, PILL_Y * h, f);
        return;
      }
      var c = CHAOS[i];
      /* the widest chip sets the edge: nothing may leave the stage at any width */
      var half = (f.offsetWidth || 80) / 2 + 6;
      var limit = Math.max(0, w / 2 - half);
      var cx = clamp(c[0] * w, -limit, limit);
      /* in the mess the chips drift a little, and the drift calms as the answer lands */
      var drift = (1 - lean) * 7;
      var chX = cx + Math.sin(p * 3.4 + i * 1.7) * drift;
      var chY = c[1] * h + Math.cos(p * 2.9 + i * 2.1) * drift * 0.8;
      var chR = c[2] * (1 - 0.55 * lean) + Math.sin(p * 2.2 + i) * 1.6 * (1 - lean);
      /* then the mess leans toward the answer before it lines up under it */
      chX = lerp(chX, chX * 0.9, lean);
      chY = lerp(chY, chY * 0.94 + (PILL_Y - 0.5) * h * 0.08, lean);
      var s = slotFor(i);
      var sx = clamp(s[0] * w - w / 2, -limit, limit);
      var sy = (s[1] - 0.5) * h;
      /* one chip after another, in reading order, so the tidy reads as a sequence */
      var t = placed ? 1 : clamp((p - (0.38 + i * 0.026)) / 0.22, 0, 1);
      var e = t <= 0 ? 0 : (t >= 1 ? 1 : easeSettle(t));
      var x = lerp(chX, sx, e);
      var y = lerp(chY, sy, e);
      var r = lerp(chR, 0, e);
      var sc = lerp(c[3], 1, e);
      f.style.setProperty('transform', 'translate(-50%, -50%) translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) rotate(' + r.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')', 'important');
      f.style.setProperty('opacity', '1', 'important');
      f.style.zIndex = String(10 + i);
      box(i, w / 2 + sx, h / 2 + sy, f);
    });
    /* the board closes around what is actually on it, at every width */
    var pad = Math.max(14, Math.round(w * 0.03));
    scatter.style.setProperty('--fb-t', Math.max(0, bounds.t - pad).toFixed(1) + 'px');
    scatter.style.setProperty('--fb-r', Math.max(0, w - (bounds.r + pad)).toFixed(1) + 'px');
    scatter.style.setProperty('--fb-b', Math.max(0, h - (bounds.b + pad)).toFixed(1) + 'px');
    scatter.style.setProperty('--fb-l', Math.max(0, bounds.l - pad).toFixed(1) + 'px');
    scatter.style.setProperty('--sp-t', (PILL_Y * h + pillHalf + 9).toFixed(1) + 'px');
    scatter.style.setProperty('--sp-b', Math.max(0, h - (bounds.b + pad)).toFixed(1) + 'px');
    var allPlaced = frags.every(function (f) { return f.classList.contains('placed'); });
    scatter.classList.toggle('arrived', arrive > 0.5);
    scatter.classList.toggle('tidy', close > 0.25);
    scatter.classList.toggle('solved', allPlaced || close > 0.6);
    if (assembleHint) {
      /* once the pieces tidy themselves there is nothing left to tap */
      var hintOut = clamp((p - 0.40) / 0.22, 0, 1);
      assembleHint.style.opacity = (1 - hintOut).toFixed(2);
      assembleHint.setAttribute('aria-hidden', hintOut > 0.6 ? 'true' : 'false');
    }
    assembleNote.textContent = allPlaced
      ? T('assembleDone', 'You just did by hand what he built into a system.')
      : (p > 0.82 ? T('assembleHalf', 'One structure a large team could actually run on.') : T('assembleNone', 'Scattered across places that do not talk to each other.'));
  }

  /* ---------------- figures: the strip travels as you scroll ---------------- */
  var figuresWin = document.querySelector('.figures-window');
  var figuresTrack = document.getElementById('figures');
  var numbersScene = document.getElementById('numbers');
  function paintFigures() {
    if (!figuresWin || !figuresTrack || !numbersScene) return;
    if (simple) { figuresWin.classList.remove('at-start', 'at-end'); return; }
    var p = sceneProgress(numbersScene);
    var shift = Math.max(0, figuresTrack.scrollWidth - figuresWin.clientWidth);
    var t = clamp((p - 0.10) / 0.55, 0, 1);
    figuresTrack.style.transform = 'translateX(' + (-shift * t).toFixed(1) + 'px)';
    figuresWin.classList.toggle('at-start', t <= 0.02);
    figuresWin.classList.toggle('at-end', t >= 0.985);
    /* a figure whose glyphs would be sliced by the window edge shows no text at all:
       it fades in only once it is whole, so no letter is ever cut in half */
    var wr = figuresWin.getBoundingClientRect();
    Array.prototype.forEach.call(figuresTrack.children, function (f) {
      var r = f.getBoundingClientRect();
      var whole = r.left >= wr.left - 1 && r.right <= wr.right + 1;
      f.style.opacity = whole ? '' : '0';
    });
  }

  var swapPanel = swapEl.parentNode;
  var swapWrap = swapPanel.parentNode;
  var swapBaseH = 0, swapBaseW = 0;

  /* the panel is centred in a pinned frame, so every replacement line that opened would
     lift the heading and the lines already read. The wrap carries the growth back as a
     top margin, which in a centred flex frame holds the top of the block exactly still,
     so the list opens downward and nothing above it moves at any frame. */
  function measureSwapBase(h) {
    /* the closed height is the anchor, and it re-reads itself every time the list is
       back at rest, so a late font or a resize cannot leave a few pixels of drift */
    if (swapBaseW === swapWrap.clientWidth && swapBaseH && h > swapBaseH + 0.5) return;
    swapBaseH = h;
    swapBaseW = swapWrap.clientWidth;
  }

  function paintSwap() {
    if (swapTouched) return;
    if (swapBaseW && swapBaseW !== swapWrap.clientWidth) { swapBaseH = 0; swapWrap.style.marginTop = ''; }
    var pinned = !narrow && (swapScene.getBoundingClientRect().height - window.innerHeight) > 60;
    var p = (sceneClock.swap.p !== null ? sceneClock.swap.p : swapProgress());
    /* six windows, one per before line: picked out, struck, its replacement resolved,
       then its after counterpart lit. The last window closes at SETTLE, and everything
       after that is the finished state, held still. */
    var STEP = 0.125, START = 0.10, WIN = 0.125;
    var SETTLE = START + (beforeItems.length - 1) * STEP + WIN;
    var gone = 0;
    beforeItems.forEach(function (li, i) {
      var t = (p - (START + i * STEP)) / WIN;
      var live = t >= 0 && t < 1;
      var struck = t >= 0.30;
      /* the line stops being the one on stage the moment it is struck, so it cannot sit
         red and bold while the counter already says the run is over */
      var settledItem = t >= 1;
      /* the replacement shows while its line is the one being talked about, then the
         line settles struck and the finished AFTER column carries the record: one
         sentence on screen at a time, and no growing block to read around */
      var outOn = live && t >= 0.45;
      var afterOn = t >= 0.62;
      if (settledItem) gone++;
      li.classList.toggle('live', live);
      li.classList.toggle('gone', struck);
      li.classList.toggle('wait', p >= START && p < SETTLE && !struck);
      if (swapOuts[i]) {
        swapOuts[i].classList.toggle('is-hidden', !outOn);
        swapOuts[i].classList.toggle('on', outOn);
      }
      var j = afterIdx[i];
      if (j >= 0) {
        afterItems[j].classList.toggle('in', afterOn || p >= SETTLE);
        afterItems[j].classList.toggle('hit', live && afterOn && !struck);
      }
    });
    /* the after lines that are not a replacement for one of the six come up last,
       when the section settles on the finished state */
    afterItems.forEach(function (a, j) {
      if (matchedAfter[j]) return;
      a.classList.toggle('in', p >= SETTLE);
    });
    swapCount.textContent = fmt('ofSteps', '{n} of {total} steps removed', { n: gone, total: beforeItems.length });
    if (!pinned) { swapWrap.style.marginTop = ''; return; }
    var h = swapPanel.getBoundingClientRect().height;
    measureSwapBase(h);
    var grow = h - swapBaseH;
    swapWrap.style.marginTop = grow > 0.5 ? grow.toFixed(1) + 'px' : '';
  }

  function paintLoop() {
    if (simple) {
      loopFill.style.width = '100%';
      loopStepEls.forEach(function (s) { s.classList.add('on'); });
      return;
    }
    var rect = loopEl.getBoundingClientRect();
    var p = clamp((window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.2), 0, 1);
    loopFill.style.width = (p * 100).toFixed(1) + '%';
    var lit = Math.round(p * loopStepEls.length);
    loopStepEls.forEach(function (s, i) { s.classList.toggle('on', i < lit); });
  }

  /* a focus ring only when someone is actually moving with the keyboard */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      document.documentElement.classList.add('kbd-nav');
    }
  }, true);
  document.addEventListener('pointerdown', function () { document.documentElement.classList.remove('kbd-nav'); }, true);
  /* wide screens show the whole education record: no fold to open */
  (function () {
    var edu = document.querySelector('#route details.fold-block');
    if (edu && window.matchMedia('(min-width: 761px)').matches) edu.open = true;
  })();

  var stationEls = Array.prototype.slice.call(document.querySelectorAll('.station, .scene'));
  function paintChrome() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progressEl.style.width = (max > 0 ? (scrollNow() / max) * 100 : 0) + '%';
    document.documentElement.style.setProperty('--sy', String(Math.round(scrollNow())));
    if (!simple) {
      stationEls.forEach(function (el) {
        var inner = el.querySelector('.station-inner, .scene-sticky');
        if (!inner) return;
        var wrap = inner.querySelector('.wrap') || inner.firstElementChild;
        if (!wrap) return;
        /* the fade follows the content's own exit, not the section's bottom edge:
           a station stays fully readable until its text is genuinely leaving the
           screen, and dissolves before it can become a sliver, so the next
           station's content is already arriving as this one goes. */
        var vh = window.innerHeight;
        var lastY = wrap.__ty || 0;
        var wr = wrap.getBoundingClientRect();
        var cTop = wr.top - lastY;
        var cBottom = wr.bottom - lastY;
        var startB = vh * 0.45;
        var endB = vh * 0.12;
        var out = clamp((startB - cBottom) / Math.max(1, startB - endB), 0, 1);
        var enter = clamp((vh - cTop) / (vh * 0.6), 0, 1);
        var drift = Math.min(150, window.innerWidth * 0.11);
        var op = Math.min(1 - out, enter);
        var ty = -out * 16;
        wrap.__ty = ty;
        wrap.style.opacity = op.toFixed(3);
        wrap.style.visibility = op < 0.02 ? 'hidden' : 'visible';
        wrap.style.transform = 'translate3d(' + ((out * -drift) + (enter * drift * 0.78)).toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
      });
    }
    if (!simple) {
      var y = Math.min(scrollNow(), window.innerHeight);
      var t = clamp(y / (window.innerHeight * 0.9), 0, 1);
      openName.style.transform = 'translateY(' + (-t * 60).toFixed(1) + 'px)';
      openName.style.opacity = (1 - t * 0.75).toFixed(2);
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      paintChrome();
      paintWalker();
      /* the problem station's three beats run at every width, phones included */
      paintAssemble();
      paintSwap();
      if (!simple) {
        paintFigures();
        paintFlow();
      }
      paintLoop();
      ticking = false;
    });
  }

  var scatterNote = document.querySelector('#problem .scene-note');
  var assembleHint = document.querySelector('#problem .scene-hint');
  /* the scene plays on its own from scroll, so the line telling the visitor to tap a
     fragment would be asking them to do something they no longer have to do */
  if (assembleHint && assembleHint.parentNode) assembleHint.parentNode.removeChild(assembleHint);
  frags.forEach(function (f, fragIndex) {
    f.setAttribute('role', 'button');
    f.setAttribute('tabindex', '0');
    if (!f.hasAttribute('aria-pressed')) f.setAttribute('aria-pressed', 'false');
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); f.click(); }
    });
  });
  frags.forEach(function (f, fragIndex) {
    f.addEventListener('click', function () {
      speakItem('frag-' + (fragIndex + 1));
      var placed = f.classList.toggle('placed');
      f.setAttribute('aria-pressed', placed ? 'true' : 'false');
      if (placed) { focusRevealed(f); refit(); }
      if (scatterNote && frags.every(function (x) { return x.classList.contains('placed'); })) focusRevealed(scatterNote);
    });
  });

  if (simple) {
    /* no scene painting here any more: the assemble station paints itself at every
       width, so a phone sees the mess, the arrival and the order like a desktop does */
    if (reduce) paintAssemble();
    loopStepEls.forEach(function (s) { s.classList.add('on'); });
    paintWalker();
  }

  var tickLastY = -1;
  function onAnyScroll() {
    lastScrollAt = Date.now();
    walkerEl.classList.add('walking');
    kickWalker();
    onScroll();
  }
  document.addEventListener('scroll', onAnyScroll, { passive: true, capture: true });
  /* and a frame ticker as the belt to that braces: whichever element the browser
     decides to scroll, the position is read every frame and the journey paints when it
     moves. This is what makes the scenes play for a visitor who has done nothing but
     arrive and scroll, in any browser. */
  /* ---------------- the scenes speak their own beats ----------------
     The caption changes in step with the picture, from the same clock, so the words and
     the animation move together and neither runs ahead of the other. */
  var SCENE_LINES = {
    assemble: [
      [0.00, 'Start with the mess he walked into: tasks, owners and progress, all kept apart.'],
      [0.82, 'Then it became one structure a large team could actually run on.']
    ],
    swap: [
      [0.1375, 'PDFs handled by hand became automated PDF generation and processing.'],
      [0.2625, 'Folder structures built one by one became automated folder creation in Drive.'],
      [0.3875, 'Attendance and overtime in separate files became one HR workflow.'],
      [0.5125, 'Payslips produced manually became automated payslip generation and archiving.'],
      [0.6375, 'Data entry across many sheets became one distributed, monitored task flow.'],
      [0.7625, 'Reporting spread across files became automated reporting and dashboards.'],
      [0.85, 'Six repeated steps, gone from the week.']
    ]
  };
  var sceneLineIdx = { assemble: -1, swap: -1 };

  function sceneStationId(key) { return key === 'assemble' ? 'problem' : 'automation'; }

  function sceneCaption(key, p) {
    var table = SCENE_LINES[key];
    if (!table) return;
    var idx = 0;
    for (var i = 0; i < table.length; i++) { if (p >= table[i][0]) idx = i; }
    if (sceneLineIdx[key] === idx) return;
    sceneLineIdx[key] = idx;
    var id = sceneStationId(key);
    if (currentSection !== id) return;
    var text = table[idx][1];
    if (bubble) {
      bubble.textContent = fmt('bubble', '{i} of {total} · ', { i: stationOrder.indexOf(id) + 1, total: stationOrder.length }) + text;
      bubble.classList.add('show');
    }
    paintCaption(text);
    requestAnimationFrame(paintWalker);
  }

  function resetSceneCaption(key) {
    sceneLineIdx[key] = -1;
    scenePoseIdx[key] = -1;
    if (key === 'assemble') sceneBulb(-1);
    if (currentSection === sceneStationId(key)) stationPose(sceneStationId(key), false);
    var id = sceneStationId(key);
    if (currentSection !== id) return;
    var text = sectionLines[id][0];
    if (bubble) {
      bubble.textContent = fmt('bubble', '{i} of {total} · ', { i: stationOrder.indexOf(id) + 1, total: stationOrder.length }) + text;
      bubble.classList.add('show');
    }
    paintCaption(text);
    requestAnimationFrame(paintWalker);
  }

  (function tick() {
    var y = scrollNow();
    if (y !== tickLastY) { tickLastY = y; onAnyScroll(); }
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var playing = false;
    if (sceneClock.assemble.playing) {
      var ca = sceneClock.assemble;
      ca.p = clamp((now - ca.t0) / ca.dur, 0, 1);
      if (ca.p >= 1) { ca.playing = false; ca.done = true; }
      paintAssemble(); sceneCaption('assemble', ca.p); scenePose('assemble', ca.p); sceneBulb(ca.p); playing = true;
    }
    if (sceneClock.swap.playing) {
      var cs = sceneClock.swap;
      cs.p = clamp((now - cs.t0) / cs.dur, 0, 1);
      if (cs.p >= 1) { cs.playing = false; cs.done = true; }
      paintSwap(); sceneCaption('swap', cs.p); scenePose('swap', cs.p); playing = true;
    }
    if (currentSection === 'problem') sceneBulb(sceneClock.assemble.p === null ? 0 : sceneClock.assemble.p);
    requestAnimationFrame(tick);
  })();

  /* ---------------- the entry trigger ----------------
     The stage has to be substantially in view before the sequence starts, so nobody
     arrives at the end of it, and it resets once the stage has left, so coming back
     plays it again from the first beat. */
  function watchStage(el, key) {
    if (!el || !('IntersectionObserver' in window)) return;
    var c = sceneClock[key];
    var paint = key === 'assemble' ? paintAssemble : paintSwap;
    var io = new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (!e) return;
      if (e.intersectionRatio >= 0.55) {
        if (!c.playing && !c.done) {
          c.t0 = (window.performance && performance.now) ? performance.now() : Date.now();
          c.p = 0; c.playing = true;
          paint();
        }
        return;
      }
      if (e.intersectionRatio <= 0.15 && (c.playing || c.done || c.p)) {
        c.playing = false; c.done = false; c.p = 0;
        paint();
        resetSceneCaption(key);
      }
    }, { threshold: [0, 0.15, 0.55, 0.9] });
    io.observe(el);
  }
  watchStage(scatter, 'assemble');
  watchStage(swapEl, 'swap');
  var reactTimer = null;
  function react() {
    if (reduce) return;
    walkerEl.classList.add('react');
    clearTimeout(reactTimer);
    reactTimer = setTimeout(function () { walkerEl.classList.remove('react'); }, 720);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.node, .step, .tabs button, .btn, .frag, .figure, .path li')) react();
  }, true);

  /* a jump to a station must land the reader on that station's first line, not
     leave the keyboard on a button that has just scrolled off the screen */
  function focusStation(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var head = target.querySelector('h1, h2');
    if (!head) return;
    if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
    try { head.focus({ preventScroll: true }); } catch (e) {}
  }
  var heroCv = document.getElementById('heroCv');
  if (heroCv) heroCv.addEventListener('click', function () { openDrawer(); });
  var startBtn = document.getElementById('startRoute');
  if (startBtn) {
    startBtn.addEventListener('click', function () {
      var target = document.getElementById('problem');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { focusStation('problem'); }, reduce ? 0 : 420);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function () {
      var id = (a.getAttribute('href') || '').slice(1);
      if (id) setTimeout(function () { focusStation(id); }, reduce ? 0 : 420);
    });
  });

  window.addEventListener('resize', function () {
    onScroll();
    paintStationNav(stationOrder.indexOf(currentSection));
    pathFolds.forEach(function (f) { f(); });
  });
  walkX = walkTarget();
  paintChrome();
  paintWalker();
  kickWalker();
  setTimeout(function () { bubble.classList.add('show'); }, 900);
  paintAssemble();
  paintSwap();
  paintLoop();

  var devY = /[?&]y=(\d+)/.exec(location.search);
  if (devY) { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, parseInt(devY[1], 10)); paintChrome(); paintAssemble(); paintSwap(); paintLoop(); setTimeout(function(){ document.title = 'Y=' + window.scrollY + ' H=' + document.documentElement.scrollHeight + ' VH=' + window.innerHeight; }, 300); }

  /* ---------------- station fit ----------------
     A station has to fit the frame above the guide's band. When its composition is
     taller than the space it has, the whole inner scales down a notch instead of
     bleeding under the guide. Measured, not hand-nudged, so it holds at any height. */
  var stationInners = Array.prototype.slice.call(document.querySelectorAll('.station-inner'));

  /* how far the deepest piece of real content reaches, measured from the top of
     the content box. Cards nest, and a nested card can overflow its own wrapper,
     so this walks everything that is actually laid out rather than trusting one
     element's height. */
  function contentSpan(el, padTop, padBottom) {
    var box = el.getBoundingClientRect();
    var top = box.top + padTop;
    /* on a wide screen the band's own fade sits above the guide: content that reaches
       into it is dimmed and reads as cut, so the fit has to stop above the fade, not
       at the padding edge. */
    var fade = window.innerWidth > 820 ? 24 : 0;
    var limit = box.top + el.offsetHeight - padBottom - fade;
    var deepest = top;
    var nodes = el.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.tagName === 'AUDIO' || (n.classList && n.classList.contains('sound'))) continue;
      var r = n.getBoundingClientRect();
      if (!r.height || !r.width) continue;
      if (getComputedStyle(n).position === 'fixed') continue;
      if (r.bottom > deepest) deepest = r.bottom;
    }
    return { top: top, limit: limit, h: deepest - top };
  }

  function fitStations() {
    var narrow = window.innerWidth <= 820;

    stationInners.forEach(function (el) {
      el.style.removeProperty('--fit');
      el.style.removeProperty('--fit-top');
      el.classList.remove('scaled');
      if (narrow) return;
      var cs = getComputedStyle(el);
      var padTop = parseFloat(cs.paddingTop || 0);
      var padBottom = parseFloat(cs.paddingBottom || 0);
      if (!(el.offsetHeight - padTop - padBottom > 0)) return;
      var m = contentSpan(el, padTop, padBottom);
      if (m.h > (m.limit - m.top) + 2) {
        el.style.setProperty('--fit-top', padTop + 'px');
        /* a scaled station lays out from its top edge, so nothing is pushed above
           the frame; measure once more after that change and scale to fit */
        el.classList.add('scaled');
        var m2 = contentSpan(el, padTop, padBottom);
        var s = (m2.limit - m2.top) / (m2.h || 1);
        el.style.setProperty('--fit', Math.max(0.62, s).toFixed(3));
      }
    });
  }

  fitStations();
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitStations); }
  var fitTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitStations, 140);
  });
  window.addEventListener('orientationchange', function () { setTimeout(fitStations, 200); });

  /* ---------------- tap a figure to see where it comes from ---------------- */
  var figureEls = Array.prototype.slice.call(document.querySelectorAll('.figure'));
  var figureSrc = document.getElementById('figureSrc');
  var figureSrcTitle = document.getElementById('figureSrcTitle');
  var figureSrcBody = document.getElementById('figureSrcBody');
  var figureNotes = [
    ['01 · 50–60%', 'Less repetitive operational work in the workflows he automated: PDF handling, Drive organization, attendance and overtime, payslips, data validation, and reporting.'],
    ['02 · 5–10 hrs', 'Time saved each week once those workflows ran on their own instead of by hand.'],
    ['03 · 40%+', 'Fewer data-entry errors after validation and error checking were built into the sheets, before anything is used.'],
    ['04 · 15+', 'Team spreadsheets consolidated into centralized reporting, as listed in his role at ElKheta.'],
    ['05 · 25', 'Data Entry spreadsheets supported by the workflows he built for task distribution and monitoring.'],
    ['06 · 300+', 'The size of the organization these operations support: ElKheta, an EdTech company in Alexandria.'],
    ['07 · 200k+', 'Videos in the production operation that these systems are in scope of.']
  ];
  figureEls.forEach(function (f, i) {
    f.setAttribute('role', 'button');
    f.setAttribute('tabindex', '0');
    f.setAttribute('aria-expanded', 'false');
    f.setAttribute('aria-controls', 'figureSrc');
    function pick() {
      figuresTouched = true;
      var wasOpen = f.classList.contains('sel');
      figureEls.forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-expanded', 'false'); });
      if (wasOpen) { figureSrc.hidden = true; return; }
      f.classList.add('sel');
      f.setAttribute('aria-expanded', 'true');
      figureSrcTitle.textContent = figureNotes[i][0];
      figureSrcBody.textContent = figureNotes[i][1];
      figureSrc.hidden = false;
      speakItem('fig-' + (i + 1));
      focusRevealed(figureSrc);
    }
    f.addEventListener('click', pick);
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); pick(); }
    });
  });

  /* ---------------- tap a manual step to see what replaced it ---------------- */
  var swapTouched = false;
  beforeItems.forEach(function (li, i) {
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    li.setAttribute('aria-pressed', 'false');
    function remove() {
      swapTouched = true;
      li.classList.add('gone');
      li.setAttribute('aria-pressed', 'true');
      var next = li.nextElementSibling;
      var out = next && next.classList.contains('swap-out') ? next : null;
      if (!out) {
        out = document.createElement('p');
        out.className = 'swap-out';
        out.textContent = T('replacedBy', 'replaced by ') + swapReplace[i];
        li.insertAdjacentElement('afterend', out);
      }
      out.classList.remove('is-hidden');
      out.classList.add('on');
      li.classList.remove('live', 'wait');
      afterItems.forEach(function (a) {
        a.classList.toggle('hit', a.textContent.trim() === swapReplace[i]);
      });
      speakItem('step-' + (i + 1));
      var gone = beforeItems.filter(function (x) { return x.classList.contains('gone'); }).length;
      swapCount.textContent = fmt('ofSteps', '{n} of {total} steps removed', { n: gone, total: beforeItems.length });
    }
    li.addEventListener('click', remove);
    li.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); remove(); }
    });
  });

  /* ---------------- CV drawer ---------------- */
  var drawer = document.getElementById('drawer');
  var openBtn = document.getElementById('openCv');
  var closeBtn = document.getElementById('closeCv');
  var lastFocus = null;

  /* the CV drawer is a reading surface, not a station: opening it, downloading from it
     and closing it are deliberately silent, and the CV station's own line is the one
     that describes it. Nothing here speaks, so nothing here can speak the wrong line. */
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (!lastFocus) return;
    var target = lastFocus;
    var tries = 0;
    function back() {
      if (!document.body.contains(target)) return;
      target.focus({ preventScroll: true });
      if (document.activeElement === target) return;
      if (++tries > 6) {
        var h = document.querySelector('#cv h2, #cv .display');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        return;
      }
      setTimeout(back, 80);
    }
    back();
  }
  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = Array.prototype.slice.call(drawer.querySelectorAll('a[href], button'));
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  drawer.addEventListener('click', function (e) {
    if (e.target === drawer) closeDrawer();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
    if (e.key === 'ArrowRight' && document.activeElement && document.activeElement.classList.contains('step')) {
      setStep(stepIndex + 1);
    }
  });

  var liCard = document.querySelector('.contact-grid a.card-link[href*="linkedin"]');
  if (liCard) {
    function warnLeave() { if (!liWarned) { liWarned = true; reactLine('li'); } }
    liCard.addEventListener('mouseenter', warnLeave);
    liCard.addEventListener('focus', warnLeave);
  }
  var cvStation = document.getElementById('cv');
  if (cvStation) {
    cvStation.addEventListener('click', function () { cvTouched = true; }, true);
  }

  /* keyboard support on the flow */
  flowNodes.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { setStage(Math.min(activeStage + 1, stages.length - 1)); }
    if (e.key === 'ArrowLeft') { setStage(Math.max(activeStage - 1, 0)); }
  });
})();

/* ---------------- phone fit, and the caption on the first screen ----------------
   Both pages, both languages. Two things only: the header has to fit a 390 screen
   (the language switch made it a fifth control), and a caption that lands below the
   fold is not a caption. Nothing else about either page changes. */
(function () {
  var fit = document.createElement('style');
  fit.textContent = [
    '@media (min-width:821px){.bubble,.bubble.show{background:#fff6ec !important;color:#2b1403 !important;opacity:1 !important;transition:none !important;}}',
    '.open-more{display:inline-block;margin:10px 0 0;font-size:12.5px;line-height:1.35;letter-spacing:0;color:#ffe9d2 !important;text-decoration:none;border-bottom:1px solid rgba(255,233,210,.5);padding-bottom:2px;}',
    '.open-more:hover,.open-more:focus-visible{color:#fffaf3 !important;border-bottom-color:#fffaf3;}',
    '.open-more .arr{display:inline-block;margin-inline-start:.45em;transition:transform .18s ease;}',
    '.open-more:hover .arr{transform:translateX(3px);}',
    '.reveal{transition-duration:.42s !important;}',
    '.flow-auto{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:20px 0 2px;}',
    '.demo-cue{margin:24px 0 0;padding-top:18px;border-top:1px solid rgba(43,20,3,.14);display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:space-between;}',
    '.demo-line{margin:0;font-size:13.5px;line-height:1.65;max-width:50ch;color:var(--ink);}',
    '.demo-open{display:inline-flex;align-items:center;gap:8px;background:var(--red);color:#fff6ec !important;text-decoration:none;font-size:13.5px;line-height:1;padding:13px 20px;border-radius:999px;min-height:44px;white-space:nowrap;}',
    '.demo-open:hover{background:#c13a23;}',
    '.demo-open:focus-visible{outline:2px solid var(--red);outline-offset:3px;}',
    '.demo-open .arr{font-size:14px;}',
    '@media (max-width:820px){.demo-cue{justify-content:flex-start;}.demo-open{flex:1 1 100%;justify-content:center;}}',
    /* the play control travels with the card: pinned at the top of a phone it sat
       over the paragraph and hid whole lines of it. In flow it never covers a word,
       and the walkthrough line appears right where the visitor just tapped. */
    '@media (max-width:820px){.flow-auto{position:relative;top:auto;z-index:auto;background:transparent;padding:0;margin:20px 0 2px;box-shadow:none;}}',
    '@media (min-width:821px){.flow-narr{display:none;}}',
    '@media (max-width:820px){.flow-narr{display:none;}.flow.narrating .flow-narr,.flow-auto.narrating .flow-narr{display:block;flex:1 1 100%;margin:10px 0 0;padding:9px 13px;background:#fff6ec;color:#2b1403;border:1px solid rgba(43,20,3,.16);border-radius:12px;font-size:13px;line-height:1.7;}}',
    '.flow-play{display:inline-flex;align-items:center;gap:9px;appearance:none;-webkit-appearance:none;background:transparent;border:1.5px solid var(--red);color:var(--ink);font:inherit;font-size:13.5px;line-height:1;padding:11px 16px;border-radius:999px;cursor:pointer;min-height:44px;}',
    '.flow-play:hover{background:rgba(215,67,42,.07);}',
    '.flow-play:focus-visible{outline:2px solid var(--red);outline-offset:3px;}',
    '.flow-play-ico{display:inline-block;width:0;height:0;border-left:9px solid var(--red);border-top:6px solid transparent;border-bottom:6px solid transparent;}',
    '.flow-play.on .flow-play-ico{width:9px;height:11px;border:0;border-left:3px solid var(--red);border-right:3px solid var(--red);}',
    '.flow-count{font-size:12px;letter-spacing:0;color:var(--ink-3);min-height:1em;}',
    '.node.done .node-dot{background:var(--red);border-color:var(--red);opacity:.4;}',
    '.node.playing .node-dot{animation:flowPulse 1.2s ease-in-out infinite;}',
    '@keyframes flowPulse{0%,100%{transform:scale(1.3);}50%{transform:scale(1.62);}}',
    '.station-nav{transition:opacity .22s ease,transform .22s ease;}',
    '.station-nav.is-out{opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-6px);transition:opacity .22s ease,transform .22s ease,visibility 0s .22s;}',
    /* the strip ends on a caption, so the section after it does not need the full
       clearance the other scenes use above their labels: 72px instead of 140/88 */
    '#automation .scene-sticky{padding-top:72px !important;}',
    /* ---- one vertical rhythm: every section opens the same way ----
       measured on the live page: the eyebrow label sat 11px above the heading in the
       act stations and 14px in the two scenes, and the heading's own bottom margin
       plus each block's ad-hoc top margin gave gaps of 0, 9, 14, 16, 18, 24, 26 and
       40px under the heading. One value each now: 14px from the label to the heading,
       24px from the heading to the block that starts the section, and 12px when that
       block is the attached meta line. */
    'main .label.cream{margin:0 0 14px !important;}',
    'main section h2.display{margin-top:0 !important;margin-bottom:0 !important;}',
    'main section h2.display + *{margin-top:24px !important;}',
    'main section h2.display + .meta{margin-top:12px !important;}',
    /* phone: a scene closed with 72px of its own padding and a station with none, so
       every other seam was 72px wider than the one before it. The next section's 140px
       top padding is the seam; nothing else adds to it. */
    '@media (max-width:820px){main .scene-sticky{padding-bottom:0 !important;}}',
    /* phone: the station index duplicates the Previous / Top / Next bar at the bottom of
       the frame, and floating over a card it covered whole lines of text. Below 820px the
       story is the only thing on the glass. */
    '@media (max-width:820px){.station-nav{display:none !important;}}',
    /* ---- the basics a browser check exercises ----
       focus: the UA default ring was a 1px auto outline, near invisible on the teal.
       One ring in the page's own red, on everything a keyboard can reach. */
    ':focus-visible{outline:2px solid var(--red) !important;outline-offset:3px !important;}',
    /* ---- contrast on the peach band ----
       measured against the rendered gradient: cream copy on that band was 1.5:1 for the
       meta line, 1.7:1 for the eyebrow and 2.2-2.5:1 for the heading, at both widths.
       The problem scene already answers this with dark text on the light band, so the
       stations that share the band take the same treatment; the numbers station sits on
       its own dark gradient and keeps cream, at full strength instead of 66%. */
    'main .label.cream{color:#fee2ca !important;}',
    'main #problem .label.cream,main #system .label.cream,main #automation .label.cream,main #person .label.cream,main #publishing .label.cream,main #route .label.cream,main #cv .label.cream{color:#0b3430 !important;}',
    '#system h2.display,#automation h2.display,#person h2.display,#publishing h2.display,#route h2.display,#cv h2.display{color:#0b3430 !important;text-shadow:0 1px 0 rgba(255,246,236,.30) !important;}',
    '#system .meta,#publishing .meta{color:rgba(11,52,48,.9) !important;}',
    /* tap targets: every control reaches 44px on a phone. Chips and flow nodes keep their
       look and take the extra height in their own box. */
    '@media (max-width:820px){',
    '.nav-toggle,.sound{min-width:44px !important;min-height:44px !important;}',
    '.hire{min-height:44px;display:inline-flex;align-items:center;}',
    '.open-more{min-height:44px;display:inline-flex;align-items:center;padding:10px 0;}',
    '.btn{min-height:44px;}',
    '.frag{min-height:44px;display:inline-flex;align-items:center;}',
    '.node{min-height:44px;}',
    '.tab{min-height:44px;}',
    '.step{min-height:44px;}',
    '.swap-col li{min-height:44px;display:flex;align-items:center;}',
    'summary{min-height:44px;display:flex;align-items:center;}',
    '.foot a{min-height:44px;display:inline-flex;align-items:center;}',
    '}',
    /* phone: the decorative world shapes run past the right edge and widened the
       document to 447px at a 390 viewport, so a phone laid the page out at 448 and
       scaled the whole thing down to fit. overflow-x:clip cuts the backdrop at the
       frame without making a scroll container, so nothing scrolls sideways. The sticky
       scenes are static below 820px, so there is no sticky behaviour to disturb. */
    'html,body{overflow-x:clip;}',
    /* desktop: the two scenes and the closing station sat 8px and 60px off the bottom
       padding every other station uses, which moved their centred content off the
       shared line. Same padding everywhere now. The automation keeps its 72px top:
       its 174px bottom pairs with it, so its content lands where the others do. */
    '@media (min-width:821px){main #problem .scene-sticky{padding-bottom:calc(var(--walker-h) + 26px) !important;}main #cv .station-inner{padding-bottom:calc(var(--walker-h) + 26px) !important;}}',
    '.frag{outline:0 !important;}',
    '.frag:not(.placed){box-shadow:0 14px 26px -18px rgba(6,42,39,.8),0 0 0 1px rgba(43,20,3,.13) !important;}',
    '@media (hover:hover){.frag:not(.placed):hover{outline:1px dashed rgba(43,20,3,.22);outline-offset:2px;}}',
    '.frag:not(.placed):focus-visible{outline:1px dashed rgba(43,20,3,.22);outline-offset:2px;}',
    '.bubble{transition-duration:.18s !important;}',
    '::selection{background:#f3b969;color:#10201d;}',
    '::-moz-selection{background:#f3b969;color:#10201d;}',
    '.hire{flex:0 0 auto;white-space:nowrap;}',
    '@media (max-width:820px){',
    '.station-guide{position:relative !important;bottom:auto !important;margin:18px 0 calc(14px + env(safe-area-inset-bottom,0px)) !important;',
    'z-index:60;display:block !important;background:#fff6ec !important;color:#2b1403 !important;',
    'border:1px solid rgba(43,20,3,.14);box-shadow:0 12px 26px -14px rgba(6,42,39,.7);',
    'font-size:12.5px !important;line-height:1.65 !important;padding:9px 14px !important;',
    'border-radius:14px !important;max-width:92% !important;}',
    '.station-guide{background:none !important;border:0 !important;box-shadow:none !important;padding:0 !important;}',
    '.station-inner{overflow:visible !important;}',
    '}',
    '@media (max-width:520px){',
    '.top{padding:0 10px;gap:6px;}',
    '.nav-toggle{padding:0 10px;}',
    '.nav-toggle-label{display:none;}',
    '.brand-mark{width:28px;height:28px;font-size:10px;}',
    '.hire{padding:10px 16px !important;font-size:13px !important;}',
    '}'
  ].join('');
  document.head.appendChild(fit);
})();
