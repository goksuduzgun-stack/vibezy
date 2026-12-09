import { DB, escapeHTML } from '../db.js';
import { getLang } from '../i18n.js';
import { validateCleanInput } from '../profanity.js';
import { generateStoryCard } from '../storyCard.js';

const PRESET_REASONS = {
  tr: [
    'Çünkü aynı kişilere gıcık oluyoruz 👀',
    'Çünkü ücretsiz terapistimsin 🛋️',
    'Çünkü gecenin 3’ünde bile ararım 📞',
    'Çünkü kahve zevkimiz aynı ☕',
    'Çünkü sırlarımı mezara kadar saklarsın 🤫',
    'Çünkü seninle saçmalamak çok güzel 🤪'
  ],
  en: [
    'Because we hate the same people 👀',
    'Because you are my free therapist 🛋️',
    'Because I can call you at 3 AM 📞',
    'Because our coffee taste is elite ☕',
    'Because you take my secrets to the grave 🤫',
    'Because being chaotic with you is elite 🤪'
  ]
};

export async function renderWhyFriendsMode({ container, room, isOwner, submissions, ctx }) {
  const lang = getLang();
  const isEn = lang === 'en';
  let selectedPreset = '';
  let lastLetter = null;

  function draw() {
    const presets = PRESET_REASONS[lang];
    container.innerHTML = `
      <div class="card">
        <h2 style="font-size:19px;">💌 ${isEn ? `Why Are We Friends with ${escapeHTML(room.nickname)}?` : `Neden ${escapeHTML(room.nickname)} ile Arkadaşız?`}</h2>
        <p class="muted-text">${submissions.length} ${isEn ? 'collectible letters' : 'koleksiyon mektubu birikti'}</p>
        ${isOwner ? `
          <div class="mt-12">
            <button type="button" class="btn btn-soft" id="whyQuickPreviewBtn">
              👀 ${isEn ? 'Preview as Friend (Write Letter)' : 'Arkadaş Gözüyle Önizle (Mektup Yaz)'}
            </button>
          </div>
        ` : ''}
      </div>

      ${!isOwner && lastLetter ? `
        <div class="card" style="background:linear-gradient(135deg, #FFF1F2 0%, #EDE9FE 100%); text-align:center;">
          <h3 style="font-size:17px; margin-bottom:6px;">💌 ${isEn ? 'Letter Sent!' : 'Mektubun Gönderildi!'}</h3>
          <p class="muted-text mb-12" style="font-size:12.5px;">“${escapeHTML(lastLetter.reason)}”</p>
          <button type="button" class="btn btn-mint" id="pinLetterToFridgeBtn">
            📌 ${isEn ? 'Pin Letter to Fridge 💌' : 'Mektubu Buzdolabına As 📌'}
          </button>
          ${ctx.hasNextInHub ? `
            <button type="button" class="btn btn-soft mt-8" id="nextHubGameBtn">
              ${isEn ? 'Next Game in Vibe Hub →' : 'Sıradaki Oyuna Geç →'}
            </button>
          ` : ''}
        </div>
      ` : ''}

      ${!isOwner ? `
        <div class="card">
          <h3 style="font-size:16px; margin-bottom:8px;">✨ ${isEn ? 'Sum It Up in One Sentence' : 'Tek Cümlede Özetle'}</h3>
          <div class="flag-grid mb-12">
            ${presets.map((reason) => `
              <button type="button" class="flag-chip ${selectedPreset === reason ? 'is-green' : ''}" data-preset="${escapeHTML(reason)}">
                ${escapeHTML(reason)}
              </button>
            `).join('')}
          </div>

          <div class="input-group">
            <label class="input-label" for="whyCustom">${isEn ? 'Or write your own:' : 'Veya kendi cümleni yaz:'}</label>
            <textarea id="whyCustom" class="textarea-input" maxlength="160" placeholder="${isEn ? 'Because...' : 'Çünkü...'}">${escapeHTML(selectedPreset)}</textarea>
          </div>

          <div class="input-group">
            <label class="input-label" for="whyAuthor">${isEn ? 'Your Nickname' : 'İsmin'}</label>
            <input id="whyAuthor" class="text-input" type="text" maxlength="24" placeholder="${isEn ? 'Anonymous Bestie' : 'Anonim Dostun'}" />
          </div>

          <button type="button" class="btn btn-primary" id="submitWhyBtn">💌 ${isEn ? 'Send Letter' : 'Mektubu Gönder'}</button>
        </div>
      ` : ''}

      <div class="why-cards-grid">
        ${submissions.length === 0 ? `
          <div class="card" style="text-align:center;">
            <p class="muted-text">${isEn ? 'No letters yet! Share your link on Stories 💌' : 'Henüz mektup gelmedi! Linkini Story’de paylaş ve ilk mektubu bekle 💌'}</p>
          </div>
        ` : submissions.map((s, idx) => `
          <div class="collectible-card collectible-card--${idx % 3}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong style="font-size:14px;">💖 ${escapeHTML(s.author)}</strong>
              ${isOwner ? `<button type="button" class="pill-btn" data-del-why="${escapeHTML(s.id)}" style="padding:4px 8px; font-size:11px; background:rgba(255,255,255,0.7);">${isEn ? 'Delete' : 'Sil'}</button>` : ''}
            </div>
            <p style="font-size:14.5px; font-weight:700; line-height:1.45;">“${escapeHTML(s.payload.reason)}”</p>
          </div>
        `).join('')}
      </div>

      <button type="button" class="btn btn-story" id="whyStoryBtn">
        📸 ${isEn ? 'Create / Download Story Card' : 'Story İçin Kart Oluştur / İndir'}
      </button>
    `;

    bindEvents();
  }

  function bindEvents() {
    const quickPreview = document.getElementById('whyQuickPreviewBtn');
    if (quickPreview) {
      quickPreview.addEventListener('click', () => {
        window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=whyfriends&guest=1`;
      });
    }

    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPreset = btn.dataset.preset;
        const ta = document.getElementById('whyCustom');
        if (ta) ta.value = selectedPreset;
        container.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('is-green'));
        btn.classList.add('is-green');
      });
    });

    container.querySelectorAll('[data-del-why]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.deleteSubmission(btn.dataset.delWhy);
        ctx.showToast(isEn ? 'Letter deleted.' : 'Mektup silindi.');
        ctx.reloadRoom();
      });
    });

    const submitBtn = document.getElementById('submitWhyBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        const author = document.getElementById('whyAuthor').value.trim() || (isEn ? 'Anonymous Bestie' : 'Anonim Dostun');
        const reason = document.getElementById('whyCustom').value.trim();

        if (!reason) return ctx.showToast(isEn ? 'Please pick or write a reason! 💌' : 'Lütfen bir neden seç veya yaz! 💌');
        const c1 = validateCleanInput(author, isEn ? 'Nickname' : 'İsim');
        const c2 = validateCleanInput(reason, isEn ? 'Message' : 'Mesaj');
        if (!c1.ok) return ctx.showToast(c1.message);
        if (!c2.ok) return ctx.showToast(c2.message);

        await DB.addSubmission({
          roomSlug: room.slug,
          author,
          payload: { mode: 'whyfriends', reason }
        });
        lastLetter = { author, reason };
        ctx.markCompleted?.('whyfriends');
        ctx.showToast(isEn ? 'Friendship letter sent! 💖' : 'Arkadaşlık mektubun gönderildi! 💖');
        submissions.unshift({ id: `tmp_${Date.now()}`, author, payload: { mode: 'whyfriends', reason } });
        draw();
      });
    }

    const pinBtn = document.getElementById('pinLetterToFridgeBtn');
    if (pinBtn && lastLetter) {
      pinBtn.addEventListener('click', async () => {
        await DB.addSubmission({
          roomSlug: room.slug,
          author: lastLetter.author,
          payload: {
            mode: 'fridge',
            kind: 'letter',
            sticker: '💌',
            note: lastLetter.reason,
            x: Math.round(20 + Math.random() * 60),
            y: Math.round(22 + Math.random() * 58)
          }
        });
        pinBtn.disabled = true;
        pinBtn.textContent = isEn ? 'Pinned to Fridge! ✓' : 'Buzdolabına Asıldı! ✓';
        ctx.showToast(isEn ? 'Letter pinned to the fridge! 💌📌' : 'Mektubun buzdolabına zarf olarak asıldı! 💌📌');
      });
    }

    const nextBtn = document.getElementById('nextHubGameBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => ctx.goToNextInHub?.('whyfriends'));

    document.getElementById('whyStoryBtn').addEventListener('click', () => {
      const top = submissions.slice(0, 3);
      const bodyHtml = top.length
        ? top.map((s) => `
            <div style="background:#F7F2FF; padding:12px; border-radius:18px; margin-bottom:8px;">
              <div style="font-size:11px; font-weight:800; color:#7C3AED; margin-bottom:2px;">💖 ${escapeHTML(s.author)}</div>
              <div style="font-size:13px; font-weight:700;">“${escapeHTML(s.payload.reason)}”</div>
            </div>
          `).join('')
        : `<p style="text-align:center; font-weight:700; color:#6E657E;">${isEn ? 'Why are we friends? Write it in one line! 💌' : 'Sence neden arkadaşız? Tek cümlede yaz! 💌'}</p>`;

      generateStoryCard({
        badge: isEn ? '💌 Why Are We Friends?' : '💌 Neden Arkadaşız?',
        title: isEn ? `Letters for ${escapeHTML(room.nickname)}` : `${escapeHTML(room.nickname)} İçin Mektuplar`,
        subtitle: `${submissions.length} ${isEn ? 'sweet confessions' : 'tatlı itiraf'}`,
        bodyHtml,
        filename: `vibezzy-whyfriends-${room.slug}.png`,
        onToast: ctx.showToast
      });
    });
  }

  draw();
}
