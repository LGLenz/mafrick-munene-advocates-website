(function () {
  'use strict';

  // ---------- Mobile nav ----------
  var toggle = document.getElementById('navToggle');
  var links  = document.getElementById('navLinks');
  var header = document.getElementById('siteHeader');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    links.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
  });

  links.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a) setMenu(false);
  });

  // Close menu on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('is-open')) setMenu(false);
  });

  // Close menu when resizing back to desktop
  var mq = window.matchMedia('(min-width: 961px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change')
                       : mq.addListener.bind(mq))(function (e) {
    if (e.matches) setMenu(false);
  });

  // ---------- Sticky header shadow on scroll ----------
  function onScroll() {
    if (window.scrollY > 8) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Active link highlight ----------
  var navAnchors = links.querySelectorAll('a[href^="#"]');
  var sections = Array.prototype.map.call(navAnchors, function (a) {
    var id = a.getAttribute('href').slice(1);
    return id ? document.getElementById(id) : null;
  });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navAnchors.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  // ---------- Reveal on scroll ----------
  var reveals = document.querySelectorAll('.reveal');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety net: reveal anything still hidden after 2.5s (covers print, automation, no-scroll viewports)
    setTimeout(function () {
      reveals.forEach(function (el) {
        if (!el.classList.contains('is-visible')) el.classList.add('is-visible');
      });
    }, 2500);
  }

  // ---------- Footer year ----------
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---------- Contact form ----------
  // No data is sent to or stored on this website. The enquiry is composed
  // in the visitor's own email or WhatsApp app, so nothing is lost silently.
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var FIRM_EMAIL = 'mafrickadvocates@gmail.com';
  var FIRM_WA = '254720178970';
  var MAX = { name: 120, email: 160, phone: 40, message: 3000 };

  function clean(v, max) {
    return String(v || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
  }

  // Pre-select the "Training Centre" area from training CTAs
  document.querySelectorAll('a[data-area]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('f-area');
      if (sel) sel.value = a.getAttribute('data-area');
    });
  });

  if (form) {
    var channel = 'whatsapp';
    form.querySelectorAll('button[data-channel]').forEach(function (btn) {
      btn.addEventListener('click', function () { channel = btn.getAttribute('data-channel'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.classList.remove('is-success', 'is-error');

      var name = clean(form.elements['name'].value, MAX.name);
      var email = clean(form.elements['email'].value, MAX.email);
      var phone = clean(form.elements['phone'].value, MAX.phone);
      var area = clean(form.elements['area'].value, 60);
      var msg = String(form.elements['message'].value || '').trim().slice(0, MAX.message);
      var consent = form.elements['consent'].checked;

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !area || !msg) {
        status.textContent = 'Please complete the required fields.';
        status.classList.add('is-error');
        return;
      }
      if (!emailOk) {
        status.textContent = 'Please enter a valid email address.';
        status.classList.add('is-error');
        return;
      }
      if (!consent) {
        status.textContent = 'Please confirm that we may use your details to answer your enquiry.';
        status.classList.add('is-error');
        return;
      }

      var body = 'Name: ' + name + '\nEmail: ' + email +
        (phone ? '\nPhone: ' + phone : '') +
        '\nArea: ' + area + '\n\n' + msg;
      var subject = 'Website enquiry: ' + area;

      var url = channel === 'email'
        ? 'mailto:' + FIRM_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
        : 'https://wa.me/' + FIRM_WA + '?text=' + encodeURIComponent(subject + '\n' + body);

      if (channel === 'email') {
        window.location.href = url;
      } else {
        var w = window.open(url, '_blank', 'noopener,noreferrer');
        if (!w) window.location.href = url;
      }
      status.textContent = channel === 'email'
        ? 'Your email app should now open with your message. Please press send there.'
        : 'WhatsApp should now open with your message. Please press send there.';
      status.classList.add('is-success');
    });
  }
})();
