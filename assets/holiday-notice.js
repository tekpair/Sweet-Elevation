(() => {
  // One-time closure. Midnight in Latham, NY (EST).
  const end = Date.parse('2026-12-26T00:00:00-05:00');
  const header = document.querySelector('header');
  if (!header || Date.now() >= end) return;

  const notice = document.createElement('aside');
  notice.className = 'holiday-notice';
  notice.setAttribute('aria-label', 'Holiday hours');
  notice.innerHTML = `
    <style>
      .holiday-notice {
        display: flex;
        align-items: center;
        overflow: hidden;
        color: #faf3ea;
        background: #1f2950;
        font: 600 12px/1.5 Inter, sans-serif;
        text-transform: uppercase;
        letter-spacing: .1em;
      }
      .holiday-notice .ribbon {
        display: flex;
        width: max-content;
        flex: none;
        animation: ribbon-scroll 38s linear infinite;
      }
      .holiday-notice .ribbon span { white-space: nowrap; }
      .holiday-notice .ribbon span::before { content: '✦'; margin: 0 30px; color: #f4c4ad; }
      @keyframes ribbon-scroll { to { transform: translateX(-50%); } }
      .holiday-notice button {
        background: #1f2950;
        color: #f4c4ad;
        cursor: pointer;
        border: 0;
        width: 44px;
        height: 42px;
        margin-left: auto;
        position: absolute;
        right: 0;
        font-size: 14px;
      }
      .holiday-notice button:focus-visible { outline: 2px solid white; outline-offset: -4px; }
      .holiday-notice { min-height: 42px; position: relative; }
      @media (prefers-reduced-motion: reduce) {
        .holiday-notice { justify-content: center; text-align: center; padding: 8px; }
        .holiday-notice .ribbon { animation: none; width: auto; flex: 1; justify-content: center; }
        .holiday-notice .ribbon span { white-space: normal; }
        .holiday-notice .ribbon span::before, .holiday-notice [aria-hidden], .holiday-notice button { display: none; }
      }
    </style>
    <div class="ribbon"><span>We are closed on Christmas Day</span></div>
    <button type="button" aria-label="Pause announcement">Ⅱ</button>`;

  const ribbon = notice.querySelector('.ribbon');
  for (let i = 1; i < 16; i++) {
    const copy = ribbon.firstChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    ribbon.append(copy);
  }
  const toggle = notice.querySelector('button');
  toggle.addEventListener('click', () => {
    const paused = ribbon.style.animationPlayState === 'paused';
    ribbon.style.animationPlayState = paused ? 'running' : 'paused';
    toggle.textContent = paused ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', paused ? 'Pause announcement' : 'Play announcement');
  });
  header.prepend(notice);

  let timer;
  function checkExpiry() {
    clearTimeout(timer);
    const remaining = end - Date.now();
    if (remaining <= 0) {
      notice.remove();
      window.removeEventListener('pageshow', checkExpiry);
      document.removeEventListener('visibilitychange', checkExpiry);
      return;
    }
    timer = setTimeout(checkExpiry, Math.min(remaining, 60000));
  }
  window.addEventListener('pageshow', checkExpiry);
  document.addEventListener('visibilitychange', checkExpiry);
  checkExpiry();
})();
