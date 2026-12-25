(() => {
  const main = document.querySelector('main');
  const gate = document.getElementById('unlock');
  const password = document.getElementById('password');
  const error = document.getElementById('unlock-error');
  const unlock = gate.querySelector('button');

  // catalog.bin contains salt (16 bytes), IV (12 bytes) and authenticated ciphertext.
  // Only authenticated HTML is rendered. Neither the key nor the password is persisted.
  async function openPreview(bytes, phrase) {
    const material = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(phrase), 'PBKDF2', false, ['deriveKey']
    );
    const key = await crypto.subtle.deriveKey({
      name: 'PBKDF2', salt: bytes.slice(0, 16), iterations: 600000, hash: 'SHA-256'
    }, material, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
    const plaintext = await crypto.subtle.decrypt(
      {name: 'AES-GCM', iv: bytes.slice(16, 28)}, key, bytes.slice(28)
    );
    return new TextDecoder().decode(plaintext);
  }

  gate.addEventListener('submit', async event => {
    event.preventDefault();
    if (unlock.disabled) return;
    unlock.disabled = true;
    unlock.textContent = 'Unlocking…';
    error.textContent = '';
    try {
      const response = await fetch('./catalog.bin', {cache: 'no-store'});
      if (!response.ok || !window.crypto?.subtle) throw new Error();
      const bytes = await response.arrayBuffer();
      main.innerHTML = await openPreview(bytes, password.value);
    } catch (err) {
      error.textContent = err.name === 'OperationError'
        ? 'That password did not unlock the page. Please try again.'
        : 'The preview could not load. Check your connection and try again.';
      password.focus();
      return;
    } finally {
      password.value = '';
      unlock.disabled = false;
      unlock.textContent = 'Open catalog';
    }

    window.addEventListener('pagehide', () => main.replaceChildren(), {once: true});
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
    main.querySelector('h1').focus({preventScroll: true});
    window.scrollTo(0, 0);
    initCatalog();
  });

  function initCatalog() {
    document.title = 'Custom Orders | Sweet Elevation Bakery';
    const find = selector => main.querySelector(selector);
    const check = find('#check');
    const note = find('#check-note');
    check.addEventListener('click', () => {
      note.hidden = !note.hidden;
      check.setAttribute('aria-expanded', String(!note.hidden));
    });

    const viewport = find('#favorites');
    const track = find('.track');
    const previous = find('#previous');
    const next = find('#next');
    const motion = find('#motion');
    const announcement = find('#announcement');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = track.children.length;
    let paused = reduced.matches;
    let visible = false;
    let hovering = false;
    let moving = false;
    let timer;
    let touch;

    function updateCards() {
      const columns = Number(getComputedStyle(track).getPropertyValue('--columns'));
      Array.from(track.children).forEach((card, index) => {
        card.inert = index >= columns;
      });
    }

    function schedule() {
      clearTimeout(timer);
      if (paused || !visible || document.hidden || hovering || moving || touch || viewport.matches(':focus-within')) return;
      timer = setTimeout(() => rotate(1, false), 6500);
    }

    function setPaused(value) {
      paused = value;
      motion.classList.toggle('paused', paused);
      motion.querySelector('span').textContent = paused ? 'Play' : 'Pause';
      motion.setAttribute('aria-label', paused ? 'Play popular treats slideshow' : 'Pause popular treats slideshow');
      schedule();
    }

    async function rotate(direction, manual = true) {
      if (moving || count < 2) return;
      moving = true;
      clearTimeout(timer);
      const forward = direction > 0;
      const distance = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
      const original = forward ? track.firstElementChild : track.lastElementChild;
      // The temporary copy fills the outer edge, even when all five cards fit.
      const ghost = original.cloneNode(true);
      ghost.inert = true;
      ghost.setAttribute('aria-hidden','true');
      if (forward) track.append(ghost);
      else track.prepend(ghost);
      const shift = 'translateX(-' + distance + 'px)';
      if (!reduced.matches) {
        const frames = forward ? ['none',shift] : [shift,'none'];
        const animation = track.animate({transform:frames}, {duration:520, easing:'cubic-bezier(.23,.75,.25,1)'});
        await animation.finished.catch(() => {});
      }
      ghost.remove();
      if (forward) track.append(original);
      else track.prepend(original);
      updateCards();
      if (manual) announcement.textContent = 'Showing ' + track.firstElementChild.querySelector('h3').textContent + ' first.';
      moving = false;
      schedule();
    }

    previous.addEventListener('click', () => rotate(-1));
    next.addEventListener('click', () => rotate(1));
    motion.addEventListener('click', () => setPaused(!paused));
    reduced.addEventListener('change', () => setPaused(reduced.matches));
    viewport.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') { hovering = true; schedule(); }
    });
    viewport.addEventListener('pointerleave', () => { hovering = false; schedule(); });
    viewport.addEventListener('focusin', () => setPaused(true));
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }).observe(viewport);
    new ResizeObserver(() => { if (!moving) updateCards(); }).observe(viewport);

    // Keep vertical scrolling and pinch zoom available on phones.
    viewport.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
      schedule();
    }, {passive:true});
    viewport.addEventListener('touchcancel', () => { touch = null; schedule(); });
    viewport.addEventListener('touchend', event => {
      if (!touch) return;
      const dx = event.changedTouches[0].clientX - touch.clientX;
      const dy = event.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (event.cancelable) event.preventDefault();
        rotate(dx < 0 ? 1 : -1);
      } else schedule();
    }, {passive:false});

    updateCards();
    setPaused(paused);
  }
})();
