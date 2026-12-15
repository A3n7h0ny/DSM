// Pre-select the appliance in the booking form when a "Book this repair" / "Check availability" link is used.
document.querySelectorAll('[data-appliance]').forEach(a => {
  a.addEventListener('click', () => {
    const s = document.getElementById('s');
    if (s) s.value = a.dataset.appliance;
  });
});
