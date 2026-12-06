const T = document.documentElement.lang === 'en' ? {
 greeting: 'Hello Mr Hellmich,', closing: 'Kind regards', subject: 'My enquiry to Deep Dive Consulting', interest: 'I am interested in ', slot: 'Preferred time: ',
 intros: {
  service: 'A friendly goodbye says little about whether someone will come back. Customer feedback and a visit on site can point in different directions.',
  marketing: 'What matters is the path from first contact to enquiry. A change of perspective shows what interested people see along the way and what they miss.',
  personal: 'To the company, the job is clearly described. Applicants and new starters often have other questions. That is exactly where a second look pays off.',
  veraenderung: 'An idea becomes tangible once it is clear what should work differently day to day. From the starting point to the final review, we can shape the path together.'
 },
 start: '▷ Start', pause: 'Ⅱ Pause', startLabel: 'Start automatic rotation', pauseLabel: 'Pause automatic rotation',
 curve: 'View the change curve', method: 'My approach: needs analysis', autoPause: 'Pause automatic play', autoStart: 'Start automatic play',
 menuOpen: 'Open menu', menuClose: 'Close menu', faqAll: 'Show frequently asked questions', refMore: 'Show all references', refLess: 'Show fewer references', faqHits: n => n + (n === 1 ? ' matching question' : ' matching questions')
} : {
 greeting: 'Guten Tag Herr Hellmich,', closing: 'Freundliche Grüße', subject: 'Meine Anfrage an Deep Dive Consulting', interest: 'Ich interessiere mich für ', slot: 'Wunschzeit: ',
 intros: {
  service: 'Ein freundlicher Abschied sagt wenig darüber aus, ob jemand wiederkommt. Kundenrückmeldungen und ein Besuch vor Ort können unterschiedliche Hinweise geben.',
  marketing: 'Entscheidend ist der Weg vom ersten Kontakt bis zur Anfrage. Ein Perspektivwechsel zeigt, was Interessierte auf diesem Weg sehen und was ihnen fehlt.',
  personal: 'Für das Unternehmen ist die Stelle klar beschrieben. Wer sich bewirbt oder neu anfängt, hat oft andere Fragen. Genau dort lohnt sich ein zweiter Blick.',
  veraenderung: 'Eine Idee wird greifbar, wenn klar ist, was im Alltag anders laufen soll. Von der Ausgangslage bis zur Erfolgskontrolle lässt sich der Weg gemeinsam gestalten.'
 },
 start: '▷ Start', pause: 'Ⅱ Pause', startLabel: 'Automatischen Wechsel starten', pauseLabel: 'Automatischen Wechsel pausieren',
 curve: 'Veränderungskurve ansehen', method: 'So gehe ich vor: Bedarfsanalyse', autoPause: 'Automatik pausieren', autoStart: 'Automatik starten',
 menuOpen: 'Menü öffnen', menuClose: 'Menü schließen', faqAll: 'Häufige Fragen anzeigen', refMore: 'Alle Referenzen ansehen', refLess: 'Weniger anzeigen', faqHits: n => n + (n === 1 ? ' passende Frage' : ' passende Fragen')
};

const form = document.getElementById('request');
const result = document.getElementById('result');
form.addEventListener('input', () => { result.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const slot = form.querySelector('input[name="slot"]:checked')?.value;
  const body = [T.greeting, '', document.getElementById('topic').value.trim(), ...(slot ? ['', T.slot + slot] : []), '', T.closing].join('\r\n');
  document.getElementById('draft').value = body;
  const mailLink = document.getElementById('mail-link');
  mailLink.href = 'mailto:hallo@deepdive-consulting.de?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(body);
  result.hidden = false;
  location.href = mailLink.href;
});

