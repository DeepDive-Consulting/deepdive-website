const bookingUrl = 'https://cal.com/deepdive-consulting/30min';
const timeZone = 'Europe/Berlin';
const berlinDate = new Intl.DateTimeFormat('sv-SE', { timeZone }).format(new Date());
const firstBookingDay = '2027-01-01';
document.getElementById('year-end-notice').hidden = berlinDate >= firstBookingDay;

const utcDate = (year, month, day) => new Date(Date.UTC(year, month, day));
const addDays = (date, days) => utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
const isoDay = date => date.toISOString().slice(0, 10);
const en = document.documentElement.lang === 'en';
const locale = en ? 'en-GB' : 'de-DE';
const L = en ? {
  pick: 'Choose a time (Berlin time).', at: ' at ', book: ' – book on Cal.com', showTimes: ', show free times',
  weekend: ', weekend', unavailable: ', not available', freeTimes: 'Free times', loading: 'Loading free slots.',
  fromJanuary: 'First calls can be booked from January 2027.', pickDay: 'Choose a day in the calendar.',
  noSlots: 'No appointments are available this month.', failed: 'Free times could not be loaded. Please try again later or write to me.',
  nextDay: 'Appointments from the next day at the earliest', today: 'Today',
  nextDayLong: 'Same-day booking isn’t possible. Please choose one of the following days.',
  holidays: ['New Year’s Day', 'Epiphany', 'Good Friday', 'Easter Sunday', 'Easter Monday', 'Labour Day', 'Ascension Day', 'Whit Sunday', 'Whit Monday', 'German Unity Day', 'Reformation Day', 'Christmas Eve', 'Christmas Day', 'Boxing Day', 'New Year’s Eve'],
} : {
  pick: 'Wählen Sie eine Uhrzeit (Berliner Zeit).', at: ' um ', book: ' Uhr bei Cal.com buchen', showTimes: ', freie Uhrzeiten anzeigen',
  weekend: ', Wochenende', unavailable: ', nicht buchbar', freeTimes: 'Freie Uhrzeiten', loading: 'Freie Termine werden geladen.',
  fromJanuary: 'Erstgespräche sind ab Januar 2027 buchbar.', pickDay: 'Wählen Sie einen Tag im Kalender.',
  noSlots: 'In diesem Monat sind keine Termine verfügbar.', failed: 'Die freien Zeiten konnten nicht geladen werden. Versuchen Sie es später erneut oder schreiben Sie mir.',
  nextDay: 'Termine frühestens am Folgetag', today: 'Heute',
  nextDayLong: 'Am selben Tag ist keine Buchung möglich. Bitte wählen Sie einen der folgenden Tage.',
  holidays: ['Neujahr', 'Heilige Drei Könige', 'Karfreitag', 'Ostersonntag', 'Ostermontag', 'Tag der Arbeit', 'Christi Himmelfahrt', 'Pfingstsonntag', 'Pfingstmontag', 'Tag der Deutschen Einheit', 'Reformationstag', 'Heiligabend', '1. Weihnachtstag', '2. Weihnachtstag', 'Silvester'],
};
const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const timeLabel = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone });

function easterSunday(year) {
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
  const dates = [`${year}-01-01`, `${year}-01-06`, isoDay(addDays(easter, -2)), isoDay(easter),
    isoDay(addDays(easter, 1)), `${year}-05-01`, isoDay(addDays(easter, 39)), isoDay(addDays(easter, 49)),
    isoDay(addDays(easter, 50)), `${year}-10-03`, `${year}-10-31`, `${year}-12-24`, `${year}-12-25`, `${year}-12-26`, `${year}-12-31`];
  return new Map(dates.map((date, i) => [date, L.holidays[i]]));
}

const calendar = document.getElementById('booking-calendar');
const days = document.getElementById('booking-days');
const holidayList = document.getElementById('booking-holidays');
const timesTitle = document.getElementById('booking-times-title');
const status = document.getElementById('booking-status');
const slots = document.getElementById('booking-slots');
const times = document.querySelector('.booking-times');
const help = document.getElementById('booking-help');
const prev = document.getElementById('booking-prev');
const next = document.getElementById('booking-next');
const earliestMonth = new Date(berlinDate.slice(0, 7) + '-01');
let monthShown = new Date((berlinDate < firstBookingDay ? firstBookingDay : berlinDate.slice(0, 7) + '-01'));
let availability;
let selectedDay;
let request;

