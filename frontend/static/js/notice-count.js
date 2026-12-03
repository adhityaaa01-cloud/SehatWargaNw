(() => {
  const bell = document.querySelector('[data-notice-bell]');
  const popup = document.querySelector('[data-notice-popup]');
  if (!bell || !popup) return;
  const storageKey = 'sehatwarga:notice-popup:' + bell.dataset.owner;
  const endpoint = new URL(bell.dataset.countUrl, location.href);
  endpoint.searchParams.set('popup', '1');
  let known = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(saved)) known = new Set(saved);
  } catch { /* Keep working in memory when storage is unavailable. */ }
  let loading = false;
  let current = null;
  let queue = [];

  function persist() {
    try { sessionStorage.setItem(storageKey, JSON.stringify([...known])); } catch { /* Optional storage. */ }
  }

  function showNext() {
    if (document.hidden || current || !queue.length) return;
    current = queue.shift();
    known.add(current.key);
    persist();
    popup.querySelector('small').textContent = current.category + ' · ' + current.priority;
    popup.querySelector('h2').textContent = current.title;
    popup.querySelector('p').textContent = current.body;
    popup.querySelector('form').action = current.action;
    popup.hidden = false;
  }

  popup.querySelector('.notice-popup-close').addEventListener('click', () => {
    current = null;
    popup.hidden = true;
    showNext();
  });

  async function refresh() {
    if (document.hidden || loading) return;
    loading = true;
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok || response.redirected) return;
      const { unread, notifications, popup_enabled } = await response.json();
      if (document.hidden) return;
      bell.querySelector('[data-notice-count]').textContent = unread || '';
      bell.setAttribute('aria-label', `Notifikasi, ${unread} belum dibaca`);
      if (popup_enabled === false) {
        current = null;
        queue = [];
        popup.hidden = true;
        return;
      }
      const active = new Set(notifications.map(item => item.key));
      if (current && !active.has(current.key)) {
        current = null;
        popup.hidden = true;
      }
      // On the first visit, show unread messages without replaying old billing and service events.
      known = known === null
        ? new Set(notifications.filter(item => !item.key.startsWith('message-')).map(item => item.key))
        : new Set([...known].filter(key => active.has(key)));
      queue = notifications.filter(item => !known.has(item.key));
      persist();
      showNext();
    } catch {
      // Leave the inbox link and the last successful snapshot available.
    } finally {
      loading = false;
    }
  }
  refresh();
  window.setInterval(refresh, 15000);
  document.addEventListener('visibilitychange', refresh);
})();
