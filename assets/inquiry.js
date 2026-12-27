// Initialize after the form is present (after unlocking for the private preview).
function initInquiryControls(form, today = () => new Date(), allowDate = () => true) {
  function bindLabel(input) {
    var label = input.labels[0];
    label.id = input.id + '-label';
    label.addEventListener('click', function() {
      input.parentElement.querySelector('.date-display, .select-display').focus();
    });
    return label.id;
  }

  // ── Phone auto-format ──
  form.querySelectorAll('input[type="tel"]').forEach(function(phone) {
    phone.addEventListener('input', function(e) {
      var x = phone.value.replace(/\D/g, '').substring(0, 10);
      var a = x.substring(0, 3);
      var b = x.substring(3, 6);
      var c = x.substring(6, 10);
      if (x.length > 6) phone.value = '(' + a + ') ' + b + '-' + c;
      else if (x.length > 3) phone.value = '(' + a + ') ' + b;
      else if (x.length > 0) phone.value = '(' + a;
      else phone.value = '';
    });
  });

  // ── Custom Selects ──
  form.querySelectorAll('select').forEach(function(sel) {
    var wrap = document.createElement('div');
    wrap.className = 'custom-select';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);

    var display = document.createElement('div');
    display.className = 'select-display placeholder';
    display.setAttribute('tabindex', '0');
    display.setAttribute('role', 'combobox');
    display.setAttribute('aria-expanded', 'false');
    display.setAttribute('aria-labelledby', bindLabel(sel));
    display.setAttribute('aria-controls', sel.id + '-list');
    display.setAttribute('aria-required', sel.required || sel.hasAttribute('data-required'));
    var firstOpt = sel.options[0];
    display.textContent = firstOpt ? firstOpt.textContent : 'Choose…';
    wrap.appendChild(display);

    var list = document.createElement('div');
    list.className = 'select-options';
    list.id = sel.id + '-list';
    list.setAttribute('role', 'listbox');

    Array.from(sel.options).forEach(function(opt, i) {
      if (i === 0) return;
      var item = document.createElement('div');
      item.className = 'select-option';
      item.tabIndex = -1;
      item.setAttribute('aria-selected', 'false');
      item.setAttribute('role', 'option');
      item.textContent = opt.textContent;
      item.setAttribute('data-value', opt.value);
      item.addEventListener('click', function() {
        if (sel.disabled || opt.disabled) return;
        sel.value = opt.value;
        display.textContent = opt.textContent;
        display.classList.remove('placeholder');
        list.querySelectorAll('.select-option').forEach(function(o) { o.classList.remove('active'); o.setAttribute('aria-selected', 'false'); });
        item.classList.add('active');
        item.setAttribute('aria-selected','true');
        display.focus({preventScroll:true});
        wrap.classList.remove('open');
        display.setAttribute('aria-expanded', 'false');
        display.classList.remove('invalid');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      list.appendChild(item);
    });
    wrap.appendChild(list);

    display.addEventListener('click', function(e) {
      e.stopPropagation();
      if (sel.disabled) return;
      var wasOpen = wrap.classList.contains('open');
      closeAllDates();
      closeAllSelects();
      if (!wasOpen) {
        wrap.classList.add('open');
        display.setAttribute('aria-expanded', 'true');
      }
    });

    wrap.addEventListener('keydown', function(e) {
      if (sel.disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.target.click();
      } else if (e.key === 'Escape') {
        closeAllSelects();
        display.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!wrap.classList.contains('open')) display.click();
        var options = Array.from(list.children).filter(item => !item.hidden && item.getAttribute('aria-disabled') !== 'true');
        if (!options.length) return;
        var index = options.indexOf(e.target);
        var down = e.key === 'ArrowDown';
        if (index < 0) index = down ? 0 : options.length - 1;
        else index = (index + (down ? 1 : -1) + options.length) % options.length;
        options[index].focus();
      }
    });
    wrap.addEventListener('focusout', function(e) {
      if (e.relatedTarget && !wrap.contains(e.relatedTarget)) closeAllSelects();
    });
  });

  function closeAllSelects() {
    document.querySelectorAll('.custom-select.open').forEach(function(s) {
      s.classList.remove('open');
      s.querySelector('.select-display').setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('click', function() { closeAllSelects(); });

  // ── Custom Date Pickers ──
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  form.querySelectorAll('input[type="date"]').forEach(function(inp) {
    var wrap = document.createElement('div');
    wrap.className = 'custom-date';
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);

    var display = document.createElement('div');
    display.className = 'date-display placeholder';
    display.setAttribute('tabindex', '0');
    display.setAttribute('role', 'button');
    display.setAttribute('aria-labelledby', bindLabel(inp));
    display.setAttribute('aria-expanded', 'false');
    display.textContent = 'Select a date…';
    wrap.appendChild(display);

    var popup = document.createElement('div');
    popup.className = 'cal-popup';
    wrap.appendChild(popup);

    var now = today();
    var viewYear = now.getFullYear();
    var viewMonth = now.getMonth();
    var selected = null;

    function render() {
      popup.innerHTML = '';
      var header = document.createElement('div');
      header.className = 'cal-header';

      var prev = document.createElement('button');
      prev.type = 'button';
      prev.setAttribute('aria-label','Previous month');
      prev.className = 'cal-nav';
      prev.innerHTML = '&#8249;';
      prev.addEventListener('click', function(e) {
        e.stopPropagation();
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        render();
      });

      var title = document.createElement('span');
      title.className = 'cal-title';
      title.textContent = MONTHS[viewMonth] + ' ' + viewYear;

      var next = document.createElement('button');
      next.type = 'button';
      next.setAttribute('aria-label','Next month');
      next.className = 'cal-nav';
      next.innerHTML = '&#8250;';
      next.addEventListener('click', function(e) {
        e.stopPropagation();
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        render();
      });

      header.appendChild(prev);
      header.appendChild(title);
      header.appendChild(next);
      popup.appendChild(header);

      var weekdays = document.createElement('div');
      weekdays.className = 'cal-weekdays';
      DAYS.forEach(function(d) {
        var wd = document.createElement('div');
        wd.className = 'cal-weekday';
        wd.textContent = d;
        weekdays.appendChild(wd);
      });
      popup.appendChild(weekdays);

      var days = document.createElement('div');
      days.className = 'cal-days';

      var firstDay = new Date(viewYear, viewMonth, 1).getDay();
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      var current = today();
      var todayY = current.getFullYear(), todayM = current.getMonth(), todayD = current.getDate();

      for (var e = 0; e < firstDay; e++) {
        var empty = document.createElement('div');
        empty.className = 'cal-day empty';
        days.appendChild(empty);
      }

      for (var d = 1; d <= daysInMonth; d++) {
        var cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = d;

        var cellDate = new Date(viewYear, viewMonth, d);
        var past = cellDate < new Date(todayY, todayM, todayD);
        var iso = [viewYear, String(viewMonth + 1).padStart(2, '0'), String(d).padStart(2, '0')].join('-');
        if (past || !allowDate(inp, iso)) {
          cell.setAttribute('aria-disabled','true');
          cell.classList.add('disabled');
        } else {
          cell.tabIndex = 0;
          cell.setAttribute('role', 'button');
          cell.setAttribute('aria-label', cellDate.toDateString());
          (function(day, date) {
            cell.addEventListener('click', function(ev) {
              ev.stopPropagation();
              selected = date;
              var val = date.getFullYear() + '-' +
                String(date.getMonth() + 1).padStart(2, '0') + '-' +
                String(date.getDate()).padStart(2, '0');
              inp.value = val;
              display.textContent = MONTHS[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
              display.classList.remove('placeholder');
              display.classList.remove('invalid');
              closeAllDates();
              display.focus({preventScroll:true});
              inp.dispatchEvent(new Event('change', { bubbles: true }));
            });
          })(d, cellDate);
        }

        if (viewYear === todayY && viewMonth === todayM && d === todayD) {
          cell.classList.add('today');
        }
        if (selected && viewYear === selected.getFullYear() && viewMonth === selected.getMonth() && d === selected.getDate()) {
          cell.classList.add('selected');
        }

        days.appendChild(cell);
      }
      popup.appendChild(days);
    }

    display.addEventListener('click', function(ev) {
      ev.stopPropagation();
      if (inp.disabled) return;
      closeAllSelects();
      var wasOpen = wrap.classList.contains('open');
      closeAllDates();
      if (!wasOpen) {
        // Read the current input each time so a form reset also clears the calendar.
        selected = inp.value ? new Date(inp.value + 'T00:00:00') : null;
        var initial = selected || today();
        viewYear = initial.getFullYear();
        viewMonth = initial.getMonth();
        render();
        wrap.classList.add('open');
        display.setAttribute('aria-expanded', 'true');
      }
    });

    wrap.addEventListener('keydown', function(ev) {
      if (inp.disabled) return;
      if (ev.key === 'Escape') { closeAllDates(); display.focus(); }
      if (ev.target.getAttribute('role') === 'button' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        ev.target.click();
      }
    });

    popup.addEventListener('click', function(ev) { ev.stopPropagation(); });
  });

  function closeAllDates() {
    document.querySelectorAll('.custom-date.open').forEach(function(d) {
      d.classList.remove('open');
      d.querySelector('.date-display').setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('click', closeAllDates);
}
