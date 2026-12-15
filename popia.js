// Progress + nav transparent-to-solid + top strip
const bar = document.getElementById('progressBar');
const nav = document.getElementById('navbar');
const heroBg = document.getElementById('heroBg');
const heroImg = heroBg ? heroBg.querySelector('img') : null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let ticking = false;

function onScroll() {
  const y = window.scrollY;

  nav.classList.toggle('scrolled', y > 60);

  if (bar) {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
  }

  // subtle parallax on hero image
  if (heroImg && !reduceMotion && y < window.innerHeight) {
    heroImg.style.transform = `scale(1) translateY(${y * 0.25}px)`;
  }

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });

onScroll();

// Hero image zoom-in on load
window.addEventListener('load', () => {
  if (heroBg) heroBg.classList.add('loaded');
});

// Hamburger
const hbg = document.getElementById('hamburger');
const mNav = document.getElementById('mobileNav');
hbg.addEventListener('click', () => {
  const open = mNav.classList.toggle('open');
  hbg.setAttribute('aria-expanded', open ? 'true' : 'false');
});
mNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mNav.classList.remove('open');
  hbg.setAttribute('aria-expanded', 'false');
}));

// Nav — Services dropdown
const dropdowns = document.querySelectorAll('.nav-dropdown');
dropdowns.forEach(dd => {
  const btn = dd.querySelector('.nav-drop-btn');
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = dd.classList.contains('open');
    dropdowns.forEach(o => { o.classList.remove('open'); o.querySelector('.nav-drop-btn').setAttribute('aria-expanded', 'false'); });
    if (!isOpen) { dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});
document.addEventListener('click', () => {
  dropdowns.forEach(o => { o.classList.remove('open'); o.querySelector('.nav-drop-btn').setAttribute('aria-expanded', 'false'); });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    dropdowns.forEach(o => { o.classList.remove('open'); o.querySelector('.nav-drop-btn').setAttribute('aria-expanded', 'false'); });
  }
});

// Scroll reveal — all variants
const allReveal = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
if (reduceMotion) {
  allReveal.forEach(el => el.classList.add('visible'));
} else {
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  allReveal.forEach(el => revObs.observe(el));
}

// Counter animation
function animateCounter(el, target, suffix) {
  let start;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / 1800, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const cObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const t = parseInt(e.target.dataset.target);
      const s = e.target.dataset.suffix || '';
      if (t) {
        if (reduceMotion) e.target.textContent = t + s;
        else animateCounter(e.target, t, s);
      }
      cObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-target]').forEach(el => cObs.observe(el));

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#') { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
    const t = document.querySelector(href);
    if (t) {
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });
});

// Contact form
const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');
if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    btn.textContent = 'Sending…'; btn.disabled = true;
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (res.ok) { form.style.display = 'none'; success.style.display = 'block'; }
      else throw new Error();
    } catch {
      btn.textContent = 'Book Repair →'; btn.disabled = false;
    }
  });
}
// ══════════════════════════════════════════════════
// POPIA — read-acknowledgement checkbox + confirmation
// Persists locally on this device only (localStorage).
// This does NOT get sent to DSM or stored server-side —
// it's just a "yes, I've read this" memory for the visitor.
// ══════════════════════════════════════════════════
(() => {
  const STORAGE_KEY = 'dsm_popia_ack';
  const checkbox = document.getElementById('ackCheckbox');
  const confirmBox = document.getElementById('ackConfirm');
  const confirmDate = document.getElementById('ackDate');
  const resetBtn = document.getElementById('ackReset');
  if (!checkbox || !confirmBox || !confirmDate) return;

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) +
        ', ' + d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso;
    }
  }

  function showConfirmed(iso) {
    confirmDate.textContent = formatDate(iso);
    confirmBox.hidden = false;
    checkbox.checked = true;
  }

  function clearAck() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    confirmBox.hidden = true;
    checkbox.checked = false;
  }

  // restore previous acknowledgement, if any
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) showConfirmed(saved);
  } catch {
    // localStorage unavailable (private browsing etc.) — widget still works this visit
  }

  checkbox.addEventListener('change', () => {
    if (checkbox.checked) {
      const now = new Date().toISOString();
      try { localStorage.setItem(STORAGE_KEY, now); } catch {}
      showConfirmed(now);
    } else {
      clearAck();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', clearAck);
  }
})();
