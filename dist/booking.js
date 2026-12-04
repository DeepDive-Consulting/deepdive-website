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
      'cal-border': '#97bcb1',
      'cal-border-subtle': '#c5ded5',
      'cal-bg-subtle': '#e5f3ed',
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
const displayDay = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const isoDay = date => date.toISOString().slice(0, 10);
const currentYear = Number(berlinDate.slice(0, 4));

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

const upcomingHolidays = [...holidaysFor(currentYear), ...holidaysFor(currentYear + 1)]
  .filter(([date]) => date >= berlinDate)
  .sort(([first], [second]) => first.localeCompare(second))
  .slice(0, 3)
  .map(([date, name]) => `${displayDay.format(new Date(date))} · ${name}`);

const holidayNote = document.getElementById('booking-holiday-note');
holidayNote.textContent = `Nächste Feiertage in Sachsen-Anhalt: ${upcomingHolidays.join(', ')}.`;
holidayNote.hidden = false;
