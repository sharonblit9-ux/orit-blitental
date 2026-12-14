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

  /* ---------- Contents menu (narrow screens) ---------- */
  var railBody = doc.getElementById('rail-body');
  var menuBtn = doc.querySelector('.menu-btn');

  function setNav(open) {
    doc.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'סגירה' : 'תוכן';
  }
  menuBtn.addEventListener('click', function () {
    setNav(!doc.body.classList.contains('nav-open'));
  });
  railBody.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && doc.body.classList.contains('nav-open')) {
      setNav(false);
      menuBtn.focus();
    }
  });

  /* ---------- Contents: mark the chapter being read ---------- */
  var tocLinks = Array.prototype.slice.call(doc.querySelectorAll('.toc a'));
  function markChapter(id) {
    tocLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  var chapters = Array.prototype.slice.call(doc.querySelectorAll('[data-spy]'));
  var currentChapter = null;
  function findChapter() {
    var line = window.innerHeight * 0.4;
    var id = '';
    chapters.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) id = c.id;
    });
    if (id !== currentChapter) {
      currentChapter = id;
      markChapter(id);
    }
  }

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
     screen. On wide screens the contact chapter leaves the corner free. */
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
  window.addEventListener('scroll', schedule, { passive: true });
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
    email: doc.getElementById('f-email'),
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

  function preferred() {
    var checked = form.querySelector('input[name="prefer"]:checked');
    return checked ? checked.value : '';
  }

  function validate() {
    var name = fields.name.value.trim();
    var phoneDigits = fields.phone.value.replace(/\D/g, '');
    var email = fields.email.value.trim();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    var emailRequired = preferred() === 'אימייל';
    var errEmail = doc.getElementById('err-email');
    errEmail.textContent = (emailRequired && !email)
      ? 'כדי שאחזור אליכם באימייל, נא למלא כתובת.'
      : 'כתובת האימייל אינה תקינה.';

    var ok = [
      setError('name', name.length < 2),
      setError('phone', phoneDigits.length < 9 || phoneDigits.length > 15),
      setError('email', email ? !emailOk : emailRequired),
      setError('consent', !fields.consent.checked)
    ];
    return ok.every(Boolean);
  }

  ['name', 'phone', 'email'].forEach(function (key) {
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
      email: fields.email.value.trim(),
      interest: interest.options[interest.selectedIndex].text,
      prefer: preferred(),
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
      'דרך מועדפת לחזרה': data.prefer,
      'הודעה': data.message || '(לא נכתבה הודעה)'
    };
    // Web3Forms uses the "email" field as the reply-to address.
    if (data.email) payload.email = data.email;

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
        submitBtn.textContent = 'שליחת הפנייה';
      });
  });

  doc.getElementById('form-again').addEventListener('click', function () {
    showForm();
    fields.name.focus();
  });
})();
