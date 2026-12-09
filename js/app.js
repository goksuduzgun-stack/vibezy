import { DB, escapeHTML } from './db.js';
import { getLang, setLang, t } from './i18n.js';
import { validateCleanInput } from './profanity.js';
import { openLegalModal } from './legal.js';
import { renderFridgeMode } from './modes/fridge.js';
import { renderPotionMode } from './modes/potion.js';
import { renderQuizMode } from './modes/quiz.js';
import { renderWhyFriendsMode } from './modes/whyfriends.js';

const MODE_ORDER = [
  { id: 'quiz', emoji: '🚩' },
  { id: 'potion', emoji: '🧪' },
  { id: 'whyfriends', emoji: '💌' },
  { id: 'fridge', emoji: '🧲' }
];

const appMain = document.getElementById('appMain');
const modalOverlay = document.getElementById('modalOverlay');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const toastEl = document.getElementById('toast');
const langToggleBtn = document.getElementById('langToggleBtn');
const myRoomsLabel = document.getElementById('myRoomsLabel');

let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function openModal(html) {
  modalBody.innerHTML = html;
  modalOverlay.classList.remove('hidden');
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  modalBody.innerHTML = '';
}

modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.querySelectorAll('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => openLegalModal(btn.dataset.legal, openModal));
});

function syncHeaderLang() {
  const lang = getLang();
  langToggleBtn.textContent = lang === 'en' ? '🌐 EN' : '🌐 TR';
  myRoomsLabel.textContent = t().myRooms;
}

langToggleBtn.addEventListener('click', () => {
  const next = getLang() === 'tr' ? 'en' : 'tr';
  setLang(next);
  syncHeaderLang();
  handleRoute();
});

function getRouteState() {
  const hash = window.location.hash || '#/';
  const [pathPart, queryPart] = hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(queryPart || window.location.search.replace(/^\?/, ''));

  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'tr') {
    setLang(urlLang);
  }

  return {
    path: pathPart || '/',
    hub: params.get('hub') || params.get('u') || params.get('user') || '',
    mode: params.get('mode') || params.get('m') || '',
    guestPreview: params.get('guest') === '1'
  };
}

function buildHubUrl(slug, singleMode = '') {
  const base = `${window.location.origin}${window.location.pathname}`;
  const lang = getLang();
  if (singleMode) {
    return `${base}#/?hub=${encodeURIComponent(slug)}&mode=${encodeURIComponent(singleMode)}&lang=${lang}`;
  }
  return `${base}#/?hub=${encodeURIComponent(slug)}&lang=${lang}`;
}

async function copyUrl(url) {
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const tmp = document.createElement('input');
    tmp.value = url;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
  }
  showToast(t().copiedToast);
}

function getCompletedSet(slug) {
  try {
    const raw = sessionStorage.getItem(`vibezzy_done_${slug}`);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function markCompleted(slug, modeId) {
  const set = getCompletedSet(slug);
  set.add(modeId);
  sessionStorage.setItem(`vibezzy_done_${slug}`, JSON.stringify([...set]));
}

function renderAdSlot(tall = false) {
  const L = t();
  return `
    <aside class="ad-slot ${tall ? 'ad-slot--tall' : ''}" aria-label="Ad Slot">
      <span class="ad-slot__label">${L.adLabel}</span>
      <span class="ad-slot__hint">${L.adHint}</span>
    </aside>
  `;
}

function renderHome() {
  const L = t();
  const isEn = getLang() === 'en';
  appMain.innerHTML = `
    <section class="hero-card">
      <div class="hero-pill">${L.heroPill}</div>
      <h1 class="hero-title">${L.heroTitle}</h1>
      <p class="hero-sub">${L.heroSub}</p>
    </section>

    <section class="card">
      <div class="input-group">
        <label class="input-label" for="hubNicknameInput">${L.nicknameLabel}</label>
        <input id="hubNicknameInput" class="text-input" type="text" maxlength="24" placeholder="${L.nicknamePlaceholder}" />
      </div>
      <button type="button" class="btn btn-primary" id="createHubBtn">${L.createHubBtn}</button>

      <div class="input-group mt-12" style="margin-bottom:8px;">
        <span class="input-label">${L.orQuickStart}</span>
      </div>

      <div class="mode-grid" id="modeGrid">
        ${MODE_ORDER.map((m) => {
          const info = L.modes[m.id];
          return `
            <button type="button" class="mode-card" data-open-mode="${m.id}">
              <span class="mode-emoji">${m.emoji}</span>
              <span class="mode-title">${info.title}</span>
              <span class="mode-desc">${info.desc}</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>

    ${renderAdSlot(false)}
  `;

  document.getElementById('createHubBtn').addEventListener('click', async () => {
    const nickname = document.getElementById('hubNicknameInput').value.trim();
    if (!nickname) {
      showToast(L.needNickname);
      document.getElementById('hubNicknameInput').focus();
      return;
    }
    const check = validateCleanInput(nickname, isEn ? 'Nickname' : 'Takma ad');
    if (!check.ok) return showToast(check.message);

    const room = await DB.createRoom({
      nickname,
      mode: 'hub',
      config: { subMode: 'flags' }
    });
    showToast(L.roomReady);
    window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}`;
  });

  document.querySelectorAll('[data-open-mode]').forEach((card) => {
    card.addEventListener('click', () => {
      window.location.hash = `#/create?mode=${encodeURIComponent(card.dataset.openMode)}`;
    });
  });
}

