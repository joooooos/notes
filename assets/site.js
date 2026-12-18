const theme = document.querySelector('#theme');
if (theme) {
  const syncTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', dark ? '切换浅色阅读' : '切换深色阅读');
  };
  syncTheme();
  theme.hidden = false;
  theme.addEventListener('click', () => {
    const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem('forma-notes-theme', value); } catch {}
    syncTheme();
  });
}

const contents = document.querySelector('#contents');
const narrow = matchMedia('(max-width:800px)');
if (contents) {
  const setContents = () => { contents.open = !narrow.matches; };
  setContents();
  narrow.addEventListener('change', setContents);
  contents.addEventListener('click', event => {
    if (narrow.matches && event.target.closest('a')) contents.open = false;
  });
}

for (const comparison of document.querySelectorAll('.cover-comparison')) {
  const frames = [...comparison.querySelectorAll('[data-frame]')];
  const controls = comparison.querySelector('.cover-switch');
  const buttons = [...controls.querySelectorAll('button')];
  function select(index) {
    frames.forEach((frame, i) => { frame.hidden = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  select(Number(comparison.dataset.selected));
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (button) select(Number(button.dataset.view));
  });
}

const sections = [...document.querySelectorAll('.chapter h2')];
const links = [...document.querySelectorAll('#contents a[href^="#section-"]')];
const progress = document.querySelector('#progress');
let framePending = false;
function updateReading() {
  framePending = false;
  const total = document.documentElement.scrollHeight - innerHeight;
  if (progress) progress.style.width = `${total > 0 ? Math.max(0, Math.min(100, scrollY / total * 100)) : 0}%`;
  let active = -1;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 150) active = index;
  });
  links.forEach((link, index) => {
    link.classList.toggle('active', index === active);
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleReading() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(updateReading);
  }
}
addEventListener('scroll', scheduleReading, {passive:true});
addEventListener('resize', scheduleReading);
addEventListener('load', scheduleReading);
updateReading();
