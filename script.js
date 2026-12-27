const header = document.querySelector('header');
const nav = document.querySelector('#navigation');
const menuButton = document.querySelector('#menu');
const themeButton = document.querySelector('#theme-toggle');
const themes = document.querySelector('#themes');
const desktop = matchMedia('(min-width: 951px)');

function closeMenus() {
  menuButton.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
  themes.hidden = true;
  themeButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  closeMenus();
  if (open) {
    menuButton.setAttribute('aria-expanded', 'true');
    nav.classList.add('open');
    nav.querySelector('a').focus();
  }
});
themeButton.addEventListener('click', () => {
  const open = themes.hidden;
  closeMenus();
  if (open) {
    themes.hidden = false;
    themeButton.setAttribute('aria-expanded', 'true');
    themes.querySelector('[aria-pressed=true]').focus();
  }
});
desktop.addEventListener('change', closeMenus);
document.addEventListener('click', event => {
  if (!event.target.closest('#menu, #theme-toggle, #themes')) closeMenus();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest("#navigation, #menu, #themes, #theme-toggle")) closeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!themes.hidden) themeButton.focus();
  if (nav.classList.contains('open')) menuButton.focus();
  closeMenus();
});

function syncThemeControls() {
  const theme = document.documentElement.dataset.theme;
  themeButton.setAttribute('aria-label', `Change theme (current: ${theme})`);
  for (const option of themes.children) {
    const selected = option.dataset.theme === theme;
    option.setAttribute('aria-pressed', String(selected));
    if (selected) themeButton.replaceChildren(option.querySelector('svg').cloneNode(true));
  }
}
themes.addEventListener('click', event => {
  const option = event.target.closest('button');
  if (!option) return;
  applyTheme(option.dataset.theme);
  try { localStorage.setItem(themeKey, option.dataset.theme); } catch { /* Use this tab only. */ }
  syncThemeControls();
  closeMenus();
  themeButton.focus();
});
systemDark.addEventListener('change', () => {
  if (document.documentElement.dataset.theme === 'system') applyTheme('system');
});
syncThemeControls();

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateNavigation() {
  header.classList.toggle('scrolled', scrollY > 12);
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = header.offsetHeight + innerHeight * .25;
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  if (atEnd) {
    // On tall screens the final two anchors can share the same scroll position.
    const target = links.findIndex(link => link.hash === location.hash);
    current = target >= 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight - 1
      ? target : links.length - 1;
  }
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
window.addEventListener('hashchange', updateNavigation);
updateNavigation();

const projects = document.querySelector('.projects');
const filters = document.querySelector('.filters');
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button === selected));
  const filter = selected.dataset.filter;
  let count = 0;
  for (const project of projects.children) {
    project.hidden = filter !== 'all' && !project.dataset.category.split(' ').includes(filter);
    if (!project.hidden) count++;
  }
  document.querySelector('#results').textContent = `Showing ${count} project${count === 1 ? '' : 's'}`;
  updateNavigation();
});

const dialog = document.querySelector('dialog');
const content = document.querySelector('#project-content');
projects.addEventListener('click', event => {
  const trigger = event.target.closest('button');
  if (!trigger) return;
  const project = trigger.closest('article');
  const image = project.querySelector('img').cloneNode();
  image.loading = 'eager';
  const body = project.querySelector('.project-body').cloneNode(true);
  body.querySelector('h3').id = 'project-title';
  body.querySelector('.detail').hidden = false;
  body.querySelector('button').remove();
  content.replaceChildren(image, body);
  dialog.showModal();
  dialog.scrollTop = 0;
});
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const resumeButton = document.querySelector('[data-resume]');
const resumeToast = document.querySelector('#resume-toast');
let resumeTimer;
resumeButton.addEventListener('click', () => {
  // Set data-resume in index.html to the PDF path once the file is back.
  const path = resumeButton.dataset.resume.trim();
  if (path) {
    const link = document.createElement('a');
    link.href = path;
    link.download = '';
    link.click();
    return;
  }
  clearTimeout(resumeTimer);
  resumeToast.textContent = 'Resume will be available soon.';
  resumeTimer = setTimeout(() => { resumeToast.textContent = ''; }, 3000);
});

const email = document.querySelector('#contact a[href^="mailto:"]');
const copyStatus = document.querySelector('#copy-status');
let statusTimer;
const copyButton = document.querySelector('#copy');
const copyLabel = copyButton.querySelector('span');
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copyStatus.textContent = '';
    copyButton.classList.add('copied');
    copyLabel.textContent = 'Copied!';
  } catch {
    copyButton.classList.remove('copied');
    copyLabel.textContent = 'Copy email';
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Email selected. Use your device’s Copy command.';
  }
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    copyStatus.textContent = '';
    copyButton.classList.remove('copied');
    copyLabel.textContent = 'Copy email';
  }, copyStatus.textContent ? 4500 : 2000);
});
document.querySelector('#year').textContent = new Date().getFullYear();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
