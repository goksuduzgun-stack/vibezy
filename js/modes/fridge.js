import { DB, escapeHTML } from '../db.js';
import { getLang } from '../i18n.js';
import { validateCleanInput } from '../profanity.js';
import { generateStoryCard } from '../storyCard.js';

const STICKERS = ['💖', '🧋', '🐱', '🧿', '🍕', '⭐', '🪩', '🌵', '🦋', '🍪', '🌈', '🍓'];

const THEMES = [
  { id: 'pink', tr: 'Pembe', en: 'Pink', cls: 'fridge-theme--pink' },
  { id: 'mint', tr: 'Nane', en: 'Mint', cls: 'fridge-theme--mint' },
  { id: 'lilac', tr: 'Lavanta', en: 'Lilac', cls: 'fridge-theme--lilac' },
  { id: 'cork', tr: 'Mantar Pano', en: 'Corkboard', cls: 'fridge-theme--cork' }
];

const TRAIT_META = [
  { key: 'chaos', tr: 'Tatlı Kaos', en: 'Sweet Chaos', emoji: '🌪️', color: '#FB7185' },
  { key: 'loyalty', tr: 'Koşulsuz Sadakat', en: 'Pure Loyalty', emoji: '💜', color: '#8B5CF6' },
  { key: 'gossip', tr: 'Dedikodu Radarı', en: 'Gossip Radar', emoji: '👀', color: '#FB923C' },
  { key: 'coffee', tr: 'Kahve & Chill', en: 'Coffee & Chill', emoji: '☕', color: '#34D399' }
];

function findNonOverlappingPos(submissions) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const x = Math.round(16 + Math.random() * 68);
    const y = Math.round(18 + Math.random() * 66);
    const tooClose = submissions.some((s) => {
      const dx = (s.payload.x || 50) - x;
      const dy = (s.payload.y || 50) - y;
      return Math.hypot(dx, dy) < 16;
    });
    if (!tooClose) return { x, y };
  }
  return {
    x: Math.round(18 + Math.random() * 64),
    y: Math.round(20 + Math.random() * 62)
  };
}

function renderMagnetElement(sub, isEn) {
  const kind = sub.payload.kind || 'sticker';
  const left = Number(sub.payload.x || 50);
  const top = Number(sub.payload.y || 50);

  if (kind === 'potion') {
    const pct = sub.payload.pct || { chaos: 25, loyalty: 25, gossip: 25, coffee: 25 };
    return `
      <button
        type="button"
        class="fridge-magnet fridge-magnet--potion"
        data-sub-id="${escapeHTML(sub.id)}"
        style="left:${left}%; top:${top}%;"
        title="${isEn ? 'Tap to inspect potion' : 'İksiri görmek için tıkla'}"
      >
        <div class="potion-polaroid-swatch">
          ${TRAIT_META.map((t) => `<div style="width:${pct[t.key] || 25}%; background:${t.color};"></div>`).join('')}
        </div>
        <span style="font-size:13px; line-height:1;">🧪</span>
        <span class="fridge-magnet__author">${escapeHTML(sub.author)}</span>
      </button>
    `;
  }

  if (kind === 'letter') {
    return `
      <button
        type="button"
        class="fridge-magnet fridge-magnet--letter"
        data-sub-id="${escapeHTML(sub.id)}"
        style="left:${left}%; top:${top}%;"
        title="${isEn ? 'Tap to open letter' : 'Mektubu açmak için tıkla'}"
      >
        <span class="fridge-magnet__emoji">💌</span>
        <span class="fridge-magnet__author">${escapeHTML(sub.author)}</span>
      </button>
    `;
  }

  return `
    <button
      type="button"
      class="fridge-magnet"
      data-sub-id="${escapeHTML(sub.id)}"
      style="left:${left}%; top:${top}%;"
      title="${isEn ? 'Tap to read note' : 'Notu okumak için tıkla'}"
    >
      <span class="fridge-magnet__emoji">${escapeHTML(sub.payload.sticker || '💖')}</span>
      <span class="fridge-magnet__author">${escapeHTML(sub.author)}</span>
    </button>
  `;
}

