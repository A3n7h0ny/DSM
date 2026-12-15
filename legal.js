// "I've read this" acknowledgement on the POPIA page (stored on this device only).
(() => {
  const KEY = 'dsm_popia_ack';
  const box = document.getElementById('ackCheckbox');
  const done = document.getElementById('ackConfirm');
  const date = document.getElementById('ackDate');
  const reset = document.getElementById('ackReset');
  if (!box || !done || !date) return;
  const fmt = iso => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
        d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
    } catch { return iso; }
  };
  const show = iso => { date.textContent = fmt(iso); done.hidden = false; box.checked = true; };
  const clear = () => { try { localStorage.removeItem(KEY); } catch {} done.hidden = true; box.checked = false; };
  try { const s = localStorage.getItem(KEY); if (s) show(s); } catch {}
  box.addEventListener('change', () => {
    if (box.checked) { const now = new Date().toISOString(); try { localStorage.setItem(KEY, now); } catch {} show(now); }
    else clear();
  });
  if (reset) reset.addEventListener('click', clear);
})();
