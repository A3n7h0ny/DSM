const nav = document.getElementById('navbar');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), {
  passive: true
});
const hb = document.getElementById('hamburger'),
  mn = document.getElementById('mobileNav');
hb.addEventListener('click', () => {
  const o = mn.classList.toggle('open');
  hb.setAttribute('aria-expanded', o)
});
const dd = document.querySelector('.nav-dropdown'),
  db = dd.querySelector('.drop-btn');
db.addEventListener('click', e => {
  e.stopPropagation();
  const o = dd.classList.toggle('open');
  db.setAttribute('aria-expanded', o)
});
document.addEventListener('click', () => {
  dd.classList.remove('open');
  db.setAttribute('aria-expanded', 'false')
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') dd.classList.remove('open')
});
const els = document.querySelectorAll('.reveal');
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) els.forEach(e => e.classList.add('visible'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target)
    }
  }), {
    threshold: .1
  });
  els.forEach(e => io.observe(e))
}
// duplicate marquee items so the loop is seamless (HTML lists each item once)
document.querySelectorAll('.track').forEach(t => {
  [...t.children].forEach(c => {
    const k = c.cloneNode(true);
    k.setAttribute('aria-hidden', 'true');
    t.appendChild(k)
  })
});
// Forms post natively to Netlify, which then redirects to /thank-you.
// This only stops double-clicks while the request is on its way.
(() => {
  const f = document.getElementById('contactForm');
  if (!f) return;
  const b = f.querySelector('button[type="submit"]');
  if (!b) return;
  const label = b.innerHTML;
  f.addEventListener('submit', () => {
    setTimeout(() => { b.disabled = true; b.textContent = 'Sending…'; }, 0);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) { b.disabled = false; b.innerHTML = label; } });
})();


// ---- Image fallbacks (placeholder photos when one of our own is missing) ----
document.querySelectorAll('img[data-fallback]').forEach(img => {
  const url = img.dataset.fallback;
  const swap = () => { img.removeAttribute('data-fallback'); img.src = url; };
  img.addEventListener('error', swap, { once: true });
  if (img.complete && img.naturalWidth === 0) swap();
});

// ---- Google Analytics (GA4) ----
// Paste your Measurement ID between the quotes (looks like G-XXXXXXXXXX). Leave it empty to keep analytics off.
const GA_ID = '';
if (GA_ID) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', GA_ID);

  // phone taps and WhatsApp clicks
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"], a[href*="wa.me"]');
    if (!a) return;
    gtag('event', a.href.startsWith('tel:') ? 'phone_click' : 'whatsapp_click', { link_url: a.href, page_path: location.pathname });
  });

  // a form was submitted (the thank-you page only loads after a real submission)
  if (location.pathname.replace(/\.html$/, '') === '/thank-you') gtag('event', 'generate_lead', { form_name: 'repair-request' });
}