export async function renderFridgeMode({ container, room, isOwner, submissions, ctx }) {
  const lang = getLang();
  const isEn = lang === 'en';
  let activeTheme = room.config?.theme || 'pink';
  let selectedSticker = STICKERS[0];
  let userMovedPin = false;
  let posX = 50;
  let posY = 55;

  const themeClass = () => THEMES.find((t) => t.id === activeTheme)?.cls || 'fridge-theme--pink';

  function draw() {
    container.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <h2 style="font-size:19px;">🧲 ${escapeHTML(room.nickname)}${isEn ? "'s Fridge" : '’in Buzdolabı'}</h2>
            <p class="muted-text">${submissions.length} ${isEn ? 'items pinned (stickers, letters & potions)' : 'anı asılı (sticker, mektup & iksir)'}</p>
          </div>
          ${isOwner ? `<span class="hero-pill" style="margin:0;">👑 ${isEn ? 'Owner' : 'Senin Panon'}</span>` : ''}
        </div>

        ${isOwner ? `
          <div class="mt-12">
            <span class="input-label">${isEn ? 'Pick Board Theme:' : 'Pano Teması Seç:'}</span>
            <div class="flag-grid mt-8">
              ${THEMES.map((t) => `
                <button type="button" class="flag-chip ${activeTheme === t.id ? 'is-green' : ''}" data-theme="${t.id}">
                  ${isEn ? t.en : t.tr}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="mt-12">
            <button type="button" class="btn btn-soft" id="fridgeQuickPreviewBtn">
              👀 ${isEn ? 'Preview as Friend (Stick Magnet)' : 'Arkadaş Gözüyle Önizle (Magnet Ekle)'}
            </button>
          </div>
        ` : ''}
      </div>

      <!-- Interactive Fridge / Corkboard -->
      <div class="fridge-board ${themeClass()}" id="fridgeBoard">
        ${activeTheme !== 'cork' ? '<div class="fridge-divider"></div><div class="fridge-handle"></div>' : ''}
        ${submissions.length === 0 ? `
          <div style="position:absolute; inset:0; display:grid; place-items:center; padding:24px; text-align:center; pointer-events:none;">
            <div style="background:rgba(255,255,255,0.88); padding:14px 18px; border-radius:20px;">
              <p style="font-weight:800; font-size:14px;">${isEn ? 'Fridge is empty! 🧲' : 'Buzdolabı henüz bomboş! 🧲'}</p>
              <p class="muted-text" style="font-size:12px;">
                ${isOwner
                  ? (isEn ? 'Stickers, pinned letters & potion Polaroids will appear here!' : 'Stickerlar, asılan mektuplar ve iksir Polaroidleri burada toplanacak!')
                  : (isEn ? 'Pick a sticker below, tap the fridge, and stick your note!' : 'Aşağıdan sticker seç, buzdolabına dokun ve notunu yapıştır!')}
              </p>
            </div>
          </div>
        ` : ''}

        ${submissions.map((sub) => renderMagnetElement(sub, isEn)).join('')}

        ${!isOwner ? `
          <div id="previewMagnet" class="fridge-magnet" style="left:${posX}%; top:${posY}%; border:2px dashed var(--lilac-deep); opacity:0.92;">
            <span class="fridge-magnet__emoji">${selectedSticker}</span>
            <span class="fridge-magnet__author">${isEn ? 'Your Spot' : 'Senin Yer'}</span>
          </div>
        ` : ''}
      </div>

      ${!isOwner ? `
        <div class="card">
          <h3 style="font-size:17px; margin-bottom:6px;">✨ ${isEn ? 'Stick a New Magnet' : 'Yeni Magnet Yapıştır'}</h3>
          <p class="muted-text mb-12" style="font-size:12px;">
            ${isEn ? 'Choose a sticker, optionally tap/drag on the fridge, and write your note!' : 'Sticker seç, istersen buzdolabına dokunarak yerini belirle ve notunu yaz!'}
          </p>

          <div class="sticker-picker mb-12" id="stickerPicker">
            ${STICKERS.map((s) => `
              <button type="button" class="sticker-btn ${selectedSticker === s ? 'is-selected' : ''}" data-sticker="${s}">${s}</button>
            `).join('')}
          </div>

          <div class="input-group">
            <label class="input-label" for="magnetAuthor">${isEn ? 'Your Nickname (Optional)' : 'Takma Adın (İsteğe bağlı)'}</label>
            <input id="magnetAuthor" class="text-input" type="text" maxlength="24" placeholder="${isEn ? 'Anonymous Bestie' : 'Anonim Kanka'}" />
          </div>

          <div class="input-group">
            <label class="input-label" for="magnetNote">${isEn ? 'Short Note' : 'Kısa Notun'}</label>
            <textarea id="magnetNote" class="textarea-input" maxlength="140" placeholder="${isEn ? 'Leave a sweet note or memory... 💕' : 'Buzdolabına tatlı bir anı veya itiraf bırak... 💕'}"></textarea>
          </div>

          <button type="button" class="btn btn-primary" id="submitMagnetBtn">
            🧲 ${isEn ? 'Stick It!' : 'Yapıştır / Stick It'}
          </button>
        </div>
      ` : ''}

      <button type="button" class="btn btn-story" id="fridgeStoryBtn">
        📸 ${isEn ? 'Create / Download Story Card' : 'Story İçin Kart Oluştur / İndir'}
      </button>
    `;

    bindEvents();
  }

  function bindEvents() {
    const quickPreview = document.getElementById('fridgeQuickPreviewBtn');
    if (quickPreview) {
      quickPreview.addEventListener('click', () => {
        window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=fridge&guest=1`;
      });
    }

    container.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        activeTheme = btn.dataset.theme;
        await DB.updateRoomConfig(room.slug, { theme: activeTheme });
        room.config = { ...room.config, theme: activeTheme };
        draw();
        ctx.showToast(isEn ? 'Board theme updated! 🎨' : 'Pano teması güncellendi! 🎨');
      });
    });

    container.querySelectorAll('[data-sticker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSticker = btn.dataset.sticker;
        container.querySelectorAll('[data-sticker]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const preview = document.getElementById('previewMagnet');
        if (preview) preview.querySelector('.fridge-magnet__emoji').textContent = selectedSticker;
      });
    });

    const board = document.getElementById('fridgeBoard');
    const preview = document.getElementById('previewMagnet');
    if (board && preview) {
      let dragging = false;
      const updatePos = (clientX, clientY) => {
        const rect = board.getBoundingClientRect();
        posX = Math.round(Math.min(86, Math.max(14, ((clientX - rect.left) / rect.width) * 100)));
        posY = Math.round(Math.min(86, Math.max(16, ((clientY - rect.top) / rect.height) * 100)));
        userMovedPin = true;
        preview.style.left = `${posX}%`;
        preview.style.top = `${posY}%`;
      };

      board.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.fridge-magnet:not(#previewMagnet)')) return;
        dragging = true;
        updatePos(e.clientX, e.clientY);
      });
      board.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        updatePos(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', () => {
        dragging = false;
      });
    }

    // Open sticker, letter, or potion Polaroid modal
    container.querySelectorAll('.fridge-magnet[data-sub-id]').forEach((mag) => {
      mag.addEventListener('click', () => {
        const sub = submissions.find((s) => s.id === mag.dataset.subId);
        if (!sub) return;
        const kind = sub.payload.kind || 'sticker';

        let detailHtml = '';
        if (kind === 'potion') {
          const pct = sub.payload.pct || {};
          detailHtml = `
            <div style="font-size:42px; margin-bottom:6px;">🧪</div>
            <h3>${escapeHTML(sub.author)}</h3>
            <p style="font-weight:800; color:var(--lilac-deep); margin:6px 0 12px;">${escapeHTML(sub.payload.potionName || '')}</p>
            <div style="text-align:left; background:#FCFAFF; padding:12px; border-radius:16px; margin-bottom:14px;">
              ${TRAIT_META.map((t) => `
                <div style="margin-bottom:6px;">
                  <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800;">
                    <span>${t.emoji} ${isEn ? t.en : t.tr}</span>
                    <span>%${pct[t.key] ?? 25}</span>
                  </div>
                  <div style="height:8px; background:#EDE9FE; border-radius:999px; overflow:hidden; margin-top:2px;">
                    <div style="width:${pct[t.key] ?? 25}%; height:100%; background:${t.color};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        } else if (kind === 'letter') {
          detailHtml = `
            <div style="font-size:44px; margin-bottom:6px;">💌</div>
            <h3>${escapeHTML(sub.author)}</h3>
            <p style="margin:12px 0 16px; padding:16px; background:linear-gradient(135deg,#FFF1F2,#F5F3FF); border-radius:18px; font-size:15px; font-weight:700; line-height:1.5;">
              “${escapeHTML(sub.payload.note)}”
            </p>
          `;
        } else {
          detailHtml = `
            <div style="font-size:48px; margin-bottom:8px;">${escapeHTML(sub.payload.sticker)}</div>
            <h3>${escapeHTML(sub.author)}</h3>
            <p style="margin:12px 0 16px; padding:14px; background:#F7F2FF; border-radius:18px; font-size:15px; font-weight:700; line-height:1.5;">
              “${escapeHTML(sub.payload.note)}”
            </p>
          `;
        }

        ctx.openModal(`
          <div style="text-align:center;">
            ${detailHtml}
            ${isOwner ? `
              <button type="button" class="btn btn-outline" id="deleteMagnetBtn" style="color:#E11D48; border-color:#FECDD3;">
                🗑️ ${isEn ? 'Remove from Fridge' : 'Buzdolabından Kaldır'}
              </button>
            ` : ''}
          </div>
        `);

        const delBtn = document.getElementById('deleteMagnetBtn');
        if (delBtn) {
          delBtn.addEventListener('click', async () => {
            await DB.deleteSubmission(sub.id);
            ctx.closeModal();
            ctx.showToast(isEn ? 'Removed from fridge.' : 'Buzdolabından kaldırıldı.');
            ctx.reloadRoom();
          });
        }
      });
    });

    const submitBtn = document.getElementById('submitMagnetBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        const author = document.getElementById('magnetAuthor').value.trim() || (isEn ? 'Anonymous Bestie' : 'Anonim Kanka');
        const note = document.getElementById('magnetNote').value.trim();

        if (!note) {
          ctx.showToast(isEn ? 'Please write a short note first! ✍️' : 'Lütfen minik de olsa bir not yaz! ✍️');
          return;
        }
        const check1 = validateCleanInput(author, isEn ? 'Nickname' : 'İsim');
        const check2 = validateCleanInput(note, isEn ? 'Note' : 'Not');
        if (!check1.ok) return ctx.showToast(check1.message);
        if (!check2.ok) return ctx.showToast(check2.message);

        const coords = userMovedPin ? { x: posX, y: posY } : findNonOverlappingPos(submissions);

        await DB.addSubmission({
          roomSlug: room.slug,
          author,
          payload: { mode: 'fridge', kind: 'sticker', sticker: selectedSticker, note, x: coords.x, y: coords.y }
        });
        ctx.markCompleted?.('fridge');
        ctx.showToast(isEn ? 'Magnet stuck to the fridge! 🧲✨' : 'Magnetin buzdolabına yapıştırıldı! 🧲✨');
        ctx.reloadRoom();
      });
    }

    document.getElementById('fridgeStoryBtn').addEventListener('click', () => {
      const latest = submissions.slice(0, 4);
      const bodyHtml = latest.length
        ? latest.map((s) => `
            <div style="display:flex; align-items:center; gap:10px; background:#F7F2FF; padding:10px 12px; border-radius:16px; margin-bottom:8px;">
              <span style="font-size:24px;">${escapeHTML(s.payload.sticker || '💖')}</span>
              <div style="flex:1; min-width:0;">
                <div style="font-size:11px; font-weight:800; color:#7C3AED;">${escapeHTML(s.author)}</div>
                <div style="font-size:12px; font-weight:700; color:#2D2638;">${escapeHTML(s.payload.note || s.payload.potionName || '')}</div>
              </div>
            </div>
          `).join('')
        : `<p style="text-align:center; font-weight:700; color:#6E657E;">${isEn ? 'My fridge is waiting for your magnets! 🧲💕' : 'Buzdolabım yeni magnetlerini bekliyor! 🧲💕'}</p>`;

      generateStoryCard({
        badge: isEn ? '🧲 Fridge Scrapbook' : '🧲 Buzdolabı Panom',
        title: `${escapeHTML(room.nickname)}${isEn ? "'s Fridge" : '’in Buzdolabı'}`,
        subtitle: `${submissions.length} ${isEn ? 'pinned memories' : 'asılı anı'}`,
        bodyHtml,
        filename: `vibezzy-fridge-${room.slug}.png`,
        onToast: ctx.showToast
      });
    });
  }

  draw();
}