const topic = document.getElementById('topic');
for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', () => {
    if (!topic.value.trim() || topic.value === topic.dataset.suggestion) {
      topic.value = T.interest + link.dataset.topic + '.';
      topic.dataset.suggestion = topic.value;
      topic.dispatchEvent(new Event('input', {bubbles:true}));
    }
  });
}
function showInformation(hash) {
  const panel = document.getElementById(hash.slice(1));
  if (panel && panel.matches('details')) {
    const parent = panel.parentElement.closest('details');
    if (parent) parent.open = true;
    panel.open = true;
  }
}
for (const link of document.querySelectorAll('.footer-grid a[href^="#"]')) {
  link.addEventListener('click', () => showInformation(link.hash));
}
showInformation(location.hash);
window.addEventListener('hashchange', () => showInformation(location.hash));

const header = document.querySelector('.mast');
let lastPosition = Math.max(0, window.scrollY);
function updateHeader() {
  const position = Math.max(0, window.scrollY);
  header.classList.toggle('over-content', position > 1); header.parentElement.classList.toggle('scrolled', position > 1);
  if (position < 76) {
    header.classList.remove('moving-down');
  } else if (Math.abs(position - lastPosition) >= 6) {
    header.classList.toggle('moving-down', position > lastPosition);
  } else {
    return;
  }
  lastPosition = position;
}
window.addEventListener('scroll', updateHeader, {passive: true});
updateHeader();

const services = [...document.querySelectorAll('.service')];
const art = document.querySelector('.art-panel');
const note = document.querySelector('.section-note');
const defaultIntro = note.textContent;
const categoryIntros = T.intros;
let shownCategory;
function showServiceArt() {
  const active = services.find(item => item.open);
  const category = active ? active.id.slice(5) : '';
  if (category === shownCategory) return;
  shownCategory = category;
  note.textContent = categoryIntros[category] || defaultIntro;
  for (const animation of note.getAnimations()) animation.cancel();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && category) {
    note.animate([{opacity:.25, transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}], {duration:520,easing:'ease-out'});
  }
  art.closest('.art-reveal').classList.toggle('has-selection', Boolean(category));
  for (const figure of art.querySelectorAll('figure')) {
    const current = figure.dataset.art === category;
    figure.setAttribute('aria-hidden', String(!current));
    figure.classList.toggle('is-current', current);
  }
}
services.forEach(item => item.addEventListener('toggle', showServiceArt));
showServiceArt();

