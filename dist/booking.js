const bookingUrl = 'https://cal.com/deepdive-consulting/30min';
const timeZone = 'Europe/Berlin';
const berlinDate = new Intl.DateTimeFormat('sv-SE', { timeZone }).format(new Date());
const firstBookingDay = '2027-01-01';
document.getElementById('year-end-notice').hidden = berlinDate >= firstBookingDay;

const utcDate = (year, month, day) => new Date(Date.UTC(year, month, day));
const addDays = (date, days) => utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
const isoDay = date => date.toISOString().slice(0, 10);
const monthLabel = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const timeLabel = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone });

function easterSunday(year) {
  // Gregorian computus.
  const goldenNumber = year % 19;
  const century = Math.floor(year / 100);
  const yearInCentury = year % 100;
  const leapCenturies = Math.floor(century / 4);
  const correction = Math.floor((century + 8) / 25);
  const epact = (19 * goldenNumber + century - leapCenturies - Math.floor((century - correction + 1) / 3) + 15) % 30;
  const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(yearInCentury / 4) - epact - yearInCentury % 4) % 7;
  const adjustment = Math.floor((goldenNumber + 11 * epact + 22 * weekday) / 451);
  const date = epact + weekday - 7 * adjustment + 114;
  return utcDate(year, Math.floor(date / 31) - 1, date % 31 + 1);
}

function holidaysFor(year) {
  const easter = easterSunday(year);
  return new Map([
    [`${year}-01-01`, 'Neujahr'], [`${year}-01-06`, 'Heilige Drei Könige'],
    [isoDay(addDays(easter, -2)), 'Karfreitag'], [isoDay(easter), 'Ostersonntag'],
    [isoDay(addDays(easter, 1)), 'Ostermontag'], [`${year}-05-01`, 'Tag der Arbeit'],
    [isoDay(addDays(easter, 39)), 'Christi Himmelfahrt'],
    [isoDay(addDays(easter, 49)), 'Pfingstsonntag'], [isoDay(addDays(easter, 50)), 'Pfingstmontag'],
    [`${year}-10-03`, 'Tag der Deutschen Einheit'], [`${year}-10-31`, 'Reformationstag'],
    [`${year}-12-25`, '1. Weihnachtstag'], [`${year}-12-26`, '2. Weihnachtstag'],
  ]);
}

const calendar = document.getElementById('booking-calendar');
const days = document.getElementById('booking-days');
const holidayList = document.getElementById('booking-holidays');
const timesTitle = document.getElementById('booking-times-title');
const status = document.getElementById('booking-status');
const slots = document.getElementById('booking-slots');
const prev = document.getElementById('booking-prev');
const next = document.getElementById('booking-next');
const earliestMonth = new Date(berlinDate.slice(0, 7) + '-01');
let monthShown = new Date((berlinDate < firstBookingDay ? firstBookingDay : berlinDate.slice(0, 7) + '-01'));
let availability;
let selectedDay;
let request;

function selectDay(button, key, date) {
  selectedDay?.setAttribute('aria-pressed', 'false');
  selectedDay = button;
  button.setAttribute('aria-pressed', 'true');
  timesTitle.textContent = dayLabel.format(date);
  status.textContent = 'Wählen Sie eine Uhrzeit (Berliner Zeit).';
  slots.replaceChildren();
  for (const { start } of availability[key]) {
    const link = document.createElement('a');
    const startTime = new Date(start);
    const url = new URL(bookingUrl);
    url.search = new URLSearchParams({ month: key.slice(0, 7), overlayCalendar: 'true', date: key, slot: startTime.toISOString() });
    link.className = 'booking-slot';
    link.href = url.href;
    link.textContent = timeLabel.format(startTime);
    link.setAttribute('aria-label', dayLabel.format(date) + ' um ' + link.textContent + ' Uhr bei Cal.com buchen');
    slots.append(link);
  }
}

