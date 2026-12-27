(() => {
  const main = document.querySelector('main');
  const gate = document.getElementById('unlock');
  const password = document.getElementById('password');
  const error = document.getElementById('unlock-error');
  const unlock = gate.querySelector('button');

  // application.bin contains salt (16 bytes), IV (12 bytes) and authenticated ciphertext.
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
      if (typeof bakeryTerms === 'undefined' || typeof bakeryHours === 'undefined' ||
          typeof initInquiryControls !== 'function') throw new Error();
      const response = await fetch('./application.bin?v=3', {cache: 'no-store'});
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
      unlock.textContent = 'Unlock page';
    }

    window.addEventListener('pagehide', () => main.replaceChildren(), {once: true});
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
    main.querySelector('h1').focus({preventScroll: true});
    window.scrollTo(0, 0);
    initApplication();
  });

  function initApplication() {
    const form = document.getElementById('application');
    bakeryTerms.init(form);
    const start = document.getElementById('start');
    const signed = document.getElementById('signed');
    // Account start dates follow business days, not the same-day pickup cutoff.
    // An application can be signed today even when the bakery is closed.
    function allowDate(input, day) {
      const today = bakeryHours.now().day;
      if (input === signed) return day === today;
      return day >= today && Boolean(bakeryHours.storeWindow(day));
    }
    initInquiryControls(form, bakeryHours.today, allowDate);
    for (const input of [start, signed]) {
      const display = input.nextElementSibling;
      display.setAttribute('aria-describedby', input.getAttribute('aria-describedby'));
      display.setAttribute('aria-required', String(input.required));
    }
    form.addEventListener('change', event => {
      const field = event.target;
      field.setCustomValidity('');
      const card = field.closest('.check-card');
      if (card) card.classList.toggle('is-checked', field.checked);
      const display = field.parentElement.querySelector('.select-display, .date-display');
      if (display) display.removeAttribute('aria-invalid');
      if (field === start || field === signed) {
        status.className = 'form-status';
        status.textContent = '';
      }
    });
    const steps = [...form.querySelectorAll('.form-step')];
    const progress = form.querySelector('.form-progress');
    const back = document.getElementById('back');
    const advance = document.getElementById('advance');
    const status = form.querySelector('.form-status');
    const certificate = document.getElementById('certificate');
    const fileName = document.getElementById('file-name');
    const removeFile = document.getElementById('remove-file');
    certificate.addEventListener('change', () => {
      const file = certificate.files[0];
      fileName.textContent = file ? file.name : 'No file selected';
      fileName.classList.toggle('has-file', !!file);
      removeFile.hidden = !file;
    });
    removeFile.addEventListener('click', () => {
      certificate.value = '';
      certificate.dispatchEvent(new Event('change', {bubbles:true}));
      certificate.focus();
    });
    const signature = document.getElementById('signature');
    const representative = document.getElementById('representative');
    const last = steps.length - 1;
    let current = 0;

    steps.forEach((step, i) => {
      const item = document.createElement('li');
      item.className = 'progress-step';
      item.innerHTML = '<span class="progress-dot"></span><span class="progress-label"></span>';
      item.firstChild.textContent = i + 1;
      item.lastChild.textContent = step.dataset.label;
      progress.append(item);
      const counter = document.createElement('p');
      counter.className = 'step-eyebrow';
      counter.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      step.prepend(counter);
    });

    function show(index, focus = true) {
      current = index;
      steps.forEach((step, i) => {
        step.classList.toggle('active', i === index);
        const marker = progress.children[i];
        marker.classList.toggle('active', i === index);
        marker.classList.toggle('done', i < index);
        if (i === index) marker.setAttribute('aria-current', 'step');
        else marker.removeAttribute('aria-current');
      });
      back.disabled = index === 0;
      advance.textContent = index === last ? 'Submit application' : 'Continue →';
      status.className = 'form-status';
      status.textContent = '';
      if (focus) {
        steps[index].querySelector('h3').focus({preventScroll:true});
        form.scrollIntoView({block:'start'});
      }
    }

    function validate(step) {
      for (const field of step.querySelectorAll('input, textarea, select')) {
        field.setCustomValidity('');
        if (field.required && !field.value.trim()) field.setCustomValidity('Please complete this field.');
        if (field.type === 'tel' && field.value.replace(/\D/g, '').length < 10) {
          field.setCustomValidity('Enter a phone number including the area code.');
        }
        if ((field === start || field === signed) && field.value && !allowDate(field, field.value)) {
          field.setCustomValidity(field === start
            ? 'Choose today or a future business day, Tuesday through Saturday, excluding Christmas Day.'
            : 'Please select today’s date in New York to sign.');
        }
        if (field === certificate && field.files.length) {
          const file = field.files[0];
          if (!/\.(pdf|png|jpe?g)$/i.test(file.name) || file.size > 25000000) {
            field.setCustomValidity('Choose a PDF, JPG or PNG up to 25 MB.');
          }
        }
        if (field === signature && field.value.trim().toLowerCase() !== representative.value.trim().toLowerCase()) {
          field.setCustomValidity('Type the authorized representative’s full name to sign.');
        }
        if (!field.checkValidity()) return field;
      }
    }

    show(0, false);
    back.addEventListener('click', () => show(current - 1));
    form.addEventListener('input', event => event.target.setCustomValidity(''));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (advance.disabled) return;
      for (let i = 0; i <= current; i++) {
        const invalid = validate(steps[i]);
        if (invalid) {
          if (current !== i) show(i);
          const display = invalid.parentElement.querySelector('.select-display, .date-display');
          if (display) {
            if (invalid === start || invalid === signed) {
              status.textContent = invalid.validationMessage;
              status.className = 'form-status show error';
            }
            display.classList.add('invalid');
            display.setAttribute('aria-invalid', 'true');
            display.focus();
            display.scrollIntoView({block:'center'});
          } else {
            invalid.reportValidity();
          }
          return;
        }
      }
      if (current < last) {
        show(current + 1);
        return;
      }

      const data = new FormData(form);
      bakeryTerms.record(data);
      if (!certificate.files.length) data.delete(certificate.name);
      const products = data.getAll('Products');
      if (products.length) data.set('Products', products.join(', '));
      data.set('Purchasing agreement', document.getElementById('agreement').innerText);
      advance.disabled = back.disabled = true;
      advance.textContent = 'Sending…';
      status.className = 'form-status';
      try {
        const response = await fetch(form.action, {
          method: 'POST', body: data, headers: {Accept: 'application/json'}
        });
        const result = await response.json();
        if (!response.ok || result.ok === false || result.errors?.length) {
          status.textContent = result.errors?.map(e => e.message).filter(Boolean).join(' ') || '';
          throw new Error();
        }
        form.reset();
        form.hidden = true;
        const confirmation = document.getElementById('confirmation');
        confirmation.hidden = false;
        confirmation.querySelector('h2').focus({preventScroll:true});
        confirmation.scrollIntoView({block:'center'});
      } catch {
        status.textContent ||= 'We couldn’t confirm your submission. Please check your connection and try again.';
        if (certificate.files.length) {
          status.textContent += ' If the upload failed, you can remove the optional certificate in step 1 and try again.';
        }
        status.className = 'form-status show error';
        advance.disabled = back.disabled = false;
        advance.textContent = 'Submit application';
        status.scrollIntoView({block:'center'});
      }
    });
  }
})();