const spotlight = document.getElementById('angebote');
const choices = [...spotlight.querySelectorAll('[data-choice]')];
const slides = [...spotlight.querySelectorAll('[data-slide]')];
const cycle = document.getElementById('cycle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const picker = spotlight.querySelector('.offer-picker');
picker.addEventListener('change', () => {showSlide(Number(picker.value)); scheduleSpotlight();});
let selected = 0;
let paused = reducedMotion.matches;
function offerInView() {
  const box = spotlight.getBoundingClientRect();
  const surface = spotlight.closest('#dd-vorschau');
  const viewport = surface ? surface.getBoundingClientRect() : {top:0,bottom:innerHeight};
  return box.bottom > Math.max(0, viewport.top) && box.top < Math.min(innerHeight, viewport.bottom);
}
const dwell = 14000;
const progress = spotlight.querySelector('.time-track i');
let remaining = dwell;
let started = null;
let timer;
let barAnimation;
function stopClock() {
  clearTimeout(timer);
  if (started !== null) remaining = Math.max(0, remaining - (performance.now() - started));
  started = null;
  if (barAnimation) barAnimation.cancel();
  progress.style.transform = 'scaleX(' + remaining / dwell + ')';
}
function showSlide(index, dir) {
  stopClock(); remaining = dwell;
  if (index === selected) return;
  dir = dir || (index > selected ? 1 : -1);
  const previous = slides[selected];
  selected = index;
  picker.value = String(index);
  document.getElementById('offer-count').textContent = (index + 1) + ' / ' + slides.length;
  const current = slides[index];
  for (const slide of slides) {
    for (const animation of slide.getAnimations()) animation.cancel();
    slide.hidden = slide !== current;
    slide.inert = slide !== current;
    slide.style.zIndex = '';
  }
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  if (reducedMotion.matches) return;
  const timing = { duration: 1650, easing: 'cubic-bezier(.22,.75,.22,1)' };
  previous.hidden = false;
  previous.inert = true;
  previous.animate([{transform:'translateX(0)'},{transform:'translateX('+(-dir*100)+'%)'}],timing)
    .addEventListener('finish', () => { if (previous !== slides[selected]) previous.hidden = true; }, {once:true});
  current.style.zIndex='1';
  current.animate([{transform:'translateX('+(dir*100)+'%)'},{transform:'translateX(0)'}],timing);
}
for (const link of document.querySelectorAll('[data-offer]')) {
  link.addEventListener('click', () => { showSlide(Number(link.dataset.offer)); scheduleSpotlight(); });
}
let swipeStart = null;
const stage = spotlight.querySelector('.spot-stage');
stage.addEventListener('touchstart', event => { const t=event.touches[0]; swipeStart=[t.clientX,t.clientY]; },{passive:true});
stage.addEventListener('touchcancel', () => { swipeStart=null; });
stage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const t=event.changedTouches[0], dx=t.clientX-swipeStart[0], dy=t.clientY-swipeStart[1];
  swipeStart=null;
  if (Math.abs(dx)<45 || Math.abs(dy)>Math.abs(dx)*.65) return;
  showSlide((selected+(dx<0?1:-1)+slides.length)%slides.length, dx<0?1:-1);
  scheduleSpotlight();
},{passive:true});
function scheduleSpotlight() {
  cycle.textContent = paused ? T.start : T.pause;
  cycle.setAttribute('aria-label', paused ? T.startLabel : T.pauseLabel);
  if (paused || document.hidden || !offerInView() || stage.contains(document.activeElement)) {
    stopClock();
    return;
  }
  if (started !== null) return;
  started = performance.now();
  barAnimation = progress.animate([{transform:'scaleX('+remaining/dwell+')'},{transform:'scaleX(0)'}],{duration:remaining,fill:'forwards',easing:'linear'});
  timer = setTimeout(() => {
    showSlide((selected+1)%slides.length, 1);
    scheduleSpotlight();
  },remaining);
}
choices.forEach((button, index) => button.addEventListener('click', () => {
  showSlide(index);
  scheduleSpotlight();
}));
cycle.addEventListener('click', () => { paused = !paused; scheduleSpotlight(); });
stage.addEventListener('focusin', scheduleSpotlight);
stage.addEventListener('focusout', () => setTimeout(scheduleSpotlight, 0));
reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; scheduleSpotlight(); });
document.addEventListener('visibilitychange', scheduleSpotlight);
let visibilityFrame;
function checkClockOnScroll() {
  if (visibilityFrame) return;
  visibilityFrame = requestAnimationFrame(() => { visibilityFrame=0; scheduleSpotlight(); });
}
document.addEventListener('scroll', checkClockOnScroll, {capture:true, passive:true});
window.addEventListener('resize', checkClockOnScroll);
for (const link of document.querySelectorAll('a[href="#angebote"]')) {
  link.addEventListener('click', () => setTimeout(scheduleSpotlight, 0));
}
scheduleSpotlight();
function routeToOffer(){
 const match=/^#angebot-([0-9]+)$/.exec(location.hash);
 if(match){spotlight.scrollIntoView();showSlide(Number(match[1]));scheduleSpotlight();}
}
window.addEventListener('hashchange',routeToOffer);
routeToOffer();

