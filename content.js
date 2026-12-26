(() => {
  const ITEM_ID = 'asc-open-in-app-store-tab';
  const LABEL = 'Open in App Store';
  const LIVE_RE = /Ready for (Distribution|Sale)/i;

  // App Store Connect is a single-page app, so we re-check whenever the DOM changes.
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

  function findTab(text) {
    const candidates = document.querySelectorAll('a, button, [role="tab"]');
    for (const el of candidates) {
      if (el.closest('#' + ITEM_ID)) continue;
      if (norm(el.textContent).toLowerCase() === text) return el;
    }
    return null;
  }

  function appIdFrom(...els) {
    const m = location.pathname.match(/\/apps\/(\d+)/);
    if (m) return m[1];
    for (const el of els) {
      const href = el && el.getAttribute && el.getAttribute('href');
      const h = href && href.match(/\/apps\/(\d+)/);
      if (h) return h[1];
    }
    return null;
  }

  // Walk up from `el` to the direct child of the container that also holds `other`.
  function tabItemOf(el, other) {
    let n = el;
    while (n.parentElement && !n.parentElement.contains(other)) n = n.parentElement;
    return n;
  }

  function isLive() {
    return LIVE_RE.test(document.body ? document.body.innerText : '');
  }

  function removeItem() {
    const old = document.getElementById(ITEM_ID);
    if (old) old.remove();
  }

  function sync() {
    const testflight = findTab('testflight');
    const analytics = findTab('analytics');
    const distribution = findTab('distribution');
    const anchorTab = testflight || analytics;
    const other = distribution || analytics;
    const appId = appIdFrom(testflight, analytics, distribution);

    if (!anchorTab || !other || !appId || !isLive()) {
      removeItem();
      return;
    }

    const url = `https://apps.apple.com/app/id${appId}`;
    const existing = document.getElementById(ITEM_ID);
    if (existing) {
      const a = existing.matches('a') ? existing : existing.querySelector('a');
      if (!a || a.getAttribute('href') === url) return;
      existing.remove();
    }

    const original = tabItemOf(anchorTab, other);
    const item = original.cloneNode(true);

    // Strip router bindings and "selected" styling copied from the original tab.
    for (const el of [item, ...item.querySelectorAll('*')]) {
      for (const attr of [...el.attributes]) {
        if (/^data-ember/i.test(attr.name) || attr.name === 'id' ||
            /^aria-(current|selected)$/.test(attr.name)) {
          el.removeAttribute(attr.name);
        }
      }
      for (const cls of [...el.classList]) {
        if (/active|selected|current/i.test(cls)) el.classList.remove(cls);
      }
    }
    item.id = ITEM_ID;

    // Replace the label text.
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    let replaced = false;
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (norm(t.nodeValue)) {
        t.nodeValue = replaced ? '' : LABEL;
        replaced = true;
      }
    }

    const link = item.matches('a') ? item : item.querySelector('a');
    if (link) {
      link.setAttribute('href', url);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }

    // Keep the SPA router from handling the click; let the browser open the new tab.
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!link) window.open(url, '_blank', 'noopener,noreferrer');
    }, true);

    original.after(item);
  }

  let timer = null;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 250);
  };

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  window.addEventListener('popstate', schedule);
  schedule();
})();
