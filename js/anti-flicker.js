(function () {
  const STORAGE_KEY = 'florenca_perfil_ui';
  const MAX_LOCK_TIME_MS = 3000;
  let isRevealed = false;

  const root = document.documentElement;
  const isPublic = root.hasAttribute('data-public-page');
  let cachedProfile = null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) cachedProfile = JSON.parse(raw);
  } catch (e) {}

  const css = document.createElement('style');
  css.id = 'anti-flicker-style';
  css.textContent = `
    html.af-locked body { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
    html.af-ready body { opacity: 1 !important; visibility: visible !important; transition: opacity .15s ease-out; }
  `;
  document.head.appendChild(css);

  if (!isPublic && !(cachedProfile && cachedProfile.uid)) {
    root.classList.add('af-locked');
  } else {
    isRevealed = true;
    root.classList.add('af-ready');
  }

  function reveal(perfil) {
    if (perfil && perfil.uid) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ uid: perfil.uid })); } catch (e) {}
    }
    if (isRevealed) return;
    isRevealed = true;
    root.classList.remove('af-locked');
    root.classList.add('af-ready');
  }

  function clearSession() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  window.AntiFlicker = { reveal, clearSession, isLocked: () => !isRevealed };
  setTimeout(() => { if (!isRevealed) reveal(); }, MAX_LOCK_TIME_MS);
})();