function renderCreateMode(modeId) {
  const L = t();
  const isEn = getLang() === 'en';
  const modeMeta = MODE_ORDER.find((m) => m.id === modeId) || MODE_ORDER[0];
  const modeInfo = L.modes[modeMeta.id];
  let quizSubMode = 'flags';

  function draw() {
    appMain.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <a href="#/" class="pill-btn pill-btn--soft" style="text-decoration:none;">${L.backHome}</a>
        <span class="hero-pill" style="margin:0;">${modeMeta.emoji} ${modeInfo.title}</span>
      </div>

      <section class="card">
        <h2 style="font-size:20px; margin-bottom:6px;">${modeMeta.emoji} ${modeInfo.title}</h2>
        <p class="muted-text mb-12">${modeInfo.desc}</p>

        <div class="input-group">
          <label class="input-label" for="nicknameInput">${L.nicknameLabel}</label>
          <input id="nicknameInput" class="text-input" type="text" maxlength="24" placeholder="${L.nicknamePlaceholder}" />
        </div>

        ${modeMeta.id === 'quiz' ? `
          <div class="input-group">
            <span class="input-label">${isEn ? 'Choose Quiz Type:' : 'Test Türünü Seç:'}</span>
            <div class="flag-grid">
              <button type="button" class="flag-chip ${quizSubMode === 'flags' ? 'is-green' : ''}" data-qsub="flags">
                🚩 ${isEn ? 'Red / Green Flag (10 Qs)' : 'Red / Green Flag (10 Soru)'}
              </button>
              <button type="button" class="flag-chip ${quizSubMode === 'survival' ? 'is-green' : ''}" data-qsub="survival">
                🏝️ ${isEn ? 'Survival Scenario (4 Qs)' : 'Hayatta Kalma (4 Soru)'}
              </button>
            </div>
          </div>
        ` : ''}

        <button type="button" class="btn btn-primary mt-8" id="createRoomBtn">${L.createHubBtn}</button>
      </section>

      ${renderAdSlot(false)}
    `;

    document.querySelectorAll('[data-qsub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizSubMode = btn.dataset.qsub;
        draw();
      });
    });

    document.getElementById('createRoomBtn').addEventListener('click', async () => {
      const nickname = document.getElementById('nicknameInput').value.trim();
      if (!nickname) {
        showToast(L.needNickname);
        document.getElementById('nicknameInput').focus();
        return;
      }
      const check = validateCleanInput(nickname, isEn ? 'Nickname' : 'Takma ad');
      if (!check.ok) return showToast(check.message);

      const room = await DB.createRoom({
        nickname,
        mode: modeMeta.id,
        config: modeMeta.id === 'quiz' ? { subMode: quizSubMode } : {}
      });

      showToast(L.roomReady);
      window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(modeMeta.id)}`;
    });
  }

  draw();
}

