/* The four system screens open over the page instead of in a new tab.
   The links keep working on their own: this only takes over the plain click. */
(function () {
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shots .shot'));
  var dlg = document.getElementById('lightbox');
  if (!shots.length || !dlg || typeof dlg.showModal !== 'function') return;

  var A = document.getElementById('lbA');
  var B = document.getElementById('lbB');
  var capEl = document.getElementById('lbCap');
  var countEl = document.getElementById('lbCount');
  var stage = document.getElementById('lbStage');
  var closeBtn = document.getElementById('lbClose');
  var prevBtn = document.getElementById('lbPrev');
  var nextBtn = document.getElementById('lbNext');

  var items = shots.map(function (a) {
    var img = a.querySelector('img');
    var cap = a.querySelector('.shot-cap');
    return {
      src: a.getAttribute('href'),
      alt: img ? (img.getAttribute('alt') || '') : '',
      cap: cap ? cap.textContent.replace(/\s+/g, ' ').trim() : ''
    };
  });

  var index = 0;
  var front = A;
  var back = B;
  var opener = null;
  var token = 0;
  var preloaded = false;
  var closeTimer = null;
  var startY = 0;

  function preload() {
    if (preloaded) return;
    preloaded = true;
    items.forEach(function (it) {
      var i = new Image();
      i.src = it.src;
    });
  }

  function show(i) {
    index = (i + items.length) % items.length;
    var it = items[index];
    var mine = ++token;

    capEl.textContent = it.cap;
    countEl.textContent = (index + 1) + ' / ' + items.length;

    var next = back;
    var reveal = function () {
      if (mine !== token) return;
      next.src = it.src;
      next.alt = it.alt;
      if (next.naturalWidth && next.naturalHeight) {
        stage.style.setProperty('--lb-ar', next.naturalWidth + ' / ' + next.naturalHeight);
      }
      /* a synchronous reflow, not a frame: the fade must not depend on rAF */
      void next.offsetWidth;
      next.classList.add('on');
      front.classList.remove('on');
      var t = front;
      front = next;
      back = t;
    };

    if (next.getAttribute('src') === it.src) {
      reveal();
      return;
    }
    /* decode before the crossfade so the new screen is never a blank frame */
    var probe = new Image();
    probe.onload = reveal;
    probe.onerror = reveal;
    probe.src = it.src;
  }

  function open(i, fromEl) {
    opener = fromEl || null;
    startY = window.pageYOffset;
    var sb = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--lb-sb', sb + 'px');
    document.documentElement.classList.add('lb-open');
    preload();
    clearTimeout(closeTimer);
    dlg.showModal();
    /* a synchronous reflow so the open transition always runs */
    void dlg.offsetWidth;
    dlg.classList.add('is-open');
    show(i);
  }

  function close() {
    dlg.classList.remove('is-open');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (dlg.open) dlg.close();
      document.documentElement.classList.remove('lb-open');
      document.documentElement.style.removeProperty('--lb-sb');
      if (window.pageYOffset !== startY) window.scrollTo(0, startY);
      if (opener && opener.focus) {
        try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); }
      }
      opener = null;
    }, 240);
  }

  shots.forEach(function (a, i) {
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(i, a);
    });
  });

  dlg.addEventListener('cancel', function (e) {
    e.preventDefault();
    close();
  });

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target === stage) close();
  });

  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
  });

  closeBtn.addEventListener('click', close);
  nextBtn.addEventListener('click', function () { show(index + 1); });
  prevBtn.addEventListener('click', function () { show(index - 1); });

  /* one finger, either direction. The move is taken the moment the gesture passes
     the threshold, so a swipe never depends on the finger lifting cleanly. */
  var swipeFrom = null;
  stage.addEventListener('pointerdown', function (e) {
    swipeFrom = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointermove', function (e) {
    if (!swipeFrom) return;
    var dx = e.clientX - swipeFrom.x;
    var dy = e.clientY - swipeFrom.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swipeFrom = null;
      show(index + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener('pointerup', function () { swipeFrom = null; });
  stage.addEventListener('pointercancel', function () { swipeFrom = null; });
})();
