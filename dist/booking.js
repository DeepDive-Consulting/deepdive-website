const calendar = document.getElementById('booking-calendar');
const origin = 'https://app.cal.com';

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
window.Cal('inline', {
  elementOrSelector: calendar,
  calLink: 'deepdive-consulting/30min',
  config: { layout: 'month_view', theme: 'light' },
});
document.head.append(embed);
