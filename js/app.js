const PROGRESS_KEY = 'mcp-powerbi-progress';
const THEME_KEY = 'mcp-powerbi-theme';
const MODE_KEY = 'mcp-powerbi-mode';

const themeToggleBtn = document.getElementById('theme-toggle');
const sidebarNav = document.getElementById('sidebar-nav');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const mobileNavToggle = document.getElementById('mobile-nav-toggle');
const mobileNavClose = document.getElementById('mobile-nav-close');
const resetProgressBtn = document.getElementById('reset-progress-btn');
const modeButtons = Array.from(document.querySelectorAll('#mode-switch .mode-btn[data-mode]'));

const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const progressTrack = document.getElementById('progress-track');
const topbarProgressPill = document.getElementById('topbar-progress-pill');

const builderPageInput = document.getElementById('builder-page');
const builderDescInput = document.getElementById('builder-desc');
const promptChartCode = document.getElementById('prompt-chart');

const step10ImgBtn = document.getElementById('step10-img-btn');
const imageModal = document.getElementById('image-modal');
const imageModalClose = document.getElementById('image-modal-close');

function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore storage errors
  }
  if (themeToggleBtn) {
    const label = themeToggleBtn.querySelector('.theme-label');
    if (label) {
      label.textContent = next === 'dark' ? 'Claro' : 'Escuro';
    }
  }
}

setTheme(document.documentElement.getAttribute('data-theme') || 'light');

themeToggleBtn?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

function openMobileNav() {
  if (!sidebarNav || !sidebarBackdrop) return;
  sidebarNav.classList.add('is-open');
  sidebarBackdrop.hidden = false;
  mobileNavToggle?.setAttribute('aria-expanded', 'true');
}

function closeMobileNav() {
  if (!sidebarNav || !sidebarBackdrop) return;
  sidebarNav.classList.remove('is-open');
  sidebarBackdrop.hidden = true;
  mobileNavToggle?.setAttribute('aria-expanded', 'false');
}

mobileNavToggle?.addEventListener('click', () => {
  if (sidebarNav?.classList.contains('is-open')) {
    closeMobileNav();
  } else {
    openMobileNav();
  }
});

mobileNavClose?.addEventListener('click', closeMobileNav);
sidebarBackdrop?.addEventListener('click', closeMobileNav);

document.querySelectorAll('.step-nav a').forEach((link) => {
  link.addEventListener('click', closeMobileNav);
});

function loadCompletedSteps() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(Number) : []);
  } catch {
    return new Set();
  }
}

function saveCompletedSteps(set) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...set].sort((a, b) => a - b)));
  } catch {
    // Ignore storage errors
  }
}

const completedSteps = loadCompletedSteps();
let activeMode = 'simplificada';

function getInitialMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('modo');
    if (paramMode === 'simplificada' || paramMode === 'completa') {
      return paramMode;
    }
    const savedMode = localStorage.getItem(MODE_KEY);
    if (savedMode === 'simplificada' || savedMode === 'completa') {
      return savedMode;
    }
  } catch {
    // Ignore URL/storage errors
  }
  return 'simplificada';
}

function syncProgressUI() {
  const visibleCards = Array.from(document.querySelectorAll('.step-card:not([hidden])'));
  const totalVisible = visibleCards.length;
  let doneVisible = 0;

  document.querySelectorAll('input[data-step-check]').forEach((checkbox) => {
    const stepNum = Number(checkbox.dataset.stepCheck);
    const done = completedSteps.has(stepNum);
    checkbox.checked = done;
    const card = document.querySelector(`.step-card[data-step="${stepNum}"]`);
    card?.classList.toggle('is-done', done);
    if (card && !card.hidden && done) {
      doneVisible += 1;
    }
    const navLink = document.querySelector(`.nav-step-link[data-nav-step="${stepNum}"]`);
    navLink?.classList.toggle('is-done', done);
  });

  const pct = totalVisible > 0 ? Math.round((doneVisible / totalVisible) * 100) : 0;

  if (progressBar) progressBar.style.width = `${pct}%`;
  if (progressText) progressText.textContent = `${doneVisible} de ${totalVisible} passos (${pct}%)`;
  if (progressTrack) {
    progressTrack.setAttribute('aria-valuemax', String(totalVisible));
    progressTrack.setAttribute('aria-valuenow', String(doneVisible));
  }
  if (topbarProgressPill) topbarProgressPill.textContent = `${doneVisible}/${totalVisible} concluídos`;
}

