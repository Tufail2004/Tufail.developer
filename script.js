const header = document.querySelector('header');
const nav = document.querySelector('nav');
const menu = document.querySelector('#menu');
const themeButton = document.querySelector('#theme-toggle');
const themes = document.querySelector('#themes');

function closeMenus() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', false);
  themes.hidden = true;
  themeButton.setAttribute('aria-expanded', false);
}

menu.addEventListener('click', () => {
  const wasOpen = nav.classList.contains('open');
  closeMenus();
  if (wasOpen) return;

  nav.classList.add('open');
  menu.setAttribute('aria-expanded', true);
  nav.querySelector('a').focus();
});

themeButton.addEventListener('click', () => {
  const wasOpen = !themes.hidden;
  closeMenus();
  if (wasOpen) return;

  themes.hidden = false;
  themeButton.setAttribute('aria-expanded', true);
  themes.querySelector('[aria-pressed=true]').focus();
});

matchMedia('(min-width: 951px)').addEventListener('change', closeMenus);
document.addEventListener('click', event => {
  if (!event.target.closest('#menu, .theme')) closeMenus();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav, #menu, .theme')) closeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!themes.hidden) themeButton.focus();
  if (nav.classList.contains('open')) menu.focus();
  closeMenus();
});

function updateTheme() {
  const theme = root.dataset.theme;
  themeButton.setAttribute('aria-label', `Change theme (current: ${theme})`);
  for (const option of themes.children) {
    const selected = option.dataset.theme === theme;
    option.setAttribute('aria-pressed', selected);
    if (selected) themeButton.replaceChildren(option.querySelector('svg').cloneNode(true));
  }
}

for (const option of themes.children) {
  option.addEventListener('click', () => {
    const theme = option.dataset.theme;
    applyTheme(theme);
    try { localStorage.setItem(themeKey, theme); } catch {}
    updateTheme();
    closeMenus();
    themeButton.focus();
  });
}
systemDark.addEventListener('change', () => {
  if (root.dataset.theme === 'system') applyTheme('system');
});
updateTheme();

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function updateNav() {
  header.classList.toggle('scrolled', scrollY > 12);
  const height = header.offsetHeight;
  const atBottom = scrollY + innerHeight >= root.scrollHeight - 2;
  let current;

  if (atBottom) {
    // Two sections can share the last scroll position.
    const index = links.findIndex(link => link.hash === location.hash);
    current = index >= 0 && sections[index].getBoundingClientRect().top >= height - 1
      ? index : links.length - 1;
  } else {
    const limit = height + innerHeight / 4;
    current = sections.findLastIndex(section => section.getBoundingClientRect().top <= limit);
  }

  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
window.addEventListener('hashchange', updateNav);
updateNav();

const projects = document.querySelectorAll('article');
const filters = document.querySelectorAll('.filters button');
const results = document.querySelector('#results');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    for (const button of filters) {
      button.setAttribute('aria-pressed', button === filter);
    }

    let count = 0;
    for (const project of projects) {
      const categories = project.dataset.category.split(' ');
      project.hidden = category !== 'all' && !categories.includes(category);
      if (!project.hidden) count++;
    }
    results.textContent = `Showing ${count} project${count === 1 ? '' : 's'}`;
    updateNav();
  });
}

const dialog = document.querySelector('dialog');
const content = document.querySelector('#project-content');

function showProject(project) {
  const image = project.querySelector('img').cloneNode();
  image.loading = 'eager';
  const info = project.querySelector('.info').cloneNode(true);
  info.querySelector('h3').id = 'project-title';
  info.querySelector('.detail').hidden = false;
  info.querySelector('button').remove();
  content.replaceChildren(image, info);
  dialog.showModal();
  dialog.scrollTop = 0;
}

for (const project of projects) {
  for (const button of project.querySelectorAll('button')) {
    button.addEventListener('click', () => showProject(project));
  }
}
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const resume = document.querySelector('[data-resume]');
const toast = document.querySelector('#resume-toast');
let resumeTimer;

resume.addEventListener('click', () => {
  const path = resume.dataset.resume.trim();
  if (path) {
    const link = document.createElement('a');
    link.href = path;
    link.download = '';
    link.click();
    return;
  }

  clearTimeout(resumeTimer);
  toast.textContent = 'Resume will be available soon.';
  resumeTimer = setTimeout(() => { toast.textContent = ''; }, 3000);
});

const email = document.querySelector('#contact a[href^="mailto:"]');
const copy = document.querySelector('#copy');
const label = copy.querySelector('span');
const statusText = document.querySelector('#copy-status');
let copyTimer;

function resetCopy() {
  statusText.textContent = '';
  copy.classList.remove('copied');
  label.textContent = 'Copy email';
}

copy.addEventListener('click', async () => {
  clearTimeout(copyTimer);
  resetCopy();
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copy.classList.add('copied');
    label.textContent = 'Copied!';
    copyTimer = setTimeout(resetCopy, 2000);
  } catch {
    window.getSelection().selectAllChildren(email);
    statusText.textContent = 'Email selected. Use your device’s Copy command.';
    copyTimer = setTimeout(resetCopy, 4500);
  }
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
