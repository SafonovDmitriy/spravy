(() => {
  const current = document.currentScript.dataset.build;
  let checking = false;
  let prompted = false;
  async function check() {
    if (document.hidden || checking || prompted) return;
    checking = true;
    try {
      const response = await fetch(`revision.txt?t=${Date.now()}`, {cache: 'no-store'});
      if (!response.ok) return;
      const next = (await response.text()).trim();
      if (!/^[a-f0-9]{40}$/.test(next) || next === current) return;
      const button = document.createElement('button');
      button.textContent = 'Нова версія · Оновити';
      button.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);z-index:2147483647;background:#164e52;color:white;font:16px system-ui;padding:12px 18px;border:0;border-radius:24px;white-space:nowrap';
      button.onclick = () => location.replace(new URL(`./?v=${next}`, document.baseURI));
      document.body.append(button);
      prompted = true;
    } catch {
      // Keep working locally when offline.
    } finally {
      checking = false;
    }
  }
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', check);
  setInterval(check, 300000);
})();