function applyMode(mode, { updateUrl = true } = {}) {
  activeMode = mode === 'completa' ? 'completa' : 'simplificada';

  for (const btn of modeButtons) {
    const isSelected = btn.dataset.mode === activeMode;
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  }

  document.querySelectorAll('[data-mode-only="completa"]').forEach((el) => {
    el.hidden = activeMode !== 'completa';
  });

  let seq = 1;
  document.querySelectorAll('.step-card').forEach((card) => {
    if (card.hidden) return;
    const numEl = card.querySelector('.step-num');
    if (numEl) {
      numEl.textContent = String(seq);
    }
    const stepId = card.dataset.step;
    const navLabel = document.querySelector(`.nav-step-link[data-nav-step="${stepId}"] .nav-step-label`);
    if (navLabel) {
      const baseLabel = navLabel.dataset.label || navLabel.textContent;
      navLabel.textContent = `${seq}. ${baseLabel}`;
    }
    seq += 1;
  });

  try {
    localStorage.setItem(MODE_KEY, activeMode);
  } catch {
    // Ignore storage errors
  }

  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('modo', activeMode);
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  syncProgressUI();
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyMode(btn.dataset.mode, { updateUrl: true });
  });
});

document.querySelectorAll('input[data-step-check]').forEach((checkbox) => {
  checkbox.addEventListener('change', () => {
    const stepNum = Number(checkbox.dataset.stepCheck);
    if (checkbox.checked) {
      completedSteps.add(stepNum);
    } else {
      completedSteps.delete(stepNum);
    }
    saveCompletedSteps(completedSteps);
    syncProgressUI();
  });
});

resetProgressBtn?.addEventListener('click', () => {
  completedSteps.clear();
  saveCompletedSteps(completedSteps);
  syncProgressUI();
});

applyMode(getInitialMode(), { updateUrl: false });

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

document.querySelectorAll('.copy-btn[data-copy-target]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const target = document.getElementById(btn.dataset.copyTarget);
    if (!target) return;
    try {
      await copyText(target.textContent.trim());
      const original = btn.textContent;
      btn.textContent = 'Copiado!';
      btn.classList.add('is-copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1600);
    } catch {
      btn.textContent = 'Erro';
    }
  });
});

function updateChartPrompt() {
  if (!promptChartCode) return;
  const page = builderPageInput?.value.trim();
  const desc = builderDescInput?.value.trim();
  const pagePart = page ? `página ${page}` : '[NOME DA PÁGINA]';
  const descPart = desc || '[DESCREVA O QUE VOCÊ QUER VER NO GRÁFICO]';
  promptChartCode.textContent = `Quero criar um gráfico de barras na ${pagePart}. ${descPart}`;
}

builderPageInput?.addEventListener('input', updateChartPrompt);
builderDescInput?.addEventListener('input', updateChartPrompt);

function openImageModal() {
  if (!imageModal) return;
  imageModal.hidden = false;
  document.body.classList.add('modal-open');
  imageModalClose?.focus();
}

function closeImageModal() {
  if (!imageModal || imageModal.hidden) return;
  imageModal.hidden = true;
  document.body.classList.remove('modal-open');
}

step10ImgBtn?.addEventListener('click', openImageModal);
imageModalClose?.addEventListener('click', closeImageModal);
imageModal?.addEventListener('click', (event) => {
  if (event.target === imageModal) {
    closeImageModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (imageModal && !imageModal.hidden) {
      closeImageModal();
    } else if (sidebarNav?.classList.contains('is-open')) {
      closeMobileNav();
    }
  }
});