function renderMonth() {
  const year = monthShown.getUTCFullYear();
  const month = monthShown.getUTCMonth();
  const monthEnd = utcDate(year, month + 1, 1);
  const firstMonday = addDays(monthShown, -((monthShown.getUTCDay() + 6) % 7));
  const holidays = holidaysFor(year);
  document.getElementById('booking-month-name').textContent = monthLabel.format(monthShown);
  prev.disabled = monthShown <= earliestMonth;
  days.replaceChildren();
  holidayList.replaceChildren();
  for (let monday = firstMonday; monday < monthEnd; monday = addDays(monday, 7)) {
    const row = days.insertRow();
    const week = document.createElement('th');
    const thursday = addDays(monday, 3);
    week.scope = 'row';
    week.textContent = Math.floor((thursday - utcDate(thursday.getUTCFullYear(), 0, 1)) / 604800000) + 1;
    row.append(week);
    for (let offset = 0; offset < 7; offset++) {
      const day = addDays(monday, offset);
      const cell = row.insertCell();
      if (day.getUTCMonth() !== month) continue;
      const key = isoDay(day);
      const holiday = holidays.get(key);
      const weekend = offset >= 5;
      if (holiday) {
        cell.className = 'booking-holiday';
        cell.title = holiday;
        cell.setAttribute('aria-label', dayLabel.format(day) + ', ' + holiday);
        const label = document.createElement('span');
        label.className = 'booking-holiday-label';
        label.textContent = holiday;
        cell.append(String(day.getUTCDate()), label);
        const item = document.createElement('li');
        item.textContent = day.getUTCDate() + '. ' + holiday;
        holidayList.append(item);
      } else if (!weekend && key >= firstBookingDay && availability?.[key]?.length) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = day.getUTCDate();
        button.setAttribute('aria-label', dayLabel.format(day) + ', freie Uhrzeiten anzeigen');
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => selectDay(button, key, day));
        cell.append(button);
      } else {
        cell.textContent = day.getUTCDate();
        if (weekend) cell.className = 'booking-weekend';
        else if (availability && key >= berlinDate) cell.className = 'booking-unavailable';
        cell.setAttribute('aria-label', dayLabel.format(day) + (weekend ? ', Wochenende' : ', nicht buchbar'));
      }
    }
  }
}

async function loadMonth() {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  availability = undefined;
  selectedDay = undefined;
  timesTitle.textContent = 'Freie Uhrzeiten';
  slots.replaceChildren();
  status.textContent = 'Freie Termine werden geladen.';
  calendar.hidden = false;
  if (isoDay(monthShown) < firstBookingDay) {
    availability = {};
    renderMonth();
    status.textContent = 'Erstgespräche sind ab Januar 2027 buchbar.';
    return;
  }
  renderMonth();
  const end = utcDate(monthShown.getUTCFullYear(), monthShown.getUTCMonth() + 1, 1);
  const endpoint = new URL('https://api.cal.com/v2/slots');
  endpoint.search = new URLSearchParams({
    username: 'deepdive-consulting',
    eventTypeSlug: '30min',
    start: isoDay(monthShown),
    end: isoDay(end),
    timeZone,
  });
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(endpoint, { headers: { 'cal-api-version': '2024-09-04' }, signal: controller.signal });
    if (!response.ok) throw new Error('Verfügbarkeit nicht abrufbar');
    const result = await response.json();
    if (result.status !== 'success' || !result.data) throw new Error('Keine gültige Antwort');
    if (request !== controller) return;
    availability = result.data;
    const holidayDates = holidaysFor(monthShown.getUTCFullYear());
    const hasAvailability = Object.entries(availability).some(([date, times]) => {
      const weekday = new Date(date).getUTCDay();
      return date.startsWith(isoDay(monthShown).slice(0, 7)) &&
        weekday >= 1 && weekday <= 5 && !holidayDates.has(date) && times.length;
    });
    status.textContent = hasAvailability ? 'Wählen Sie einen Tag im Kalender.' : 'In diesem Monat sind keine Termine verfügbar.';
    renderMonth();
  } catch {
    if (request === controller) status.textContent = 'Die freien Zeiten konnten nicht geladen werden. Versuchen Sie es später erneut oder schreiben Sie mir.';
  } finally {
    clearTimeout(timeout);
  }
}

function changeMonth(offset) {
  monthShown = utcDate(monthShown.getUTCFullYear(), monthShown.getUTCMonth() + offset, 1);
  loadMonth();
}

prev.addEventListener('click', () => changeMonth(-1));
next.addEventListener('click', () => changeMonth(1));
loadMonth();
