// Body Design Dénia · script común a todas las páginas:
// aviso de cookies con consentimiento, analítica (solo tras aceptar), botón flotante de WhatsApp.
(() => {
  /* ===== CONFIGURACIÓN =====
     Pon aquí el ID de medición de Google Analytics 4 (empieza por "G-").
     Mientras esté vacío no se carga ninguna analítica, no se usan cookies y no aparece el aviso. */
  const GA_ID = '';

  const lang = (document.documentElement.lang || 'es').startsWith('en') ? 'en' : 'es';
  const T = {
    es: {
      title: 'Cookies de análisis',
      text: 'Usamos cookies de Google Analytics para saber cuántas personas visitan la web y qué secciones funcionan mejor. Solo se activan si las aceptas.',
      accept: 'Aceptar', reject: 'Rechazar', more: 'Más información', moreHref: 'cookies.html',
    },
    en: {
      title: 'Analytics cookies',
      text: 'We use Google Analytics cookies to see how many people visit the site and which sections work best. They only switch on if you accept them.',
      accept: 'Accept', reject: 'Reject', more: 'More information (in Spanish)', moreHref: '../cookies.html',
    },
  }[lang];

  const KEY = 'bd-consent-v1';
  const getChoice = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const setChoice = (v) => { try { localStorage.setItem(KEY, v); } catch { /* sin almacenamiento: se volverá a preguntar */ } };

  /* ----- Analítica: solo se carga tras aceptar ----- */
  function loadAnalytics() {
    if (!GA_ID || window.__bdGa) return;
    window.__bdGa = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }
  function clearAnalyticsCookies() {
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^_ga/.test(n)).forEach((n) => {
      const host = location.hostname;
      [host, '.' + host, host.split('.').slice(-2).join('.')].forEach((d) => {
        document.cookie = `${n}=; Max-Age=0; path=/; domain=${d}`;
      });
      document.cookie = `${n}=; Max-Age=0; path=/`;
    });
  }
  const track = (name, params) => { if (window.gtag && window.__bdGa) window.gtag('event', name, params || {}); };

  /* ----- Aviso de cookies: aceptar y rechazar con el mismo peso ----- */
  let banner = null;
  function showBanner() {
    if (banner) { banner.hidden = false; banner.querySelector('button').focus(); return; }
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'consent-t');
    banner.innerHTML = `<p class="consent__t" id="consent-t">${T.title}</p>
      <p class="consent__p">${T.text} <a href="${T.moreHref}">${T.more}</a></p>
      <div class="consent__btns"><button type="button" class="consent__btn" data-v="no">${T.reject}</button><button type="button" class="consent__btn" data-v="yes">${T.accept}</button></div>`;
    banner.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      setChoice(b.dataset.v);
      banner.hidden = true;
      document.body.classList.remove('has-consent');
      if (b.dataset.v === 'yes') loadAnalytics();
      else { clearAnalyticsCookies(); if (window.__bdGa) location.reload(); }
    });
    document.body.appendChild(banner);
    document.body.classList.add('has-consent');
    // en el móvil el aviso ocupa todo el ancho: el botón de WhatsApp sube por encima
    const setH = () => document.body.style.setProperty('--consent-h', (matchMedia('(max-width: 720px)').matches && !banner.hidden ? banner.offsetHeight + 12 : 0) + 'px');
    setH(); addEventListener('resize', setH, { passive: true });
  }

  if (GA_ID) {
    document.querySelectorAll('[data-consent-open]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => { document.body.classList.add('has-consent'); showBanner(); });
    });
    const c = getChoice();
    if (c === 'yes') loadAnalytics();
    else if (c !== 'no') showBanner();
  }

  /* ----- Medición de contactos (solo si la analítica está aceptada) -----
     Conversiones para marcar como «eventos clave» en Google Analytics:
     reserva_prueba_gracias (llega a la página de gracias), reserva_prueba_whatsapp, contacto_whatsapp, contacto_telefono */
  if (document.querySelector('.thanks')) track('reserva_prueba_gracias');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.includes('wa.me/')) track('contacto_whatsapp', { ubicacion: a.dataset.track || 'enlace' });
    else if (a.href.startsWith('tel:')) track('contacto_telefono', { ubicacion: a.dataset.track || 'enlace' });
    else if (a.href.startsWith('mailto:')) track('contacto_email');
  });
  document.addEventListener('submit', (e) => {
    if (e.target.matches('form[data-wa]') && !e.defaultPrevented) track('reserva_prueba_whatsapp');
  });

  /* ----- Botón flotante de WhatsApp: se aparta cuando el formulario de reserva está a la vista ----- */
  const fab = document.querySelector('.wa-float');
  const trial = document.getElementById('prueba');
  if (fab) {
    setTimeout(() => fab.classList.add('is-in'), 900);
    // En la portada ya está el botón principal: el flotante aparece al bajar, para no tener dos llamadas a la vez
    const hero = document.querySelector('.hero');
    if (hero) {
      let top = null;
      const onTop = () => {
        const t = scrollY < hero.offsetHeight - innerHeight * 0.5;
        if (t !== top) { top = t; fab.classList.toggle('is-top', t); }
      };
      onTop(); addEventListener('scroll', onTop, { passive: true }); addEventListener('resize', onTop, { passive: true });
    }
    if (trial && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => fab.classList.toggle('is-away', en.isIntersecting), { threshold: 0.25 }).observe(trial);
    }
  }
})();
