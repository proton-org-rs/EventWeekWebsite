/* =================================================================
   Proton EventWeek 2026 — interaction
   Theme, menu, software dialog, programme index. No libraries.
   ================================================================= */
'use strict';

const THEME_KEY = 'ew-theme';
const root = document.documentElement;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

/* ─── Theme ──────────────────────────────────────────────────────
   data-mode:  system | light | dark   (what the user chose)
   data-theme: light | dark            (what is painted)
   ---------------------------------------------------------------- */
function readMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch (e) { /* storage blocked: fall through */ }
  return 'system';
}

function resolveMode(mode) {
  if (mode === 'system') return prefersDark.matches ? 'dark' : 'light';
  return mode;
}

const MODE_NAME = { system: 'sistemska', light: 'svetla', dark: 'tamna' };
const MODE_NEXT = { system: 'sistemsku', light: 'svetlu', dark: 'tamnu' };
const NEXT_MODE = { system: 'light', light: 'dark', dark: 'system' };

function applyTheme(mode) {
  root.setAttribute('data-mode', mode);
  root.setAttribute('data-theme', resolveMode(mode));

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    const label = `Tema: ${MODE_NAME[mode]}. Aktiviraj za ${MODE_NEXT[NEXT_MODE[mode]]} temu.`;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }
}

let themeMode = readMode();
applyTheme(themeMode);

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  themeMode = NEXT_MODE[themeMode];
  try { localStorage.setItem(THEME_KEY, themeMode); } catch (e) { /* ignore */ }
  applyTheme(themeMode);
});

prefersDark.addEventListener('change', () => {
  if (themeMode === 'system') applyTheme('system');
});

/* ─── Menu (native <details>, works without JavaScript) ───────── */
const menu = document.getElementById('menu');

menu?.addEventListener('click', (e) => {
  if (e.target.closest('a')) menu.open = false;
});

document.addEventListener('click', (e) => {
  if (menu?.open && !e.target.closest('.doc-header')) menu.open = false;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu?.open) {
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }
});

/* ─── Software dialog ──────────────────────────────────────────── */
const SOFTWARE = {
  fusion: { name: 'Autodesk Fusion', note: 'obrazovna licenca', url: 'https://www.autodesk.com/education/edu-software/overview#FSN' },
  godotwin: { name: 'Godot .NET 4.7.2 (Windows)', note: '.NET izdanje', url: 'https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=mono_win64.zip&platform=windows.64' },
  godotlinux: { name: 'Godot .NET 4.7.2 (Linux)', note: '.NET izdanje', url: 'https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=mono_linux_x86_64.zip&platform=linux.64' },
  godotmac: { name: 'Godot .NET 4.7.2 (macOS)', note: '.NET izdanje', url: 'https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=mono_macos.universal.zip&platform=macos.universal' },
  vscode: { name: 'Visual Studio Code', note: 'eksterni editor za C#', url: 'https://code.visualstudio.com/' },
  circuitmaker: { name: 'CircuitMaker', note: 'dizajn štampanih ploča', url: 'https://circuitmaker.com/' },
  virtualbox: { name: 'Oracle VirtualBox', note: 'virtualizacija', url: 'https://www.virtualbox.org/' },
  linux: { name: 'Linux', note: 'VM image', url: 'https://drive.google.com/drive/folders/1-_o9LrvxNH747ZDG5OS3T-5tLGAQ8uC_?usp=sharing' },
  git: { name: 'Git', note: 'verzionisanje', url: 'https://git-scm.com/downloads' }
};

const dialog = document.getElementById('soft-dialog');
const softList = document.getElementById('soft-list');
let lastTrigger = null;

function fillSoftware(ids) {
  if (!softList) return;
  softList.replaceChildren();
  ids.forEach((id) => {
    const item = SOFTWARE[id];
    if (!item) return;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.name;
    const note = document.createElement('span');
    note.className = 'mono';
    note.textContent = ` — ${item.note}`;
    li.append(a, note);
    softList.append(li);
  });
}

document.querySelectorAll('.soft').forEach((btn) => {
  btn.addEventListener('click', () => {
    const ids = (btn.dataset.softver || '').split(',').map((s) => s.trim()).filter(Boolean);
    fillSoftware(ids);
    lastTrigger = btn;
    if (typeof dialog.showModal === 'function') dialog.showModal();
  });
});

function closeDialog() {
  if (dialog?.open) dialog.close();
}

dialog?.querySelector('[data-close]')?.addEventListener('click', closeDialog);

dialog?.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (outside) closeDialog();
});

dialog?.addEventListener('close', () => {
  if (lastTrigger) lastTrigger.focus();
  lastTrigger = null;
});

/* ─── Programme index: current entry ───────────────────────────── */
const entries = [...document.querySelectorAll('.entry')];
const indexLinks = new Map(
  [...document.querySelectorAll('.prog-index__list a')].map((a) => [a.getAttribute('href').slice(1), a])
);
const railCells = new Map(
  [...document.querySelectorAll('.rail__day a')].map((a) => [a.getAttribute('href').slice(1), a.parentElement])
);
const docSec = document.getElementById('doc-sec');

function markCurrent(id) {
  indexLinks.forEach((link, key) => {
    const on = key === id;
    link.classList.toggle('is-current', on);
    if (on) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  // A day with two terms maps two entries to one cell, so clear first
  railCells.forEach((cell) => cell.classList.remove('is-current'));
  railCells.get(id)?.classList.add('is-current');
  entries.forEach((entry) => entry.classList.toggle('is-current', entry.id === id));

  // Running head: the clause the reader is in, like a page number
  if (docSec) {
    const num = id ? id.slice(-2) : '';
    docSec.textContent = num ? ` · ${num}` : ' · —';
  }
}
if ('IntersectionObserver' in window && entries.length) {
  const visible = new Map();
  const io = new IntersectionObserver((records) => {
    records.forEach((r) => {
      visible.set(r.target.id, r.isIntersecting ? r.intersectionRatio : 0);
    });
    let best = null;
    let bestRatio = 0;
    visible.forEach((ratio, id) => {
      if (ratio > bestRatio) { bestRatio = ratio; best = id; }
    });
    markCurrent(best || '');
  }, {
    rootMargin: '-30% 0px -55% 0px',
    threshold: [0, 0.1, 0.35, 0.6, 1]
  });

  entries.forEach((entry) => io.observe(entry));
} else {
  markCurrent('dogadjaj-01');
}

/* Draw the rule and settle the plate once, as each entry arrives */
if ('IntersectionObserver' in window && entries.length) {
  const reveal = new IntersectionObserver((records) => {
    records.forEach((r) => {
      if (!r.isIntersecting) return;
      r.target.classList.add('is-revealed');
      reveal.unobserve(r.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

  entries.forEach((entry) => reveal.observe(entry));
}
