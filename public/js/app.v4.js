/* DEauth — small, dependency-free interface behaviours */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Public header navigation ---------------------------------------- */
  var siteHeader = document.querySelector('.site-header');
  var navToggle = document.querySelector('[data-nav-toggle]');
  function setSiteNav(open) {
    if (open) {
      document.documentElement.style.setProperty('--nav-top', siteHeader.offsetHeight + 'px');
    }
    siteHeader.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }
  if (siteHeader && navToggle) {
    navToggle.addEventListener('click', function () {
      setSiteNav(!siteHeader.classList.contains('is-open'));
    });
    siteHeader.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', function () { setSiteNav(false); });
    });
    document.addEventListener('click', function (event) {
      if (siteHeader.classList.contains('is-open') && !siteHeader.contains(event.target)) {
        setSiteNav(false);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteHeader.classList.contains('is-open')) {
        setSiteNav(false);
        navToggle.focus();
      }
    });
  }

  /* ---- App rail (mobile) ------------------------------------------------ */
  var railToggle = document.querySelector('[data-rail-toggle]');
  var railClose = document.querySelector('[data-rail-close]');
  var backdrop = document.querySelector('.rail-backdrop');

  function closeRail() {
    document.body.classList.remove('nav-open');
    if (railToggle) railToggle.setAttribute('aria-expanded', 'false');
  }
  if (railToggle) {
    railToggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      railToggle.setAttribute('aria-expanded', String(open));
    });
  }
  if (railClose) railClose.addEventListener('click', closeRail);
  if (backdrop) backdrop.addEventListener('click', closeRail);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeRail();
  });

  /* ---- Copy to clipboard ------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    var original = button.getAttribute('aria-label') || 'Copy';
    button.addEventListener('click', function () {
      var target = button.getAttribute('data-copy-target');
      var value = target
        ? (document.querySelector(target) || {}).textContent
        : button.getAttribute('data-copy');
      if (!value) return;
      copyText(value.trim()).then(function () {
        button.classList.add('is-copied');
        button.setAttribute('aria-label', 'Copied');
        var label = button.querySelector('[data-copy-label]');
        if (label) {
          var previous = label.textContent;
          label.textContent = 'Copied';
          setTimeout(function () { label.textContent = previous; }, 1600);
        }
        setTimeout(function () {
          button.classList.remove('is-copied');
          button.setAttribute('aria-label', original);
        }, 1600);
      }).catch(function () {});
    });
  });

  /* ---- Reveal / mask secrets ------------------------------------------- */
  document.querySelectorAll('[data-reveal]').forEach(function (button) {
    button.addEventListener('click', function () {
      var target = document.querySelector(button.getAttribute('data-reveal'));
      if (!target) return;
      var masked = target.getAttribute('data-masked');
      var full = target.getAttribute('data-full') || target.textContent.trim();
      var hidden = target.getAttribute('data-hidden') !== 'false';
      target.textContent = hidden ? full : masked;
      target.setAttribute('data-hidden', hidden ? 'false' : 'true');
      button.classList.toggle('is-open', hidden);
      button.setAttribute('aria-label', hidden ? 'Hide secret' : 'Show secret');
    });
  });

  /* ---- API console ------------------------------------------------------ */
  var consoleForm = document.querySelector('[data-api-console]');
  if (consoleForm) {
    var output = document.querySelector('[data-console-output]');
    var keySource = consoleForm.getAttribute('data-key');
    consoleForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var route = consoleForm.querySelector('[name="route"]').value;
      output.classList.remove('is-idle');
      output.textContent = 'Requesting ' + route + ' ...';
      fetch(route, { headers: { 'X-API-Key': keySource, Accept: 'application/json' } })
        .then(function (response) {
          return response.json().then(function (body) {
            return { status: response.status, body: body };
          });
        })
        .then(function (result) {
          output.textContent =
            'HTTP ' + result.status + '\n' +
            JSON.stringify(result.body, null, 2);
        })
        .catch(function () {
          output.textContent = 'Request failed. The API may be unavailable.';
        });
    });
  }

  /* ---- Confirmations ---------------------------------------------------- */
  document.querySelectorAll('[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (!window.confirm(form.getAttribute('data-confirm'))) {
        event.preventDefault();
      }
    });
  });

  /* ---- Reveal on scroll ------------------------------------------------- */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length) {
    revealItems.forEach(function (el) { el.classList.add('reveal'); });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealItems.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ---- Landing detection stage ----------------------------------------- */
  var scanButton = document.querySelector('[data-scan]');
  var scanTarget = document.querySelector('[data-scan-target]');
  if (scanButton && scanTarget) {
    scanButton.addEventListener('click', function () {
      var hidden = scanTarget.classList.toggle('is-hidden');
      document.querySelectorAll('.nx-cross').forEach(function (cross) {
        cross.classList.toggle('is-hidden', hidden);
      });
      scanButton.setAttribute('aria-pressed', String(!hidden));
      scanButton.textContent = hidden ? 'Show boxes' : 'Hide boxes';
    });
  }


  /* ---- Boot screen ------------------------------------------------------ */
  var boot = document.querySelector('[data-boot]');
  if (boot) {
    if (siteHeader) {
      var setHeaderSolid = function () {
        siteHeader.classList.toggle('is-solid', window.scrollY > 36);
      };
      setHeaderSolid();
      window.addEventListener('scroll', setHeaderSolid, { passive: true });
    }

    var startButton = boot.querySelector('[data-boot-start]');
    if (startButton) {
      startButton.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        document.body.classList.add('is-launching');
        window.setTimeout(function () {
          window.location.href = startButton.getAttribute('href');
        }, reduceMotion ? 0 : 480);
      });
    }

    if (!reduceMotion) {
      var badge = boot.querySelector('[data-cursor-badge]');
      var pointerFrame = 0;
      var pointerEvent = null;
      var moveBoot = function () {
        pointerFrame = 0;
        if (!pointerEvent) return;
        var rect = boot.getBoundingClientRect();
        var x = (pointerEvent.clientX - rect.left) / rect.width - 0.5;
        var y = (pointerEvent.clientY - rect.top) / rect.height - 0.5;
        boot.style.setProperty('--px', (x * 16).toFixed(1) + 'px');
        boot.style.setProperty('--py', (y * 12).toFixed(1) + 'px');
        if (badge) badge.style.translate = (x * 22).toFixed(1) + 'px ' + (y * 14).toFixed(1) + 'px';
      };
      boot.addEventListener('pointermove', function (event) {
        pointerEvent = event;
        if (!pointerFrame) pointerFrame = window.requestAnimationFrame(moveBoot);
      });
      boot.addEventListener('pointerleave', function () {
        pointerEvent = null;
        pointerFrame = 0;
        boot.style.setProperty('--px', '0px');
        boot.style.setProperty('--py', '0px');
        if (badge) badge.style.translate = '';
      });
    }
  }

  /* ---- Stamp the current year ------------------------------------------ */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
