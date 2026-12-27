// Store-local times and dates use zero-padded HH:MM and YYYY-MM-DD strings.
const bakeryHours = (() => {
  const eastern = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function now() {
    const parts = eastern.formatToParts(new Date());
    const {year, month, day, hour, minute} = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return {day: [year, month, day].join('-'), clock: hour + ':' + minute};
  }
  // The calendar component reads local calendar fields rather than timestamps.
  function today() {
    return new Date(now().day + 'T00:00:00');
  }
  function storeWindow(day) {
    if (!day || day.endsWith('-12-25')) return null;
    const weekday = new Date(day + 'T00:00:00Z').getUTCDay();
    if (!(weekday >= 2 && weekday <= 6)) return null;
    return {start:'08:00', end:weekday === 6 ? '17:00' : '18:00'};
  }
  function isOpen(day, clock) {
    const hours = storeWindow(day);
    return !!hours && clock >= hours.start && clock <= hours.end;
  }
  function pickupWindow(day, current = now()) {
    const hours = storeWindow(day);
    if (!hours || day < current.day) return null;
    if (day === current.day) {
      if (current.clock >= hours.end) return null;
      if (current.clock >= hours.start) {
        const [h, m] = current.clock.split(':').map(Number);
        hours.start = [h + (m === 59 ? 1 : 0), (m + 1) % 60]
          .map(n => String(n).padStart(2, '0')).join(':');
      }
    }
    return hours;
  }
  const pickupInfo = 'Pickup hours are Tuesday–Friday, 8 AM–6 PM, and Saturday, 8 AM–5 PM, Eastern time. We’re closed Sundays, Mondays and Christmas Day.';
  const deliveryInfo = 'Delivery outside store hours or on closed days requires management approval. We’ll let you know whether we can accommodate your request.';
  return {now, today, storeWindow, pickupWindow, isOpen, pickupInfo, deliveryInfo};
})();