let jumpFrame, jumpDelay;
function cancelAlignment(){cancelAnimationFrame(jumpFrame);clearTimeout(jumpDelay);header.classList.remove('anchor-visible')}
for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,cancelAlignment,{passive:true});
function alignSection(section){
 cancelAlignment();
 const surface=document.getElementById('dd-vorschau');
 const scroller=surface||window;
 const target=section.matches('section') ? section.querySelector('.eyebrow,h1,h2')||section : section;
 header.classList.add('anchor-visible');
 function position(){
  const top=(surface?surface.getBoundingClientRect().top:0)+header.offsetHeight+6;
  scroller.scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'});
 }
 jumpFrame=requestAnimationFrame(position);jumpDelay=setTimeout(position,1000);
}
function alignHash(hash){
 const offer=/^#angebot-(\d+)$/.test(hash);
 const target=offer?spotlight:document.getElementById(hash.slice(1));
 if(target && hash!=='#anfang')alignSection(target);
}
document.addEventListener('click',event=>{
 const anchor=event.target.closest('a[href^="#"]');
 if(anchor&&anchor.hash)requestAnimationFrame(()=>alignHash(anchor.hash));
});
window.addEventListener('hashchange',()=>alignHash(location.hash));
window.addEventListener('load',()=>alignHash(location.hash));

const changeField=document.getElementById('feld-veraenderung');
const methodPanel=document.getElementById('bestandsanalyse');
const curvePanel=document.getElementById('change-curve');
function methodView(open,focus){
 changeField.open=true;showServiceArt();methodPanel.hidden=!open;curvePanel.hidden=open;const switcher=changeField.querySelector('.view-method');switcher.textContent=open?T.curve:T.method;switcher.setAttribute('aria-expanded',String(open));
 if(!reducedMotion.matches){const visible=open?methodPanel:curvePanel;visible.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],{duration:980,easing:'cubic-bezier(.25,.05,.22,1)'});}
 setTimeout(refreshOrbitVisibility,40);if(focus){const target=open?methodPanel:changeField.querySelector('.view-method');target.focus({preventScroll:true});alignSection(target);}
}
document.querySelectorAll('.view-method').forEach(button=>button.addEventListener('click',()=>methodView(methodPanel.hidden,true)));

document.querySelectorAll('a[href="#bestandsanalyse"]').forEach(a=>a.addEventListener('click',()=>methodView(true,false)));
function routeMethod(){if(location.hash==='#bestandsanalyse'){methodView(true,false);requestAnimationFrame(()=>alignSection(methodPanel));}}
window.addEventListener('hashchange',routeMethod);routeMethod();

let phaseIndex=0,orbitVisible=false,phasePlaying=!reducedMotion.matches;
const phasePlay=methodPanel.querySelector('.phase-play');
const dwellPhase=10000;
let phaseElapsed=0, phaseStarted=null, phaseFrame;
function clockPhase(){cancelAnimationFrame(phaseFrame);
 if(phaseStarted!==null){phaseElapsed+=performance.now()-phaseStarted;phaseStarted=null}
 const bar=methodPanel.querySelector('.phase-progress i');
 function paint(now){const time=phaseElapsed+(phaseStarted===null?0:now-phaseStarted);bar.style.transform='scaleX('+Math.max(0,1-time/dwellPhase)+')';
 if(phaseStarted!==null){if(time>=dwellPhase){phaseStarted=null;pickPhase(phaseIndex+1,false)}else phaseFrame=requestAnimationFrame(paint)}}
 phasePlay.setAttribute('aria-label',phasePlaying?T.autoPause:T.autoStart);phasePlay.innerHTML=phasePlaying?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14m8-14v14"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m7 4 12 8-12 8Z" fill="currentColor" stroke="none"/></svg>';if(phasePlaying&&orbitVisible&&!methodPanel.hidden&&changeField.open&&!document.hidden)phaseStarted=performance.now();paint(performance.now());}
function pickPhase(index,manual){
 const notes=[...methodPanel.querySelectorAll('.phase-note')];
 phaseIndex=(index+notes.length)%notes.length;if(manual)phasePlaying=false;
 const scene=methodPanel.querySelector('.orbit-landscape');scene.src=notes[phaseIndex].querySelector('img').src;
 if(!reducedMotion.matches)scene.animate([{opacity:.42},{opacity:1}],{duration:900});
 methodPanel.querySelector('.method-orbit b').textContent=(phaseIndex+1)+' / '+notes.length+' · '+notes[phaseIndex].querySelector('h3').textContent; phaseElapsed=0;phaseStarted=null;notes.forEach((note,j)=>note.hidden=j!==phaseIndex);
 if(!reducedMotion.matches)notes[phaseIndex].animate([{opacity:.15,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:720});
 clockPhase();
}

methodPanel.querySelector('.phase-prev').onclick=()=>pickPhase(phaseIndex-1,true);
methodPanel.querySelector('.phase-next').onclick=()=>pickPhase(phaseIndex+1,true);
phasePlay.onclick=()=>{phasePlaying=!phasePlaying;clockPhase()};
new IntersectionObserver(entries=>{orbitVisible=entries[0].isIntersecting;clockPhase()},{root:methodPanel.closest('#dd-vorschau')}).observe(methodPanel);
function refreshOrbitVisibility(){const box=methodPanel.getBoundingClientRect();const surface=methodPanel.closest('#dd-vorschau');const bounds=surface?surface.getBoundingClientRect():{top:0,bottom:innerHeight};orbitVisible=box.height>0&&box.bottom>bounds.top&&box.top<bounds.bottom;clockPhase();}
changeField.addEventListener('toggle',clockPhase);document.addEventListener('visibilitychange',clockPhase);

document.querySelectorAll('[data-step-offer]').forEach(btn=>btn.addEventListener('click',()=>{
 showSlide((selected+Number(btn.dataset.stepOffer)+slides.length)%slides.length, Number(btn.dataset.stepOffer));scheduleSpotlight();
}));

const siteFooter=document.querySelector('.footer');
let footSeen=false;const footObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)footSeen=true;else if(footSeen&&entry.boundingClientRect.top>0){siteFooter.querySelectorAll('details[open]').forEach(item=>item.open=false);}}},{root:siteFooter.closest('#dd-vorschau')});
footObserver.observe(siteFooter);

const menuToggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
  document.body.classList.toggle('menu-open', open);
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
document.querySelectorAll('#hauptnav a').forEach(link => link.addEventListener('click', () => setMenu(false)));

const languageMenus = [...document.querySelectorAll('.lang')];
document.addEventListener('click', event => {
  for (const menu of languageMenus) if (!menu.contains(event.target)) menu.open = false;
  if (!event.target.closest('#hauptnav, .menu-toggle')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  languageMenus.forEach(menu => { menu.open = false; });
  setMenu(false);
});

new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('past-hero', !entry.isIntersecting);
  if (entry.isIntersecting) document.querySelector('.lang-float').open = false;
}).observe(document.querySelector('.hook'));

const faqInput = document.getElementById('faq-q');
const faqDrop = document.querySelector('.faq-drop');
const faqItems = [...faqDrop.querySelectorAll('.faq-list details')];
const faqSummary = faqDrop.querySelector('summary');
const faqNone = faqDrop.querySelector('.faq-none');
function filterFaq() {
  const words = faqInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const item of faqItems) {
    const match = words.every(word => item.textContent.toLowerCase().includes(word));
    item.hidden = !match;
    if (match) hits++;
  }
  faqNone.hidden = hits > 0;
  faqSummary.firstChild.textContent = words.length ? T.faqHits(hits) + ' ' : T.faqAll + ' ';
  faqSummary.querySelector('.faq-count').hidden = words.length > 0;
  if (words.length) faqDrop.open = true;
  if (hits === 1) faqItems.find(item => !item.hidden).open = true;
}
faqInput.addEventListener('input', filterFaq);
for (const chip of document.querySelectorAll('.faq-chips button')) {
  chip.addEventListener('click', () => { faqInput.value = chip.dataset.q; filterFaq(); });
}
const faqSide = document.querySelector('.faq-side');
function centerFaqSide() {
  if (faqDrop.open) return;
  faqSide.style.marginTop = '';
  const twoCols = getComputedStyle(faqSide.parentElement).gridTemplateColumns.split(' ').length > 1;
  const free = faqSide.parentElement.firstElementChild.offsetHeight - faqSide.offsetHeight;
  if (twoCols && free > 0) faqSide.style.marginTop = free / 2 + 'px';
}
centerFaqSide();
addEventListener('resize', centerFaqSide);
addEventListener('load', centerFaqSide);

