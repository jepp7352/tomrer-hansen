// Siden virker også uden denne fil. Her ligger kun menu, hus og formular.

// ---------- BILLEDER ----------
// Når toppen er vist, hentes resten af sidens billeder i baggrunden,
// så de er klar, før man ruller ned. Springes over, hvis man har slået databesparelse til.
function hentResten() {
  if (navigator.connection?.saveData) return;
  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    img.fetchPriority = 'low';
    img.loading = 'eager';
  });
}
if (document.readyState === 'complete') hentResten();
else addEventListener('load', hentResten);

// ---------- MENU PÅ MOBIL ----------
const menuknap = document.querySelector('.menuknap');
const menu = document.getElementById('menu');
const top_ = document.querySelector('.top');

function skiftMenu(aaben) {
  menuknap.setAttribute('aria-expanded', aaben);
  menuknap.textContent = aaben ? 'Luk' : 'Menu';
  menu.classList.toggle('er-aaben', aaben);
  document.body.classList.toggle('laast', aaben);
  // Alt andet end toppen kan ikke nås, mens menuen er åben
  document.querySelectorAll('main, footer, .oeveside, .spring').forEach(del => { del.inert = aaben; });
  if (aaben) menu.style.setProperty('--menutop', top_.getBoundingClientRect().bottom + 'px');
}
menuknap.addEventListener('click', () => skiftMenu(menuknap.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) skiftMenu(false); });
matchMedia('(min-width: 64rem)').addEventListener('change', () => skiftMenu(false));

// Undermenuen "Ydelser"
const fold = document.querySelector('.fold');
fold.addEventListener('click', () => fold.setAttribute('aria-expanded', fold.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => { if (!fold.parentElement.contains(e.target)) fold.setAttribute('aria-expanded', false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (menuknap.getAttribute('aria-expanded') === 'true') { skiftMenu(false); menuknap.focus(); }
  else if (fold.getAttribute('aria-expanded') === 'true') { fold.setAttribute('aria-expanded', false); fold.focus(); }
});

// ---------- HUSET ----------
// Peger man på en linje i listen, lyser samme del af huset op, og omvendt.
document.querySelectorAll('.husvalg [data-del]').forEach(link => {
  const par = document.querySelectorAll(`.husvalg [data-del="${link.dataset.del}"]`);
  const vis = til => par.forEach(el => el.classList.toggle('valgt', til));
  link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') vis(true); });
  link.addEventListener('pointerleave', () => vis(false));
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) vis(true); });
  link.addEventListener('blur', () => vis(false));
});
// Stregerne tegnes, første gang huset kommer ind på skærmen.
const hus = document.querySelector('.husvalg .hus');
if (hus && 'IntersectionObserver' in window) {
  hus.classList.add('venter');
  new IntersectionObserver((set, obs) => {
    if (!set[0].isIntersecting) return;
    hus.classList.replace('venter', 'tegnes');
    obs.disconnect();
  }, { threshold: 0.25 }).observe(hus);
}

// ---------- FORMULAR ----------
// DEMO: Der sendes ikke noget. Koblingen til e-mail laves ved lancering.
const formular = document.getElementById('formular');
if (formular) {
  // kontakt.html?opgave=tag vælger "Tag" på forhånd
  const oenske = new URLSearchParams(location.search).get('opgave');
  const valg = formular.elements.opgave;
  if ([...valg.options].some(o => o.value === oenske)) valg.value = oenske;

  const svar = formular.querySelector('.svar');
  const tjek = felt => {
    const ok = felt.value.trim() !== '';
    felt.setAttribute('aria-invalid', !ok);
    document.getElementById(felt.id + '-fejl').textContent = ok ? '' : felt.dataset.fejl;
    return ok;
  };
  const kraevet = [formular.elements.navn, formular.elements.telefon];
  kraevet.forEach(f => f.addEventListener('input', () => { if (f.hasAttribute('aria-invalid')) tjek(f); }));
  formular.addEventListener('submit', e => e.preventDefault());
  formular.querySelector('button').addEventListener('click', () => {
    svar.hidden = true;
    const mangler = kraevet.filter(f => !tjek(f));
    if (mangler.length) { mangler[0].focus(); return; }
    svar.hidden = false;
    svar.textContent = 'Alt er udfyldt, men der er ikke sendt noget. Formularen er ikke koblet til endnu.';
  });
}