function renderOwnerDashboard(room, allSubs) {
  const L = t();
  const isEn = getLang() === 'en';
  const hubUrl = buildHubUrl(room.slug);

  appMain.innerHTML = `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <h2 style="font-size:20px;">${L.dashboardTitle}</h2>
          <p class="muted-text" style="font-size:12.5px;">👑 ${escapeHTML(room.nickname)} • ${L.dashboardSub}</p>
        </div>
      </div>
    </div>

    <!-- All-in-One Vibe Hub Share Box -->
    <div class="share-box">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="font-size:13px; color:var(--lilac-deep);">${L.shareHubTitle}</strong>
        <button type="button" class="pill-btn pill-btn--soft" id="previewHubFriendBtn" style="font-size:11px;">
          ${L.previewFriend}
        </button>
      </div>
      <div class="share-url-row">
        <div class="share-url-text">${escapeHTML(hubUrl)}</div>
        <button type="button" class="pill-btn" id="copyHubBtn" style="background:var(--lilac-deep); color:#fff;">${L.copyBtn}</button>
      </div>
    </div>

    <!-- Individual Modules + Single Share -->
    <div style="display:flex; flex-direction:column; gap:12px;">
      ${MODE_ORDER.map((m) => {
        const info = L.modes[m.id];
        const count = allSubs.filter((s) => (s.payload.mode || room.mode) === m.id).length;
        return `
          <div class="card" style="padding:15px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <h3 style="font-size:16px;">${m.emoji} ${info.title}</h3>
                <p class="muted-text" style="font-size:12px; margin-top:2px;">${info.desc}</p>
              </div>
              <span class="pill-btn pill-btn--soft" style="font-size:11px; flex-shrink:0;">
                ${count} ${isEn ? 'entries' : 'katılım'}
              </span>
            </div>
            <div class="row-gap mt-12">
              <button type="button" class="btn btn-soft" style="padding:10px 12px; font-size:13px;" data-dash-open="${m.id}">
                ${L.openModuleBtn}
              </button>
              <button type="button" class="btn btn-outline" style="padding:10px 12px; font-size:13px;" data-dash-share="${m.id}">
                ${L.shareSingleBtn}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    ${renderAdSlot(true)}
  `;

  document.getElementById('copyHubBtn').addEventListener('click', () => copyUrl(hubUrl));
  document.getElementById('previewHubFriendBtn').addEventListener('click', () => {
    window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&guest=1`;
  });

  document.querySelectorAll('[data-dash-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(btn.dataset.dashOpen)}`;
    });
  });

  document.querySelectorAll('[data-dash-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyUrl(buildHubUrl(room.slug, btn.dataset.dashShare));
    });
  });
}

