/* אורית מוקה בליטנטל · site behaviour */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Contact form delivery.
     Submissions are posted to a managed form service that forwards them
     by email to Orit. Two services are supported:
       1. Web3Forms: used when WEB3FORMS_KEY holds an access key.
       2. FormSubmit: used otherwise (recipient is in the URL below).
     The access key is a public identifier by design, not a secret.
     ------------------------------------------------------------------ */
  var WEB3FORMS_KEY = '';
  var FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/oritblit@gmail.com';
  var SEND_TIMEOUT_MS = 20000;
  var WHATSAPP_NUMBER = '972545255932';

  var doc = document;
  doc.documentElement.classList.add('js');

  /* ---------- Header: scrolled state + mobile menu ---------- */
  var header = doc.querySelector('.site-header');
  var nav = doc.getElementById('site-nav');
  var toggle = doc.querySelector('.nav-toggle');

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeNav();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.btn)'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var target = doc.querySelector(a.getAttribute('href'));
      if (target) spy.observe(target);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Program buttons pre-select the area of interest ---------- */
  var interest = doc.getElementById('f-interest');
  doc.querySelectorAll('[data-interest]').forEach(function (link) {
    link.addEventListener('click', function () {
      var wanted = link.getAttribute('data-interest');
      Array.prototype.forEach.call(interest.options, function (opt) {
        if (opt.value === wanted) interest.value = wanted;
      });
      showForm();
    });
  });

  /* ---------- Testimonials: arrows appear only when there is overflow ---------- */
  var quotes = doc.getElementById('quotes');
  var quotesNav = doc.querySelector('.quotes-nav');
  if (quotes && quotesNav) {
    var updateQuotesNav = function () {
      quotesNav.hidden = quotes.scrollWidth <= quotes.clientWidth + 8;
    };
    updateQuotesNav();
    window.addEventListener('resize', updateQuotesNav);
    window.addEventListener('load', updateQuotesNav);
    quotesNav.addEventListener('click', function (e) {
      var btn = e.target.closest('.quotes-btn');
      if (!btn) return;
      var card = quotes.querySelector('.quote');
      var step = card ? card.getBoundingClientRect().width + 24 : 320;
      // RTL: "next" moves towards the left (negative scroll)
      var dir = btn.getAttribute('data-dir') === 'next' ? -1 : 1;
      quotes.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  }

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

  function showFailure(data) {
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
    statusEl.appendChild(doc.createTextNode('לא הצלחנו לשלוח את הפנייה כרגע. אפשר לנסות שוב בעוד רגע, או '));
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
      interest: interest.value,
      prefer: preferred(),
      message: fields.message.value.trim()
    };

    // Spam traps: a filled honeypot or an instant submit is quietly dropped.
    if (fields.website.value || Date.now() - loadedAt < 2500) {
      showSuccess();
      return;
    }

    var subject = 'פנייה חדשה מהאתר: ' + data.interest + ' · ' + data.name;
    var fieldsOut = {
      'שם מלא': data.name,
      'טלפון': data.phone,
      'תחום עניין': data.interest,
      'דרך מועדפת לחזרה': data.prefer,
      'הודעה': data.message || '(לא נכתבה הודעה)'
    };
    var url, payload = {}, key;

    if (WEB3FORMS_KEY) {
      url = 'https://api.web3forms.com/submit';
      payload.access_key = WEB3FORMS_KEY;
      payload.subject = subject;
      payload.from_name = 'האתר של אורית מוקה בליטנטל';
      if (data.email) { payload.email = data.email; payload.replyto = data.email; }
    } else {
      url = FORMSUBMIT_ENDPOINT;
      payload._subject = subject;
      payload._template = 'table';
      payload._captcha = 'false';
      if (data.email) { payload.email = data.email; payload._replyto = data.email; }
    }
    for (key in fieldsOut) payload[key] = fieldsOut[key];

    submitBtn.disabled = true;
    submitBtn.textContent = 'שולח…';
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, SEND_TIMEOUT_MS);

    fetch(url, {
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
