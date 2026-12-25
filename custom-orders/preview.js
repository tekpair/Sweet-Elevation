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
      const response = await fetch('/custom-orders/catalog.bin', {cache: 'no-store'});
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
    initPages();
  });

  function initPages() {
    const catalog = main.querySelector('#catalog-view');
    const product = main.querySelector('#cake-view');
    const dialog = main.querySelector('#cake-dialog');
    let catalogScroll = 0;
    history.scrollRestoration = 'manual';

    function showPage() {
      const onCake = location.pathname.startsWith('/custom-orders/custom-cakes/');
      if (dialog.open) dialog.close();
      catalog.hidden = onCake;
      product.hidden = !onCake;
      const view = onCake ? product : catalog;
      document.title = (onCake ? 'Custom Cakes' : 'Get a Quote') + ' | Sweet Elevation Bakery';
      view.querySelector('h1').focus({preventScroll:true});
      window.scrollTo(0, onCake ? 0 : catalogScroll);
    }

    main.addEventListener('click', event => {
      const link = event.target.closest('a[data-route]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!catalog.hidden) catalogScroll = window.scrollY;
      history.pushState(null, '', link.href);
      showPage();
    });
    window.addEventListener('popstate', showPage);
    showPage();
    initCatalog();
    initQuote(dialog);
  }

  function initQuote(dialog) {
    const get = id => document.getElementById(id);
    const form = get('quote-form');
    const body = form.querySelector('.quote-body');
    const submit = get('submit-quote');
    const error = get('quote-error');
    const success = get('quote-success');
    const files = get('inspiration');
    const date = get('date');
    const time = get('time');
    const schedule = get('schedule');
    const hour = get('hour'), minute = get('minute'), period = get('period');
    const email = get('email'), phone = get('phone');
    const dietary = Array.from(form.querySelectorAll('[name="Dietary"]'));
    const [none, gluten, vegan] = dietary;
    let submitting = false;

    function localTime() {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit',
        hour:'2-digit', minute:'2-digit', hourCycle:'h23'
      }).formatToParts(new Date());
      const values = Object.fromEntries(parts.map(({type,value}) => [type,value]));
      return {day:[values.year,values.month,values.day].join('-'), clock:values.hour + ':' + values.minute};
    }

    // Use the same calendar and menus as Weddings & Events. Keep one time value
    // for Formspree, with every minute available in the 12-hour controls.
    for (let h = 1; h <= 12; h++) hour.add(new Option(String(h)));
    for (let m = 0; m < 60; m++) minute.add(new Option(String(m).padStart(2, '0')));
    initInquiryControls(schedule, () => new Date(localTime().day + 'T00:00:00'));
    const dateDisplay = schedule.querySelector('.date-display');
    dateDisplay.setAttribute('aria-required', 'true');

    function fulfillment() {
      const mode = form.elements.Fulfillment.value;
      schedule.hidden = !mode;
      for (const field of [date, time, hour, minute, period]) field.disabled = !mode;
      date.min = localTime().day;
      for (const field of [date, time]) {
        field.name = mode + ' ' + field.type;
        get(field.id + '-caption').textContent = field.name;
      }
    }

    function syncTime() {
      const h = Number(hour.value) % 12 + (period.value === 'PM' ? 12 : 0);
      time.value = hour.value && minute.value && period.value
        ? String(h).padStart(2, '0') + ':' + minute.value : '';
    }

    // The controls sit inside a scrolling dialog. Reveal the full open picker,
    // and let Escape close that picker before closing the whole dialog.
    schedule.addEventListener('keydown', event => {
      if (event.key === 'Escape' && event.target.closest('.open')) event.preventDefault();
    }, true);
    for (const display of schedule.querySelectorAll('.date-display, .select-display')) {
      display.addEventListener('click', () => {
        const wrap = display.parentElement;
        if (!wrap.classList.contains('open')) return;
        const popup = display.nextElementSibling;
        const selected = popup.querySelector('.active');
        if (selected) popup.scrollTop = selected.offsetTop - popup.clientHeight / 2;
        const bottom = popup.getBoundingClientRect().bottom + 14;
        const available = body.getBoundingClientRect().bottom;
        if (bottom > available) {
          body.scrollTop += Math.min(bottom - available,
            display.getBoundingClientRect().top - body.getBoundingClientRect().top - 8);
        }
      });
    }

    function clearPickerErrors() {
      for (const control of schedule.querySelectorAll('[aria-invalid]')) {
        control.removeAttribute('aria-invalid');
        control.classList.remove('invalid');
      }
      time.setCustomValidity('');
    }

    schedule.addEventListener('change', () => {
      clearPickerErrors();
      syncTime();
      error.textContent = '';
    });

    function resetPickers() {
      clearPickerErrors();
      dateDisplay.textContent = 'Select a date…';
      dateDisplay.classList.add('placeholder');
      for (const select of [hour, minute, period]) {
        const display = select.nextElementSibling;
        display.textContent = select.options[0].textContent;
        display.classList.add('placeholder');
        for (const option of select.parentElement.querySelectorAll('.active')) {
          option.classList.remove('active');
          option.setAttribute('aria-selected', 'false');
        }
      }
    }

    function checkContact(field) {
      const value = field.value.trim();
      let message = '';
      if (field === email) {
        // The browser allows bare domains and consecutive dots in the local part.
        const local = value.split('@')[0];
        if (!value || email.validity.typeMismatch || local.length > 64 ||
            /^\.|\.$|\.\./.test(local) || !/\.(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/i.test(value)) {
          message = 'Enter a complete email address, such as name@example.com.';
        }
      } else {
        // Accept common North American formats without silently dropping letters or extra digits.
        const number = /^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/;
        const digits = value.replace(/\D/g, '').slice(-10);
        if (!number.test(value) || /^(\d)\1{9}$/.test(digits) || /^.11|^.{4}11/.test(digits)) {
          message = 'Enter a 10-digit phone number with area code, such as (518) 555-0123.';
        }
      }
      field.setCustomValidity(message);
      field.classList.toggle('invalid', Boolean(message));
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      get(field.id + '-error').textContent = message;
    }

    for (const field of [email, phone]) field.addEventListener('blur', () => checkContact(field));

    function filling() {
      const single = Boolean(form.querySelector('[data-unfilled]:checked'));
      const automatic = get('no-filling').querySelector('input');
      get('fillings').hidden = single;
      get('no-filling').hidden = !single;
      get('fillings').querySelectorAll('input').forEach(input => { input.disabled = single; });
      automatic.disabled = !single;
      automatic.checked = single;
    }

    function updateFiles() {
      const photos = Array.from(files.files);
      get('photo-names').textContent = photos.map(file => file.name).join(', ') || 'No files selected';
      get('remove-photos').hidden = !photos.length;
      const invalid = photos.length > 10 || photos.reduce((n,file) => n + file.size, 0) > 25000000 ||
        photos.some(file => !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name));
      files.setCustomValidity(invalid ? 'Choose up to 10 JPG, PNG, WebP or HEIC images totaling 25 MB or less.' : '');
      if (invalid) error.textContent = files.validationMessage;
    }

    get('remove-photos').addEventListener('click', () => {
      files.value = '';
      error.textContent = '';
      updateFiles();
      files.focus();
    });

    form.addEventListener('input', event => {
      error.textContent = '';
      event.target.setCustomValidity('');
      event.target.removeAttribute('aria-invalid');
      if (event.target.classList.contains('invalid') && (event.target === phone || event.target === email)) {
        checkContact(event.target);
      }
    });
    form.addEventListener('change', event => {
      const field = event.target;
      if (field.name === 'Fulfillment') fulfillment();
      if (field.name === 'Size') filling();
      if (field === files) updateFiles();
      if (field.name === 'Dietary') {
        if (field === none && none.checked) dietary.slice(1).forEach(box => { box.checked = false; });
        if (field !== none && field.checked) none.checked = false;
        if (gluten.checked && vegan.checked) {
          field.checked = false;
          error.textContent = 'Please choose either gluten-friendly or vegan-friendly for this cake.';
        }
        none.setCustomValidity('');
      }
    });

    function validate() {
      const now = localTime();
      date.min = now.day;
      time.setCustomValidity(date.value === now.day && time.value && time.value <= now.clock
        ? 'Please choose a future time in New York.' : '');
      checkContact(email);
      checkContact(phone);
      for (const field of form.querySelectorAll('textarea, #customer')) {
        field.setCustomValidity(field.value.trim() ? '' : 'Please complete this field.');
      }
      none.setCustomValidity(dietary.some(box => box.checked) ? '' : 'Choose a dietary option or Not Applicable.');
      updateFiles();
      const invalid = form.querySelector(':invalid:not(fieldset)');
      if (!invalid) return true;
      if (schedule.contains(invalid)) {
        const missing = [hour, minute, period].find(select => !select.value);
        const display = invalid === date ? dateDisplay : (missing || hour).nextElementSibling;
        display.classList.add('invalid');
        display.setAttribute('aria-invalid', 'true');
        error.textContent = invalid === date ? 'Please choose today or a future date.' :
          (missing ? 'Please select the hour, minute and AM or PM.' : time.validationMessage);
        display.focus({preventScroll:true});
        display.scrollIntoView({block:'center'});
        return false;
      }
      const group = invalid.closest('fieldset');
      const label = group?.querySelector('legend') || invalid.labels?.[0];
      const name = label?.textContent.replace('*','').trim();
      error.textContent = invalid.id === 'accept' ? 'Please read and accept the quote terms before submitting.' :
        (name ? name + ' — ' : '') + invalid.validationMessage;
      invalid.setAttribute('aria-invalid', 'true');
      invalid.focus({preventScroll:true});
      (group?.querySelector('legend') || invalid).scrollIntoView({block:'center'});
      return false;
    }

    get('get-quote').addEventListener('click', () => {
      date.min = localTime().day;
      dialog.showModal();
    });
    get('close-quote').addEventListener('click', () => dialog.close());
    get('quote-done').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!success.hidden) {
        success.hidden = true;
        form.hidden = false;
        body.scrollTop = 0;
      }
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submitting || !validate()) return;
      const data = new FormData(form);
      data.set('Dietary', data.getAll('Dietary').join(', '));
      data.set('Acknowledgment', get('quote-terms').innerText);
      // Distinct field names let every image reach the same multipart submission.
      data.delete(files.name);
      Array.from(files.files).forEach((file,index) => data.append('Inspiration ' + (index+1),file));
      error.textContent = '';
      submitting = true;
      submit.disabled = true;
      submit.textContent = 'Sending…';
      body.inert = true;
      try {
        const response = await fetch(form.action, {
          method:'POST', body:data, headers:{Accept:'application/json'}
        });
        const result = await response.json();
        if (!response.ok || result.ok === false || result.errors?.length || result.error) {
          error.textContent = result.errors?.map(item => item.message).filter(Boolean).join(' ') ||
            'We couldn’t send your request. Please review the form and try again.';
          if (files.files.length) error.textContent += ' If the upload failed, remove the photos and try again.';
          return;
        }
        form.reset();
        resetPickers();
        fulfillment();
        filling();
        updateFiles();
        form.hidden = true;
        success.hidden = false;
        if (!dialog.open && !get('cake-view').hidden) dialog.showModal();
        success.querySelector('h3').focus({preventScroll:true});
      } catch {
        error.textContent = 'We couldn’t confirm your request. Please check your connection and try again.';
      } finally {
        body.inert = false;
        submitting = false;
        submit.disabled = false;
        submit.textContent = 'Submit Quote';
      }
    });
  }


  function initCatalog() {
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
    const announcement = find('#announcement');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = track.children.length;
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
      if (reduced.matches || !visible || document.hidden || hovering || moving || touch || viewport.matches(':focus-within')) return;
      timer = setTimeout(() => rotate(1, false), 6500);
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
    reduced.addEventListener('change', schedule);
    viewport.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') { hovering = true; schedule(); }
    });
    viewport.addEventListener('pointerleave', () => { hovering = false; schedule(); });
    viewport.addEventListener('focusin', schedule);
    viewport.addEventListener('focusout', () => queueMicrotask(schedule));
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
    schedule();
  }
})();