document.querySelectorAll('.cal-day').forEach(day => { day.textContent = new Date().getDate(); });
document.querySelectorAll('.cal-month').forEach(month => {
  month.textContent = new Date().toLocaleString(document.documentElement.lang, { month: 'short' }).replace('.', '').slice(0, 3).toUpperCase();
});

const refList = document.getElementById('ref-list');
const refMore = document.querySelector('.ref-more');
if (refList && refMore) {
  let refsOpen = false;
  const collapseRefs = () => {
    const cards = [...refList.children];
    const listTop = refList.getBoundingClientRect().top;
    const firstTop = cards[0].getBoundingClientRect().top;
    const next = cards.find(card => card.getBoundingClientRect().top > firstTop + 1);
    if (!next) return false;
    const nextTop = next.getBoundingClientRect().top;
    for (const card of cards) {
      const peek = card.getBoundingClientRect().top >= nextTop - 1;
      card.classList.toggle('ref-peek', peek);
      card.inert = peek;
    }
    refList.style.height = nextTop - listTop + next.offsetHeight / 2 + 'px';
    return true;
  };
  if (collapseRefs()) {
    refList.classList.add('is-collapsed');
    refMore.hidden = false;
    addEventListener('resize', () => { if (!refsOpen) collapseRefs(); });
    refList.addEventListener('transitionend', event => {
      if (event.target === refList && event.propertyName === 'height' && refsOpen) refList.style.height = 'auto';
    });
    refMore.addEventListener('click', () => {
      refsOpen = !refsOpen;
      refMore.setAttribute('aria-expanded', String(refsOpen));
      refMore.textContent = refsOpen ? T.refLess : T.refMore;
      refList.style.height = refList.scrollHeight + 'px';
      if (refsOpen) {
        refList.classList.remove('is-collapsed');
        for (const card of refList.children) card.inert = false;
      } else {
        refList.offsetHeight;
        refList.classList.add('is-collapsed');
        collapseRefs();
      }
    });
  }
}

