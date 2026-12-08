async function run(func) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.startsWith('https://www.walmart.com/')) {
    document.getElementById('msg').textContent = 'Open your Walmart cart first.';
    return;
  }
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, func });
}

function clearCart() {
  if (window.__wccRunning) return;
  window.__wccRunning = true;
  window.__wccStop = false;
  const badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;top:12px;right:12px;z-index:999999;background:#0071dc;color:#fff;padding:8px 12px;border-radius:6px;font:14px sans-serif;';
  document.body.appendChild(badge);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const visible = el => el.offsetParent !== null && el.getClientRects().length > 0;
  const label = el => (el.getAttribute('aria-label') || el.innerText || '').trim();
  (async () => {
    let n = 0;
    for (let i = 0; i < 200 && !window.__wccStop; i++) {
      const btn = [...document.querySelectorAll('button, [role="button"], a')]
        .filter(visible).find(b => /^remove\b/i.test(label(b)));
      if (!btn) break;
      btn.click(); n++;
      badge.textContent = `Removing… ${n}`;
      await sleep(2000);
      const confirm = [...document.querySelectorAll('button')].filter(visible)
        .find(b => /^(remove|yes|confirm)$/i.test(label(b)) && b.closest('[role="dialog"]'));
      if (confirm) { confirm.click(); await sleep(1500); }
    }
    badge.textContent = window.__wccStop ? `Stopped after ${n}` : `Done: removed ${n}`;
    window.__wccRunning = false;
    setTimeout(() => badge.remove(), 5000);
  })();
}

function stopClear() { window.__wccStop = true; }

document.getElementById('start').onclick = () => run(clearCart);
document.getElementById('stop').onclick = () => run(stopClear);
