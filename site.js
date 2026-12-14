/* ============================================================
   קהילת אבני חן — התנהגויות משותפות לכל הדפים
   ============================================================ */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- תפריט בהיר בגלילה ---------- */
  (function navScroll() {
    var nav = document.querySelector('.topbar');
    if (!nav) return;
    function onScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- תת-תפריט: נפתח בלחיצה/נגיעה, לא ב-hover ---------- */
  (function navMenu() {
    var trigger = document.querySelector('.nav-trigger');
    if (!trigger) return;
    var menu = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!menu) return;

    function close() {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (trigger.getAttribute('aria-expanded') === 'true') {
        close();
      } else {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { close(); trigger.focus(); }
    });
  })();

  /* ---------- הופעה בגלילה ---------- */
  (function reveal() {
    var targets = document.querySelectorAll(
      '.sec-head, .reason, .compare, .travel, .note, .map-figure, .peek, ' +
      '.price-box, .contact-row, .card, .news-item, .flat, .podcast'
    );
    targets.forEach(function (el) { el.classList.add('reveal'); });

    var els = document.querySelectorAll('.reveal');
    if (reduced || !hasIO) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- הגדלת תמונות ---------- */
  (function lightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var img = lb.querySelector('img');

    document.querySelectorAll('.zoomable').forEach(function (el) {
      el.addEventListener('click', function () {
        img.src = el.getAttribute('data-full') || el.src;
        img.alt = el.alt || '';
        lb.classList.add('open');
      });
    });

    function close() { lb.classList.remove('open'); img.removeAttribute('src'); }
    lb.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  })();

  /* ---------- פתיחה וסגירה של כתבה ---------- */
  (function expanders() {
    document.querySelectorAll('.news-toggle').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      var label = btn.querySelector('.nt-label');
      // כל כפתור יכול להגדיר תוויות משלו — היומן משתמש ב"המשך קריאה" / "הצג פחות"
      var moreText = btn.getAttribute('data-more') || 'להמשך הכתבה';
      var lessText = btn.getAttribute('data-less') || 'סגירה';

      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        if (open) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { panel.style.maxHeight = '0px'; });
          });
          btn.setAttribute('aria-expanded', 'false');
          if (label) label.textContent = moreText;
        } else {
          panel.style.maxHeight = panel.scrollHeight + 'px';
          btn.setAttribute('aria-expanded', 'true');
          if (label) label.textContent = lessText;
          // אחרי האנימציה מסירים את התקרה, כדי שתמונות שנטענות באיחור לא ייחתכו
          panel.addEventListener('transitionend', function te(e) {
            if (e.target !== panel || e.propertyName !== 'max-height') return;
            if (btn.getAttribute('aria-expanded') === 'true') panel.style.maxHeight = 'none';
            panel.removeEventListener('transitionend', te);
          });
        }
      });
    });
  })();

  /* ---------- אקורדיון (דף חריש החרדית) ---------- */
  (function accordion() {
    document.querySelectorAll('.acc-head').forEach(function (btn) {
      if (btn.classList.contains('static')) return;
      btn.addEventListener('click', function () {
        var item = btn.closest('.acc-item');
        if (!item) return;
        var open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  })();

  /* ---------- לחיצה על כתובת מייל מעתיקה אותה ----------
     אם ההעתקה נכשלת — נפתחת תוכנת המייל, כמו בקישור רגיל */
  (function copyMail() {
    var links = document.querySelectorAll('a[href^="mailto:"]');
    if (!links.length) return;

    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
    var timer;

    function done() {
      toast.textContent = 'כתובת המייל הועתקה';
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }

    function legacyCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.readOnly = true;
      area.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      return ok;
    }

    links.forEach(function (link) {
      var address = link.getAttribute('href').slice('mailto:'.length).split('?')[0];
      link.title = 'לחיצה מעתיקה את הכתובת';
      link.addEventListener('click', function (e) {
        e.preventDefault();
        function fallback() {
          if (legacyCopy(address)) done();
          else window.location.href = link.href;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(address).then(done, fallback);
        } else {
          fallback();
        }
      });
    });
  })();

  /* ---------- טופס השארת פרטים: חובה טלפון או מייל, מספיק אחד ---------- */
  (function leadForm() {
    var form = document.querySelector('.lead-form');
    if (!form) return;
    var phone = form.elements.phone;
    var email = form.elements.email;
    function check() {
      var missing = !phone.value.trim() && !email.value.trim();
      phone.setCustomValidity(missing ? 'נא למלא טלפון או מייל' : '');
    }
    phone.addEventListener('input', check);
    email.addEventListener('input', check);
    // גם בשינוי: מילוי אוטומטי וחזרה לדף לא תמיד מפעילים input
    form.addEventListener('change', check);
    window.addEventListener('pageshow', check);
    check();

    // נושא ייחודי לכל מייל: שם הפונה, תאריך ושעה עד השנייה
    form.addEventListener('submit', function () {
      function two(n) { return (n < 10 ? '0' : '') + n; }
      var d = new Date();
      var name = form.elements['first-name'].value.trim() + ' ' + form.elements['last-name'].value.trim();
      form.elements.subject.value = 'פנייה לדירה: ' + name + ' | ' +
        two(d.getDate()) + '.' + two(d.getMonth() + 1) + ' בשעה ' +
        two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
    });
  })();
})();
