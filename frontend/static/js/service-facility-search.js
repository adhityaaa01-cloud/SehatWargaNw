(() => {
  const select = document.getElementById('health_facility_id');
  const input = document.getElementById('facility-query');
  const matches = document.getElementById('facility-matches');
  const feedback = document.getElementById('facility-feedback');
  const source = document.getElementById('facility-source');
  const choices = Array.from(select.options).filter(option => option.value);
  let timer;
  let controller;
  let revision = 0;

  function clearResults() {
    revision++;
    clearTimeout(timer);
    controller?.abort();
    matches.replaceChildren();
    feedback.textContent = '';
    source.hidden = true;
  }

  function addChoice(value, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      if (!Array.from(select.options).some(option => option.value === value)) {
        select.add(new Option(label, value));
      }
      select.value = value;
      select.dispatchEvent(new Event('change'));
      input.value = label;
      clearResults();
      input.focus();
    });
    matches.append(button);
  }

  function search() {
    clearResults();
    const current = revision;
    const term = input.value.trim();
    const local = choices.filter(option => option.text.toLowerCase().includes(term.toLowerCase())).slice(0, 12);
    local.forEach(option => addChoice(option.value, option.text));
    if (term.length < 3) {
      feedback.textContent = 'Ketik minimal 3 karakter untuk mencari di luar daftar.';
      return;
    }
    feedback.textContent = 'Mencari fasilitas lain…';
    timer = setTimeout(async () => {
      controller = new AbortController();
      try {
        const url = new URL(input.dataset.url, location.href);
        url.searchParams.set('q', term);
        const response = await fetch(url, {signal: controller.signal});
        if (!response.ok) throw new Error();
        const {results} = await response.json();
        if (revision !== current) return;
        for (const item of results) {
          if (!local.some(option => option.value === item.value)) addChoice(item.value, item.label);
        }
        source.hidden = !results.length;
        feedback.textContent = matches.childElementCount ? 'Pilih fasilitas yang sesuai.' : 'Tidak ada fasilitas yang cocok. Coba nama atau kota lain.';
      } catch {
        if (revision === current) feedback.textContent = 'Pencarian tambahan belum tersedia. Coba lagi nanti.';
      }
    }, 450);
  }

  input.hidden = false;
  select.hidden = true;
  document.querySelector('label[for="health_facility_id"]').htmlFor = input.id;
  input.value = select.value ? select.selectedOptions[0].text : '';
  input.addEventListener('focus', () => { if (!select.value) search(); });
  input.addEventListener('input', () => {
    select.value = '';
    select.dispatchEvent(new Event('change'));
    search();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && matches.firstChild) {
      event.preventDefault();
      matches.firstChild.focus();
    } else if (event.key === 'Escape') clearResults();
  });
  document.addEventListener('focusin', event => {
    if (event.target !== input && !matches.contains(event.target)) clearResults();
  });
})();
