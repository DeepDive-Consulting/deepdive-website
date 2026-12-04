const calendar = document.getElementById('booking-calendar');
const origin = 'https://app.cal.com';
const berlinDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
const firstBookingDay = '2027-01-01';
document.getElementById('year-end-notice').hidden = berlinDate >= firstBookingDay;

// Queue the inline embed while Cal.com's client loads.
window.Cal = function (...args) {
  window.Cal.q.push(args);
};
window.Cal.q = [];
window.Cal.ns = {};
window.Cal.loaded = true;

const embed = document.createElement('script');
embed.src = `${origin}/embed/embed.js`;
embed.async = true;
window.Cal('init', { origin });
window.Cal('ui', {
  hideEventTypeDetails: true,
  cssVarsPerTheme: {
    light: {
      'cal-brand': '#17665b',
      'cal-brand-text': '#ffffff',
      'cal-border': '#9fc7bf',
      'cal-border-booker': '#659c91',
      'cal-border-booker-width': '1px',
    },
  },
});
window.Cal('inline', {
  elementOrSelector: calendar,
  calLink: 'deepdive-consulting/30min',
  config: {
    layout: 'month_view',
    theme: 'light',
    ...(berlinDate < firstBookingDay ? { month: '2027-01' } : {}),
  },
});
document.head.append(embed);

const utcDate = (year, month, day) => new Date(Date.UTC(year, month, day));
const addDays = (date, days) => utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
const fullMonth = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const displayDay = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const isoDay = date => date.toISOString().slice(0, 10);
const [currentYear, currentMonth] = berlinDate.split('-').map(Number);
let monthShown = utcDate(currentYear, currentMonth - 1, 1);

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

function calendarWeek(monday) {
  const thursday = addDays(monday, 3);
  const yearStart = utcDate(thursday.getUTCFullYear(), 0, 1);
  return Math.floor((thursday - yearStart) / 604800000) + 1;
}

function renderDates() {
  const month = monthShown.getUTCMonth();
  const holidays = holidaysFor(monthShown.getUTCFullYear());
  const weeks = document.getElementById('booking-date-weeks');
  const holidayList = document.getElementById('booking-holidays');
  document.getElementById('booking-month').textContent = fullMonth.format(monthShown);
  weeks.replaceChildren();
  holidayList.replaceChildren();
  const firstMonday = addDays(monthShown, -((monthShown.getUTCDay() + 6) % 7));
  for (let monday = firstMonday; addDays(monday, 6) >= monthShown && monday < utcDate(monthShown.getUTCFullYear(), month + 1, 1); monday = addDays(monday, 7)) {
    const row = weeks.insertRow();
    const week = document.createElement('th');
    week.scope = 'row';
    week.textContent = calendarWeek(monday);
    row.append(week);
    for (let offset = 0; offset < 7; offset++) {
      const day = addDays(monday, offset);
      const cell = row.insertCell();
      if (day.getUTCMonth() !== month) continue;
      cell.textContent = day.getUTCDate();
      const holiday = holidays.get(isoDay(day));
      if (!holiday) continue;
      cell.className = 'holiday';
      cell.title = holiday;
      cell.setAttribute('aria-label', `${displayDay.format(day)}, ${holiday}`);
      const item = document.createElement('li');
      item.textContent = `${displayDay.format(day)} · ${holiday}`;
      holidayList.append(item);
    }
  }
  if (!holidayList.children.length) {
    const item = document.createElement('li');
    item.textContent = 'In diesem Monat gibt es keine landesweiten Feiertage.';
    holidayList.append(item);
  }
}

function changeMonth(offset) {
  monthShown = utcDate(monthShown.getUTCFullYear(), monthShown.getUTCMonth() + offset, 1);
  renderDates();
}

document.getElementById('booking-previous-month').addEventListener('click', () => changeMonth(-1));
document.getElementById('booking-next-month').addEventListener('click', () => changeMonth(1));
renderDates();
