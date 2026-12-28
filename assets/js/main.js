/* אורית מוקה בליטנטל · site behaviour */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Contact form delivery: Web3Forms (https://web3forms.com).
     Each submission is emailed to the address that owns the access key
     and kept for 30 days in that account's dashboard.
     The access key is a public identifier by design, not a secret:
     it only allows sending a message to its owner.
     Until a key is set here, the form hands the visitor over to WhatsApp
     with the details they typed, so no inquiry is lost.
     ------------------------------------------------------------------ */
  var WEB3FORMS_KEY = '6f3c4bcf-ef5c-464a-bba1-a174cb2de33f';
  var WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  var SEND_TIMEOUT_MS = 20000;
  var WHATSAPP_NUMBER = '972545255932';

  var doc = document;

  /* ---------- Menu (narrow screens) ---------- */
  var siteNav = doc.getElementById('site-nav');
  var menuBtn = doc.querySelector('.menu-btn');
  var siteHead = doc.querySelector('.site-head');

  function setNav(open) {
    doc.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'סגירה' : 'תפריט';
  }
  menuBtn.addEventListener('click', function () {
    setNav(!doc.body.classList.contains('nav-open'));
  });
  siteNav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && doc.body.classList.contains('nav-open')) {
      setNav(false);
      menuBtn.focus();
    }
  });

  /* ---------- Navigation: mark the part being read ---------- */
  var tocLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav a:not(.btn)'));
  function markChapter(id) {
    tocLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  // A section's data-spy names the menu item it belongs to (the programmes count as "what I offer").
  var chapters = Array.prototype.slice.call(doc.querySelectorAll('[data-spy]'));
  var currentChapter = null;
  function findChapter() {
    var line = window.innerHeight * 0.4;
    var id = '';
    chapters.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) id = c.getAttribute('data-spy') || c.id;
    });
    if (id !== currentChapter) {
      currentChapter = id;
      markChapter(id);
    }
    siteHead.classList.toggle('is-scrolled', window.pageYOffset > 8);
  }

  /* ---------- Quiet entrances: each block fades up once, the first time it is seen ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          seen.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { seen.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- The professional path: a light travels the line from the first station to today ----------
     The line is drawn through the real positions of the stations, so it winds sideways on wide
     screens and runs downwards on narrow ones. It plays when it comes into view, and again after
     the visitor has scrolled away and come back. With reduced motion everything is simply shown. */
  var journey = doc.getElementById('journey');
  if (journey) (function () {
    var track = journey.querySelector('.j-track');
    var draw = journey.querySelector('.j-draw');
    var light = journey.querySelector('.traveler');
    var stations = Array.prototype.slice.call(journey.querySelectorAll('.path li'));
    var years = stations.map(function (li) {
      var el = li.querySelector('.yr');
      return { el: el, from: +el.getAttribute('data-from'), to: +el.textContent };
    });
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var marks = [], total = 0, run = 0, finished = false;
    var RIDE = 1050, REST = 420;

    function build() {
      var pts = stations.map(function (li) {
        var n = li.querySelector('.node');
        return { x: n.offsetLeft + n.offsetWidth / 2, y: n.offsetTop + n.offsetHeight / 2 };
      });
      var down = Math.abs(pts[1].x - pts[0].x) < 10;
      var d = 'M' + pts[0].x + ' ' + pts[0].y;
      marks = [0];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        if (down) {
          var side = (i % 2 ? -1 : 1) * 30, dy = (b.y - a.y) / 3;
          d += ' C' + (a.x + side) + ' ' + (a.y + dy) + ' ' + (b.x + side) + ' ' + (b.y - dy) + ' ' + b.x + ' ' + b.y;
        } else {
          var dx = (b.x - a.x) / 2;
          d += ' C' + (a.x + dx * .7) + ' ' + (a.y + 34) + ' ' + (b.x - dx * .9) + ' ' + (b.y - 46) + ' ' + b.x + ' ' + b.y;
        }
        draw.setAttribute('d', d);
        marks.push(draw.getTotalLength());
      }
      total = marks[marks.length - 1];
      draw.style.strokeDasharray = total + ' ' + (total + 10);
      // The dotted track goes on past today.
      var end = pts[pts.length - 1];
      track.setAttribute('d', d + (down ? ' l0 92' : ' q' + (-end.x * .5) + ' 40 ' + (-end.x - 10) + ' -14'));
    }
    function place(len) {
      draw.style.strokeDashoffset = total - len;
      var p = draw.getPointAtLength(len);
      light.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    }
    function count(y, id) {
      var t0 = performance.now(), ms = 850;
      (function step(now) {
        if (id !== run) return;
        var k = Math.min(1, Math.max(0, (now - t0) / ms));
        y.el.textContent = Math.round(y.from + (y.to - y.from) * (1 - Math.pow(1 - k, 2)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    function sparks(li) {
      if (!light.animate) return;
      var n = li.querySelector('.node'), x = n.offsetLeft + n.offsetWidth / 2, y = n.offsetTop + n.offsetHeight / 2;
      var tones = ['#e4694a', '#f7b500', getComputedStyle(li).getPropertyValue('--s')];
      for (var i = 0; i < 14; i++) {
        var s = doc.createElement('span');
        var ang = Math.PI * 2 * i / 14 + Math.random() * .3, far = 62 + Math.random() * 46;
        s.className = 'spark';
        s.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + tones[i % 3];
        journey.appendChild(s);
        s.animate([
          { transform: 'translate(0,0) scale(1.2)', opacity: 1 },
          { transform: 'translate(' + Math.cos(ang) * far + 'px,' + Math.sin(ang) * far + 'px) scale(0)', opacity: 1 }
        ], { duration: 750 + Math.random() * 350, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
      }
    }
    function wake(i, id) {
      stations[i].classList.add('is-on');
      count(years[i], id);
      sparks(stations[i]);
    }
    function reset() {
      run += 1; finished = false;
      journey.classList.remove('is-done');
      stations.forEach(function (li) { li.classList.remove('is-on'); });
      years.forEach(function (y) { y.el.textContent = y.to; });
      light.style.opacity = 0;
      place(0);
    }
    function play() {
      reset();
      var id = run, seg = 0, t0 = performance.now() + REST;
      light.style.opacity = 1;
      wake(0, id);
      requestAnimationFrame(function frame(now) {
        if (id !== run) return;
        var k = Math.min(1, Math.max(0, (now - t0) / RIDE));
        var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        place(marks[seg] + (marks[seg + 1] - marks[seg]) * e);
        if (k === 1) {
          seg += 1;
          wake(seg, id);
          t0 = now + REST;
          if (seg === stations.length - 1) {
            finished = true;
            journey.classList.add('is-done');
            light.style.opacity = 0;
            return;
          }
        }
        requestAnimationFrame(frame);
      });
    }

    build();
    window.addEventListener('resize', function () { build(); if (finished || calm) place(total); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { build(); if (finished || calm) place(total); else if (!run) place(0); });
    if (calm || !('IntersectionObserver' in window)) { place(total); return; }

    journey.classList.add('is-ready');
    place(0);
    var playing = false;
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (!e.isIntersecting) { if (playing) { playing = false; reset(); } }
      else if (!playing && (e.intersectionRatio >= .4 || e.intersectionRect.height > window.innerHeight * .5)) { playing = true; play(); }
    }, { threshold: [0, .1, .2, .3, .4, .5, .6] }).observe(journey);
  })();

  /* ---------- Photo gallery: moves on by itself, pauses when touched, hovered, focused or out of sight ---------- */
  var gallery = doc.getElementById('gallery');
  if (gallery) (function () {
    var strip = gallery.querySelector('.slides');
    var slides = Array.prototype.slice.call(strip.children);
    var count = gallery.querySelector('.g-count');
    var play = gallery.querySelector('[data-g="play"]');
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playing = !calm, held = false, visible = false, at = 0;

    // Right to left: the start of the strip is its right edge, so progress is measured from there.
    function offset(el) {
      var pad = parseFloat(getComputedStyle(strip).paddingRight) || 0;
      return strip.getBoundingClientRect().right - pad - el.getBoundingClientRect().right;
    }
    function atEnd() { return Math.abs(strip.scrollLeft) + strip.clientWidth >= strip.scrollWidth - 4; }
    function read() {
      var best = Infinity;
      slides.forEach(function (el, i) {
        var d = Math.abs(offset(el));
        if (d < best) { best = d; at = i; }
      });
      if (atEnd()) at = slides.length - 1;
      count.textContent = (at + 1) + ' / ' + slides.length;
    }
    function go(step) {
      read();
      var next = at + step;
      if (next < 0) next = slides.length - 1;
      if (next >= slides.length || (step > 0 && atEnd())) next = 0;
      // Going back from the very end: skip the photographs that are already fully in view.
      if (step < 0 && atEnd() && at === slides.length - 1) {
        while (next > 0 && offset(slides[next]) > -4) next -= 1;
      }
      strip.scrollBy({ left: -offset(slides[next]), behavior: calm ? 'auto' : 'smooth' });
    }
    function label() { play.textContent = playing ? 'עצירה' : 'הפעלה'; }

    gallery.querySelector('[data-g="prev"]').addEventListener('click', function () { go(-1); });
    gallery.querySelector('[data-g="next"]').addEventListener('click', function () { go(1); });
    play.addEventListener('click', function () { playing = !playing; label(); });
    ['pointerenter', 'touchstart', 'focusin'].forEach(function (n) { strip.addEventListener(n, function () { held = true; }, { passive: true }); });
    ['pointerleave', 'focusout'].forEach(function (n) { strip.addEventListener(n, function () { held = false; }); });
    strip.addEventListener('touchend', function () { setTimeout(function () { held = false; }, 4000); }, { passive: true });
    strip.addEventListener('scroll', read, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.4 }).observe(strip);
    }
    setInterval(function () { if (playing && visible && !held && !doc.hidden) go(1); }, 4500);
    label();
    read();
  })();

  /* ---------- Programme buttons pre-select the subject in the form ---------- */
  var interest = doc.getElementById('f-interest');
  doc.querySelectorAll('[data-interest]').forEach(function (link) {
    link.addEventListener('click', function () {
      interest.value = link.getAttribute('data-interest');
      if (interest.selectedIndex < 0) interest.selectedIndex = 0;
      showForm();
    });
  });

  /* ---------- Privacy dialog ---------- */
  var privacy = doc.getElementById('privacy');
  doc.querySelectorAll('[data-open-privacy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (privacy.showModal) privacy.showModal();
      else privacy.setAttribute('open', '');
    });
  });
  privacy.addEventListener('click', function (e) {
    if (e.target === privacy) privacy.close();
  });

  /* ---------- Footer year ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- WhatsApp quick contact ----------
     Stays in its corner on every part of the page. It steps aside only
     when it would sit on top of the contact form (narrow screens, where
     the form fills the width), or while the visitor is typing on a touch
     screen. */
  var quick = doc.getElementById('wa');
  var formCard = doc.querySelector('.form-card');
  var typing = false;
  var ticking = false;

  function placeQuickContact() {
    var away = typing;
    if (!away) {
      var f = formCard.getBoundingClientRect();
      var left = quick.offsetLeft, top = quick.offsetTop;
      var right = left + quick.offsetWidth, bottom = top + quick.offsetHeight;
      var gap = 10;
      away = !(f.right < left - gap || f.left > right + gap || f.bottom < top - gap || f.top > bottom + gap);
    }
    quick.classList.toggle('is-away', away);
  }
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; placeQuickContact(); findChapter(); });
  }
  // A second pass once scrolling settles, so the menu and the button always end in the right state.
  var settle;
  function scheduleSettled() {
    schedule();
    clearTimeout(settle);
    settle = setTimeout(function () { placeQuickContact(); findChapter(); }, 160);
  }
  window.addEventListener('scroll', scheduleSettled, { passive: true });
  window.addEventListener('resize', schedule);
  var touch = window.matchMedia ? window.matchMedia('(hover: none)') : { matches: false };
  formCard.addEventListener('focusin', function (e) {
    if (touch.matches && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { typing = true; placeQuickContact(); }
  });
  formCard.addEventListener('focusout', function () { typing = false; schedule(); });
  placeQuickContact();
  findChapter();

  /* ---------- Contact form ---------- */
  var form = doc.getElementById('contact-form');
  var success = doc.getElementById('form-success');
  var statusEl = doc.getElementById('form-status');
  var submitBtn = doc.getElementById('submit-btn');
  var loadedAt = Date.now();

  var fields = {
    name: doc.getElementById('f-name'),
    phone: doc.getElementById('f-phone'),
    message: doc.getElementById('f-message'),
    consent: doc.getElementById('f-consent'),
    website: doc.getElementById('f-website')
  };

  function showForm() {
    if (!success.hidden) {
      success.hidden = true;
      form.hidden = false;
    }
  }

  function setError(key, show) {
    var el = fields[key];
    var msg = doc.getElementById('err-' + key);
    el.classList.toggle('is-invalid', show);
    el.setAttribute('aria-invalid', show ? 'true' : 'false');
    if (msg) {
      msg.hidden = !show;
      if (show) el.setAttribute('aria-describedby', msg.id);
      else el.removeAttribute('aria-describedby');
    }
    return !show;
  }

  function validate() {
    var name = fields.name.value.trim();
    var phoneDigits = fields.phone.value.replace(/\D/g, '');
    var ok = [
      setError('name', name.length < 2),
      setError('phone', phoneDigits.length < 9 || phoneDigits.length > 15),
      setError('consent', !fields.consent.checked)
    ];
    return ok.every(Boolean);
  }

  ['name', 'phone'].forEach(function (key) {
    fields[key].addEventListener('input', function () {
      if (fields[key].classList.contains('is-invalid')) setError(key, false);
    });
  });
  fields.consent.addEventListener('change', function () { setError('consent', false); });

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.focus();
    success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    form.reset();
    statusEl.textContent = '';
    statusEl.className = 'form-status';
  }

  function showFailure(data, intro) {
    var lines = [
      'היי אורית, פנייה מהאתר:',
      'שם: ' + data.name,
      'טלפון: ' + data.phone,
      'מתעניין/ת ב: ' + data.interest
    ];
    if (data.message) lines.push('הודעה: ' + data.message);
    var wa = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));

    statusEl.className = 'form-status is-error';
    statusEl.textContent = '';
    statusEl.appendChild(doc.createTextNode(intro || 'הפנייה לא נשלחה. אפשר לנסות שוב בעוד רגע, או '));
    var a = doc.createElement('a');
    a.href = wa;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'לשלוח את אותם פרטים בוואטסאפ';
    statusEl.appendChild(a);
    statusEl.appendChild(doc.createTextNode('.'));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      var firstBad = form.querySelector('.is-invalid');
      if (firstBad) firstBad.focus();
      return;
    }

    var data = {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      interest: interest.value ? interest.options[interest.selectedIndex].text : 'לא נבחר נושא',
      message: fields.message.value.trim()
    };

    // Spam traps: a filled honeypot or an instant submit is quietly dropped.
    if (fields.website.value || Date.now() - loadedAt < 2500) {
      showSuccess();
      return;
    }

    if (!WEB3FORMS_KEY) {
      showFailure(data, 'הטופס עדיין לא מחובר לתיבת הדואר של אורית. כדי שהפנייה תגיע אליה כבר עכשיו, אפשר ');
      return;
    }

    var payload = {
      access_key: WEB3FORMS_KEY,
      subject: 'פנייה חדשה מהאתר: ' + data.interest + ', ' + data.name,
      from_name: 'האתר של אורית מוקה בליטנטל',
      'שם מלא': data.name,
      'טלפון': data.phone,
      'תחום עניין': data.interest,
      'הודעה': data.message || '(לא נכתבה הודעה)'
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'שולח…';
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, SEND_TIMEOUT_MS);

    fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (res.ok && String(json.success) === 'true') showSuccess();
          else showFailure(data);
        });
      })
      .catch(function () { showFailure(data); })
      .then(function () {
        clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.textContent = 'שליחה';
      });
  });

  doc.getElementById('form-again').addEventListener('click', function () {
    showForm();
    fields.name.focus();
  });
})();