function selectDay(button, key, date) {
  const fromHeight = times.offsetHeight;
  selectedDay?.setAttribute('aria-pressed', 'false');
  selectedDay = button;
  button.setAttribute('aria-pressed', 'true');
  const sameDay = key === berlinDate;
  timesTitle.textContent = dayLabel.format(date);
  status.textContent = sameDay ? L.nextDayLong : L.pick;
  times.classList.remove('is-idle');
  help.hidden = sameDay;
  slots.replaceChildren();
  for (const { start } of sameDay ? [] : availability[key]) {
    const link = document.createElement('a');
    const startTime = new Date(start);
    const url = new URL(bookingUrl);
    url.search = new URLSearchParams({ month: key.slice(0, 7), overlayCalendar: 'true', date: key, slot: startTime.toISOString() });
    link.className = 'booking-slot';
    link.href = url.href;
    link.textContent = timeLabel.format(startTime);
    link.setAttribute('aria-label', dayLabel.format(date) + L.at + link.textContent + L.book);
    link.style.setProperty('--i', slots.children.length);
    slots.append(link);
  }
  const toHeight = times.offsetHeight;
  if (fromHeight !== toHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    times.animate([{ height: fromHeight + 'px', overflow: 'hidden' }, { height: toHeight + 'px', overflow: 'hidden' }],
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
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
      const key = isoDay(day);
      if (day.getUTCMonth() !== month || key < berlinDate) {
        cell.className = 'booking-muted';
        cell.textContent = day.getUTCDate();
        if (day.getUTCMonth() !== month) cell.setAttribute('aria-hidden', 'true');
        continue;
      }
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
        item.textContent = day.getUTCDate() + (en ? ' ' : '. ') + holiday;
        holidayList.append(item);
      } else if (!weekend && key > berlinDate && key >= firstBookingDay && availability?.[key]?.length) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = day.getUTCDate();
        button.setAttribute('aria-label', dayLabel.format(day) + L.showTimes);
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => selectDay(button, key, day));
        cell.append(button);
      } else if (!weekend && key === berlinDate) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'booking-today';
        button.textContent = day.getUTCDate();
        button.dataset.tip = L.nextDay;
        button.setAttribute('aria-label', dayLabel.format(day) + ', ' + L.nextDay);
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => selectDay(button, key, day));
        cell.append(button);
      } else {
        cell.textContent = day.getUTCDate();
        if (weekend) cell.className = 'booking-weekend';
        else if (availability && key >= berlinDate) cell.className = 'booking-unavailable';
        cell.setAttribute('aria-label', dayLabel.format(day) + (weekend ? L.weekend : L.unavailable));
      }
    }
    const weekendCell = row.insertCell();
    weekendCell.className = 'booking-we';
    weekendCell.textContent = [addDays(monday, 5), addDays(monday, 6)].filter(d => d.getUTCMonth() === month).map(d => d.getUTCDate()).join('/');
  }
}

async function loadMonth() {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  availability = undefined;
  selectedDay = undefined;
  timesTitle.textContent = L.freeTimes;
  slots.replaceChildren();
  help.hidden = true;
  times.classList.add('is-idle');
  status.textContent = L.loading;
  calendar.hidden = false;
  if (isoDay(monthShown) < firstBookingDay) {
    availability = {};
    renderMonth();
    status.textContent = L.fromJanuary;
    times.classList.remove('is-idle');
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
      return date > berlinDate && date.startsWith(isoDay(monthShown).slice(0, 7)) &&
        weekday >= 1 && weekday <= 5 && !holidayDates.has(date) && times.length;
    });
    status.textContent = hasAvailability ? L.pickDay : L.noSlots;
    times.classList.toggle('is-idle', hasAvailability);
    renderMonth();
  } catch {
    if (request === controller) { status.textContent = L.failed; times.classList.remove('is-idle'); }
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