const feedback = document.getElementById('feedback');
if (feedback) {
  const F = document.documentElement.lang === 'en' ? {
    locale: 'en-GB', time: t => t, of5: n => n + ' out of 5 stars',
    subject: 'Feedback for Deep Dive Consulting', greeting: 'Hello Mr Hellmich,', intro: 'here is my feedback:',
    rating: 'Rating: ', date: 'Date and time: ', closing: 'Kind regards'
  } : {
    locale: 'de-DE', time: t => t + ' Uhr', of5: n => n + ' von 5 Sternen',
    subject: 'Feedback für Deep Dive Consulting', greeting: 'Guten Tag Herr Hellmich,', intro: 'hier ist mein Feedback:',
    rating: 'Bewertung: ', date: 'Datum und Uhrzeit: ', closing: 'Freundliche Grüße'
  };
  const list = feedback.querySelector('.fb-list');
  const starText = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  // "2027-01-20T14:30" -> "20. Januar 2027, 14:30 Uhr"
  const stamp = when => {
    const [d, t] = when.split('T');
    const day = new Date(d + 'T12:00:00').toLocaleDateString(F.locale, { day: 'numeric', month: 'long', year: 'numeric' });
    return t ? day + ', ' + F.time(t.slice(0, 5)) : day;
  };

  // Published feedback lives in feedback.json (added after review), newest first.
  // Without entries the form stays centred; with entries it moves left and the list appears on the right.
  fetch('feedback.json').then(r => r.ok ? r.json() : []).then(data => {
    const items = data.filter(item => item && item.name && item.text && item.stars >= 1 && item.stars <= 5 && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(item.date))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (!items.length) return;
    list.replaceChildren(...items.map((item, i) => {
      const li = document.createElement('li');
      li.className = 'fb-card';
      li.style.setProperty('--i', i);
      const rate = document.createElement('p'); rate.className = 'fb-card-stars'; rate.textContent = starText(item.stars); rate.setAttribute('aria-label', F.of5(item.stars));
      const name = document.createElement('strong'); name.textContent = item.name;
      const text = document.createElement('blockquote'); text.textContent = item.text;
      const when = document.createElement('p'); when.className = 'fb-card-when'; when.textContent = stamp(item.date);
      li.append(rate, name, text, when);
      return li;
    }));
    list.hidden = false;
    feedback.classList.add('has-items');
  }).catch(() => {});

  const fbForm = document.getElementById('fb-form');
  const fbResult = document.getElementById('fb-result');
  const fbText = document.getElementById('fb-text');
  // Browsers without field-sizing: let the writing bubble grow with the text.
  if (!CSS.supports('field-sizing', 'content')) fbText.addEventListener('input', () => { fbText.style.height = 'auto'; fbText.style.height = fbText.scrollHeight + 'px'; });
  fbForm.addEventListener('input', event => { fbResult.hidden = true; event.target.closest('.fb-missing')?.classList.remove('fb-missing'); fbForm.querySelector('.fb-write:has(#fb-text:not(:placeholder-shown))')?.classList.remove('fb-missing'); });
  fbForm.addEventListener('submit', event => {
    event.preventDefault();
    const rating = +(fbForm.querySelector('input[name="fb-rating"]:checked')?.value || 0);
    const name = document.getElementById('fb-name').value.trim();
    const text = fbText.value.trim();
    // Missing parts get a gentle marker instead of an error message.
    const missing = [[!rating, fbForm.querySelector('.fb-rate')], [!name, document.getElementById('fb-name')], [!text, fbForm.querySelector('.fb-write')]];
    for (const [isMissing, el] of missing) el.classList.toggle('fb-missing', isMissing);
    if (missing.some(([isMissing]) => isMissing)) {
      (rating ? (name ? fbText : document.getElementById('fb-name')) : fbForm.querySelector('input[name="fb-rating"]')).focus();
      return;
    }
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    const iso = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
    const body = [F.greeting, '', F.intro, '', F.rating + starText(rating) + ' (' + F.of5(rating) + ')', F.date + stamp(iso), '', text, '', F.closing, name, '', '[' + iso + ']'].join('\r\n');
    document.getElementById('fb-draft').value = body;
    const link = document.getElementById('fb-mail-link');
    link.href = 'mailto:hallo@deepdive-consulting.de?subject=' + encodeURIComponent(F.subject) + '&body=' + encodeURIComponent(body);
    fbResult.hidden = false;
    location.href = link.href;
  });
}

