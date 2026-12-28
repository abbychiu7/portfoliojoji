const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// leave a page softly; the portrait stays put between Home and About
const withPortrait = p => /(^|\/)(index\.html|about\.html)?$/.test(p);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href$=".html"]');
  if (!a || calm || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  if (a.pathname === location.pathname) return;
  document.body.classList.add('leave');
  if (!(withPortrait(a.pathname) && $('.portrait'))) document.body.classList.add('away');
  setTimeout(() => { location.href = a.href; }, 400);
});
addEventListener('pageshow', () => document.body.classList.remove('leave', 'away'));

// songs: one cover in front, one waiting on each side
const covers = $$('.covers li');
if (covers.length) {
  const audio = $('audio'), root = $('.songs'), now = $('.now'), n = covers.length;
  let at = 0;
  const label = () => { now.querySelector('h2').textContent = covers[at].dataset.title; now.querySelector('p').textContent = covers[at].dataset.from; };
  const place = () => covers.forEach((c, i) => {
    let d = (i - at + n) % n; if (d > n / 2) d -= n;
    const near = Math.abs(d);
    c.style.setProperty('--x', d); c.style.setProperty('--z', near ? .8 : 1); c.style.setProperty('--o', near > 1 ? 0 : near ? .32 : 1);
    c.style.zIndex = 3 - near; c.inert = near > 1;
  });
  const stop = () => { audio.pause(); root.classList.remove('playing'); $('.play').setAttribute('aria-label', 'Play'); };
  const go = i => {
    if (i === at) return;
    at = (i + n) % n; stop(); audio.removeAttribute('src'); place();
    now.classList.add('swap'); setTimeout(() => { label(); now.classList.remove('swap'); }, calm ? 0 : 380);
  };
  label(); place();
  $('.next').onclick = () => go(at + 1);
  $('.prev').onclick = () => go(at - 1);
  covers.forEach((c, i) => { c.querySelector('button').onclick = () => i === at ? $('.play').click() : go(i); });
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); });
  $('.play').onclick = () => {
    if (!audio.paused) return stop();
    if (!audio.getAttribute('src')) audio.src = covers[at].dataset.src;
    audio.play().then(() => { root.classList.add('playing'); $('.play').setAttribute('aria-label', 'Pause'); }).catch(stop);
  };
  audio.ontimeupdate = () => { $('.track i').style.transform = `scaleX(${audio.currentTime / audio.duration || 0})`; };
  audio.onended = () => go(at + 1);
}

// videos: pick a title, press play on the video itself
const picks = $$('.list button');
if (picks.length) {
  const video = $('video');
  const pick = b => { picks.forEach(p => p.toggleAttribute('aria-current', p === b)); video.poster = b.dataset.poster; video.src = b.dataset.src; };
  picks.forEach(b => { b.onclick = () => { pick(b); video.play().catch(() => {}); }; });
  pick(picks[0]);
}
