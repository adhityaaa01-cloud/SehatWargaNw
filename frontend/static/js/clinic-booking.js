(() => {
  const calendar = JSON.parse(document.getElementById('clinic-calendar').textContent);
  const facility = document.getElementById('health_facility_id');
  const kind = document.getElementById('service_type');
  const date = document.getElementById('scheduled_date');
  const select = document.getElementById('clinic-session');
  function refresh() {
    const slots = calendar[facility.value];
    document.getElementById('clinic-booking').hidden = !slots;
    select.disabled = !slots;
    if (!slots) return;
    const weekday = (new Date(date.value + 'T12:00:00').getDay() + 6) % 7;
    const previous = select.value || select.dataset.selected;
    const available = slots.filter(s => s.kind === kind.value && s.weekday === weekday);
    select.replaceChildren(new Option(available.length ? 'Pilih sesi poli' : 'Tidak ada sesi untuk pilihan ini', ''));
    const hours = document.getElementById('clinic-hours');
    hours.replaceChildren();
    for (const slot of slots.filter(s => !kind.value || s.kind === kind.value)) {
      const li = document.createElement('li');
      li.textContent = slot.label;
      hours.append(li);
    }
    for (const slot of available) select.add(new Option(slot.label, slot.id));
    if (available.some(s => String(s.id) === previous)) select.value = previous;
  }
  for (const control of [facility, kind, date]) control.addEventListener('change', refresh);
  refresh();
})();