(()=>{
 const hook=document.querySelector('.hook');
 if(!hook)return;
 const slides=[...hook.querySelectorAll('.hook-slide')],dots=[...hook.querySelectorAll('.hook-dot')],play=hook.querySelector('.hook-play');
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 let cur=0,playing=!still.matches,inView=true,hold=false;
 function state(){
  const run=playing&&inView&&!hold&&!document.hidden;
  hook.classList.toggle('is-paused',!run);
  play.setAttribute('aria-pressed',String(!playing));
  play.setAttribute('aria-label',playing?play.dataset.pause:play.dataset.play);
 }
 function go(i,dir){
  i=(i+slides.length)%slides.length;
  if(i===cur)return;
  dir=dir||(i>cur?1:-1);
  const prev=slides[cur],next=slides[i];
  cur=i;
  for(const s of slides){
   s.getAnimations().forEach(a=>a.cancel());
   s.classList.remove('is-leaving');
   const on=s===next;
   s.classList.toggle('is-on',on);
   s.inert=!on;
   s.setAttribute('aria-hidden',String(!on));
  }
  dots.forEach((d,k)=>d.setAttribute('aria-current',String(k===i)));
  if(still.matches)return;
  const t={duration:950,easing:'cubic-bezier(.22,.75,.22,1)'};
  prev.classList.add('is-leaving');
  prev.animate([{transform:'translateX(0)'},{transform:'translateX('+(-dir*100)+'%)'}],t).onfinish=()=>prev.classList.remove('is-leaving');
  next.animate([{transform:'translateX('+(dir*100)+'%)'},{transform:'translateX(0)'}],t);
 }
 /* the active dot's fill animation is the clock: it pauses with .is-paused and advances on its end */
 hook.addEventListener('animationend',e=>{if(e.target.closest('.hook-dot')&&playing&&!still.matches)go(cur+1,1);});
 dots.forEach((d,k)=>d.addEventListener('click',()=>go(k)));
 hook.querySelectorAll('[data-hook-step]').forEach(b=>b.addEventListener('click',()=>go(cur+Number(b.dataset.hookStep),Number(b.dataset.hookStep))));
 play.addEventListener('click',()=>{playing=!playing;state();});
 hook.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hold=true;state();}});
 hook.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hold=false;state();}});
 hook.addEventListener('focusin',()=>{hold=true;state();});
 hook.addEventListener('focusout',e=>{if(!hook.contains(e.relatedTarget)){hold=false;state();}});
 document.addEventListener('visibilitychange',state);
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;state();}).observe(hook);
 let start=null;
 const track=hook.querySelector('.hook-track');
 track.addEventListener('touchstart',e=>{const t=e.touches[0];start=[t.clientX,t.clientY];},{passive:true});
 track.addEventListener('touchcancel',()=>{start=null;});
 track.addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];
  start=null;
  if(Math.abs(dx)<45||Math.abs(dy)>Math.abs(dx)*.65)return;
  go(cur+(dx<0?1:-1),dx<0?1:-1);
 },{passive:true});
 state();
})();
(()=>{
const marks=[...document.querySelectorAll('button.ai-mark')];
if(!marks.length)return;
const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
const pct=(v,free)=>v.endsWith('%')?free*parseFloat(v)/100:parseFloat(v)||0;
function tone(m){
  const img=m.parentElement.querySelector(':scope>img,:scope>picture>img');
  if(!img||!img.naturalWidth)return;
  const ir=img.getBoundingClientRect(),mr=m.getBoundingClientRect();
  if(!ir.width||!ir.height)return;
  const s=Math.max(ir.width/img.naturalWidth,ir.height/img.naturalHeight);
  const pos=getComputedStyle(img).objectPosition.split(' ');
  const ox=pct(pos[0]||'50%',ir.width-img.naturalWidth*s),oy=pct(pos[1]||'50%',ir.height-img.naturalHeight*s);
  const x0=mr.right-150-ir.left,y0=mr.top-4-ir.top,w=150,h=mr.height+8;
  cv.width=24;cv.height=6;
  try{
    cx.drawImage(img,(x0-ox)/s,(y0-oy)/s,w/s,h/s,0,0,24,6);
    const d=cx.getImageData(0,0,24,6).data;let l=0;
    for(let i=0;i<d.length;i+=4)l+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];
    const dark=l/(d.length/4)<140;
    m.classList.toggle('is-dark',dark);
    m.querySelector('img').src=dark?'ki-symbol-dunkel.svg':'ki-symbol.svg';
  }catch(e){}
}
function close(m){m.classList.remove('is-open');m.setAttribute('aria-expanded','false');clearTimeout(m._t)}
for(const m of marks){
  const img=m.parentElement.querySelector(':scope>img,:scope>picture>img');
  if(img&&!img.complete)img.addEventListener('load',()=>tone(m),{once:true});else tone(m);
  m.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    if(m.classList.contains('is-open')){
      close(m);
      if(location.hash==='#ki'){showInformation('#ki');document.getElementById('ki')?.scrollIntoView({behavior:'smooth',block:'center'})}
      else location.hash='#ki';
      return;
    }
    marks.forEach(close);
    m.classList.add('is-open');m.setAttribute('aria-expanded','true');
    m._t=setTimeout(()=>close(m),3000);
  });
}
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>marks.forEach(tone),250)});
})();