function renderGuestHubChecklist(room, guestPreview) {
  const L = t();
  const isEn = getLang() === 'en';
  const doneSet = getCompletedSet(room.slug);
  const realOwner = DB.isOwner(room);

  appMain.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <a href="#/" class="pill-btn pill-btn--soft" style="text-decoration:none;">${L.createOwn}</a>
      ${realOwner && guestPreview ? `
        <button type="button" class="pill-btn" id="backOwnerDashBtn" style="background:var(--butter-soft); color:#92400E;">
          ${L.backOwner}
        </button>
      ` : ''}
    </div>

    <section class="hero-card">
      <div class="hero-pill">✨ ${escapeHTML(room.nickname)}${isEn ? "'s Vibe Hub" : '’in Vibe Alanı'}</div>
      <h1 class="hero-title" style="font-size:22px;">${L.hubChecklistTitle}</h1>
      <p class="hero-sub">${L.hubChecklistSub}</p>
    </section>

    <div style="display:flex; flex-direction:column; gap:10px;">
      ${MODE_ORDER.map((m, idx) => {
        const info = L.modes[m.id];
        const isDone = doneSet.has(m.id);
        return `
          <button type="button" class="hub-checklist-item ${isDone ? 'is-done' : ''}" data-play-hub-mode="${m.id}">
            <div style="display:flex; align-items:center; gap:10px; text-align:left;">
              <span style="font-size:24px;">${m.emoji}</span>
              <div>
                <div style="font-weight:800; font-size:14.5px; color:var(--text-main);">${idx + 1}. ${info.title}</div>
                <div style="font-size:11.5px; color:var(--text-muted);">${info.desc}</div>
              </div>
            </div>
            <span class="pill-btn" style="background:${isDone ? '#10B981' : 'var(--lilac-deep)'}; color:#fff; font-size:11px; flex-shrink:0;">
              ${isDone ? L.completedBadge : L.playNowBadge}
            </span>
          </button>
        `;
      }).join('')}
    </div>

    ${renderAdSlot(true)}
  `;

  const backBtn = document.getElementById('backOwnerDashBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}`;
    });
  }

  document.querySelectorAll('[data-play-hub-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mId = btn.dataset.playHubMode;
      const gParam = guestPreview ? '&guest=1' : '';
      window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(mId)}${gParam}`;
    });
  });
}

async function renderHubOrMode(slug, targetMode, guestPreview) {
  const L = t();
  const room = await DB.getRoom(slug);
  if (!room) {
    appMain.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 18px;">
        <div style="font-size:44px; margin-bottom:10px;">🥺</div>
        <h2>${L.notFoundTitle}</h2>
        <p class="muted-text mt-8 mb-12">${L.notFoundDesc}</p>
        <a href="#/" class="btn btn-primary">${L.createOwn}</a>
      </div>
    `;
    return;
  }

  const realOwner = DB.isOwner(room);
  const isOwner = realOwner && !guestPreview;
  const allSubs = await DB.getSubmissions(room.slug);

  // If no specific mode requested, show Dashboard (for owner) or Checklist (for friend)
  if (!targetMode) {
    if (isOwner) {
      renderOwnerDashboard(room, allSubs);
    } else {
      renderGuestHubChecklist(room, guestPreview);
    }
    return;
  }

  const singleUrl = buildHubUrl(room.slug, targetMode);
  const modeSubs = allSubs.filter((s) => (s.payload.mode || room.mode) === targetMode);
  const currentIndex = MODE_ORDER.findIndex((m) => m.id === targetMode);
  const nextMode = MODE_ORDER[currentIndex + 1]?.id || null;

  appMain.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <button type="button" class="pill-btn pill-btn--soft" id="backToHubBtn">${L.backHub}</button>
      ${realOwner && guestPreview ? `
        <button type="button" class="pill-btn" id="togglePreviewBtn" style="background:var(--butter-soft); color:#92400E;">
          ${L.backOwner}
        </button>
      ` : ''}
    </div>

    ${isOwner ? `
      <div class="share-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <strong style="font-size:13px; color:var(--lilac-deep);">${L.shareSingleBtn}</strong>
          <button type="button" class="pill-btn pill-btn--soft" id="togglePreviewBtn" style="font-size:11px;">
            ${L.previewFriend}
          </button>
        </div>
        <div class="share-url-row">
          <div class="share-url-text">${escapeHTML(singleUrl)}</div>
          <button type="button" class="pill-btn" id="copyLinkBtn" style="background:var(--lilac-deep); color:#fff;">${L.copyBtn}</button>
        </div>
      </div>
    ` : ''}

    <div id="modeMount" style="display:flex; flex-direction:column; gap:16px;"></div>

    ${renderAdSlot(true)}
  `;

  document.getElementById('backToHubBtn').addEventListener('click', () => {
    const gParam = guestPreview ? '&guest=1' : '';
    window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}${gParam}`;
  });

  const copyBtn = document.getElementById('copyLinkBtn');
  if (copyBtn) copyBtn.addEventListener('click', () => copyUrl(singleUrl));

  const toggleBtn = document.getElementById('togglePreviewBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      window.location.hash = guestPreview
        ? `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(targetMode)}`
        : `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(targetMode)}&guest=1`;
    });
  }

  const modeMount = document.getElementById('modeMount');
  const ctx = {
    showToast,
    openModal,
    closeModal,
    hasNextInHub: Boolean(nextMode),
    markCompleted: (mId) => markCompleted(room.slug, mId),
    goToNextInHub: () => {
      if (!nextMode) return;
      const gParam = guestPreview ? '&guest=1' : '';
      window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=${encodeURIComponent(nextMode)}${gParam}`;
    },
    reloadRoom: () => renderHubOrMode(room.slug, targetMode, guestPreview)
  };

  if (targetMode === 'fridge') await renderFridgeMode({ container: modeMount, room, isOwner, submissions: modeSubs, ctx });
  else if (targetMode === 'potion') await renderPotionMode({ container: modeMount, room, isOwner, submissions: modeSubs, ctx });
  else if (targetMode === 'quiz') await renderQuizMode({ container: modeMount, room, isOwner, submissions: modeSubs, ctx });
  else if (targetMode === 'whyfriends') await renderWhyFriendsMode({ container: modeMount, room, isOwner, submissions: modeSubs, ctx });
}

// "Alanlarım / My Hubs" Modal
document.getElementById('myRoomsBtn').addEventListener('click', async () => {
  const L = t();
  const slugs = DB.getMyOwnedSlugs();
  const rooms = (await Promise.all(slugs.map((s) => DB.getRoom(s)))).filter(Boolean);

  openModal(`
    <div>
      <h2 style="margin-bottom:10px;">${L.myRoomsTitle}</h2>
      ${rooms.length === 0 ? `
        <p class="muted-text">${L.noRooms}</p>
      ` : rooms.map((r) => `
        <div class="leaderboard-item" style="cursor:pointer;" data-open-room="${escapeHTML(r.slug)}">
          <div>
            <strong>✨ ${escapeHTML(r.nickname)}</strong>
            <div class="muted-text" style="font-size:11px;">Vibe Hub</div>
          </div>
          <span class="pill-btn pill-btn--soft">${L.openBtn}</span>
        </div>
      `).join('')}
    </div>
  `);

  document.querySelectorAll('[data-open-room]').forEach((el) => {
    el.addEventListener('click', () => {
      closeModal();
      window.location.hash = `#/?hub=${encodeURIComponent(el.dataset.openRoom)}`;
    });
  });
});

async function handleRoute() {
  syncHeaderLang();
  const { path, hub, mode, guestPreview } = getRouteState();
  if (hub) {
    await renderHubOrMode(hub, mode, guestPreview);
  } else if (path === '/create' && mode) {
    renderCreateMode(mode);
  } else {
    renderHome();
  }
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', handleRoute);
