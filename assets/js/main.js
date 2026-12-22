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
  var WEB3FORMS_KEY = '';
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
