import { DB, escapeHTML } from '../db.js';
import { getLang } from '../i18n.js';
import { validateCleanInput } from '../profanity.js';
import { generateStoryCard } from '../storyCard.js';

const TEN_QUESTIONS = {
  tr: [
    { q: 'Mesajına 6 saat geç döndüğümde ilk tepkim ne olur?', opts: ['Görüldü atıp 2 gün kaybolurum', 'Hiçbir şey olmamış gibi meme atarım', 'Destan yazarım', 'Zaten ben de unutmuştum'] },
    { q: 'Buluşma saatine kaç dakika kala hazırlanmaya başlarım?', opts: ['1 saat önceden hazırım', 'Tam saatinde duşa girerim', '"Yoldayım" deyip yataktan kalkarım', 'Son dakika iptal ederim'] },
    { q: 'Yeni tanıştığım biri hakkında ilk neye dikkat ederim?', opts: ['Burcuna ve yükselenine', 'Kahve / müzik zevkine', 'Ayakkabılarına ve enerjisine', 'Garsonlara nasıl davrandığına'] },
    { q: 'Dedikodu radarımda büyük bir haber varsa ne yaparım?', opts: ['Ses kaydıyla 4 dakikalık podcast atarım', 'Ekran görüntüsü + kırmızı okla çizerim', 'Yüz yüze buluşana kadar saklarım', 'Kimseye söylemem, sır küpüyüm'] },
    { q: 'Gece 02:30’da beni ne yaparken yakalarsın?', opts: ['Eski mesajları okuyup overthink yaparken', 'Buzdolabının önünde atıştırırken', 'TikTok/Reels kaydırırken', 'Mışıl mışıl uyurken'] },
    { q: 'Grup sohbetinde tartışma çıkınca tavrım ne olur?', opts: ['Patlamış mısır alıp izlerim', 'Ortamı yumuşatan meme atarım', 'Haklı olanı sonuna kadar savunurum', 'Grubu 1 hafta sessize alırım'] },
    { q: 'Kafeye gittiğimizde sipariş vermem ne kadar sürer?', opts: ['Kapıdan girmeden bellidir', 'Menüyü 15 dk inceleyip yine latte alırım', 'Garsonun önerisini seçerim', 'Senin siparişi kopyalarım'] },
    { q: 'En büyük Green Flag özelliğim sence hangisi?', opts: ['Sırlarını mezara kadar saklamam', 'Moduna göre playlist hazırlamam', 'Son lokmamı paylaşmam', 'Her saçma fikrine eşlik etmem'] },
    { q: 'Red Flag sayılabilecek gizli huyum hangisi?', opts: ['Aynı şarkıyı 400 kez dinlemek', 'Story’lere stalk yapıp yanlışlıkla beğenmek', 'Alışveriş sepetini doldurup kapatmak', 'Alarmı 8 kez ertelemek'] },
    { q: 'Tatile çıkarken bavulumu ne zaman hazırlarım?', opts: ['3 gün önceden listeyle', 'Uçuştan 2 saat önce panikle', 'Her şeyi atıp üstüne oturarak', 'Sadece şarj aleti alıp çıkarım'] }
  ],
  en: [
    { q: "What's my reaction when you reply 6 hours late?", opts: ['Leave on read and vanish for 2 days', 'Send a meme like nothing happened', 'Write an entire essay', 'I honestly forgot too'] },
    { q: 'When do I start getting ready before we hang out?', opts: ['Ready 1 hour early', 'Hop in the shower at meetup time', 'Text "On my way" from bed', 'Cancel at the last minute'] },
    { q: 'First thing I notice about someone new?', opts: ['Their zodiac & rising sign', 'Their coffee & music taste', 'Their shoes and overall vibe', 'How they treat the waiter'] },
    { q: 'If I have piping hot tea to spill, what do I do?', opts: ['Send a 4-minute voice note podcast', 'Screenshot with red arrows & circles', 'Save it until we meet IRL', 'Keep it locked in the vault'] },
    { q: 'What am I doing at 2:30 AM?', opts: ['Overthinking old text messages', 'Raiding the fridge for snacks', 'Doomscrolling TikTok/Reels', 'Fast asleep like a baby'] },
    { q: 'When drama starts in the group chat, I...', opts: ['Grab popcorn and watch quietly', 'Drop a meme to break the tension', 'Defend my bestie no matter what', 'Mute the chat for a week'] },
    { q: 'How long does it take me to order at a café?', opts: ['Decided before walking in', 'Read the whole menu, still get iced latte', 'Ask the barista for a surprise', 'Copy whatever you order'] },
    { q: 'My biggest Green Flag is...', opts: ['Taking your secrets to the grave', 'Making fire playlists for every mood', 'Sharing the last bite of food', 'Supporting your wildest ideas'] },
    { q: 'My secret Red Flag habit is...', opts: ['Replaying 1 song 400 times', 'Accidentally liking while stalking', 'Filling online carts and closing tab', 'Snoozing 8 alarms in a row'] },
    { q: 'When do I pack for a trip?', opts: ['3 days early with a checklist', '2 hours before departure in panic', 'Stuff everything and sit on the bag', 'Just grab a charger and go'] }
  ]
};

const BONUS_QUESTIONS = {
  tr: [
    { q: 'Yolda eski bir tanıdıkla karşılaşırsam ne yaparım?', opts: ['Görmemiş gibi telefona bakarım', 'Samimiyetle sarılıp sohbet ederim', 'Kısa bir baş selamı verip kaçarım', 'Yanındaki arkadaşa fısıldarım'] },
    { q: 'Sinirlendiğimde ilk ne yaparım?', opts: ['Sessizliğe gömülürüm', 'Hızlı hızlı konuşurum', 'Yürüyüşe çıkıp kahve alırım', 'Hemen kankamı ararım'] }
  ],
  en: [
    { q: 'If I spot someone I barely know in public?', opts: ['Pretend to check my phone intensely', 'Wave and start a full convo', 'Give a quick awkward nod and run', 'Whisper to my friend immediately'] },
    { q: 'When I get annoyed, my first move is?', opts: ['Go completely silent', 'Talk super fast', 'Go for a walk & grab iced coffee', 'Call my bestie to vent'] }
  ]
};

const SURVIVAL_QUESTIONS = {
  tr: [
    {
      q: 'Zombi istilası başladı! İlk nereye koşarız?',
      opts: [
        { text: 'Süpermarkete, erzakları kapmaya', role: 'snacker' },
        { text: 'Yüksek bir çatıya, plan yapmaya', role: 'genius' },
        { text: 'Bavulumu toplamaya, çığlık atarak', role: 'panic' },
        { text: 'Zombilere "selam" deyip kaynaşmaya', role: 'zombie_bff' }
      ]
    },
    {
      q: 'Issız adaya düştük, yanına aldığın ilk şey ne?',
      opts: [
        { text: 'İsviçre çakısı ve pusula', role: 'genius' },
        { text: 'Gizli çikolata zulası', role: 'snacker' },
        { text: 'Şarjı %3 kalmış telefon', role: 'panic' },
        { text: 'Güneş gözlüğü ve disko topu', role: 'zombie_bff' }
      ]
    },
    {
      q: 'Gece kampta çalılıklardan ses geldi. Tepkin?',
      opts: [
        { text: '“Kim var orada?” diye yürürüm', role: 'zombie_bff' },
        { text: 'Herkesi uyandırıp strateji kurarım', role: 'genius' },
        { text: 'Battaniyeyi kafama çeker titrerim', role: 'panic' },
        { text: 'Ses dinlerken cips yerim', role: 'snacker' }
      ]
    },
    {
      q: 'Ekipte son bir şişe su kaldı. Ne yaparsın?',
      opts: [
        { text: 'Eşit paylaştırırım, adalet şart', role: 'genius' },
        { text: 'Gece kimse görmeden yarısını içerim', role: 'snacker' },
        { text: '“Susuzluktan öleceğiz!” diye ağlarım', role: 'panic' },
        { text: 'Karşımıza çıkan zombiye ikram ederim', role: 'zombie_bff' }
      ]
    }
  ],
  en: [
    {
      q: 'Zombie apocalypse just started! Where do we run first?',
      opts: [
        { text: 'Supermarket to grab all the snacks', role: 'snacker' },
        { text: 'A high rooftop to map out a plan', role: 'genius' },
        { text: 'Back home screaming while packing', role: 'panic' },
        { text: 'Wave at the zombies to make friends', role: 'zombie_bff' }
      ]
    },
    {
      q: 'Stranded on a desert island. First item you grab?',
      opts: [
        { text: 'Swiss army knife & compass', role: 'genius' },
        { text: 'Secret stash of chocolates', role: 'snacker' },
        { text: 'A phone with 3% battery left', role: 'panic' },
        { text: 'Sunglasses & a mini disco ball', role: 'zombie_bff' }
      ]
    },
    {
      q: 'Weird noise in the bushes at midnight. You...',
      opts: [
        { text: 'Walk right over and say "Hey bestie"', role: 'zombie_bff' },
        { text: 'Wake everyone up with a defense plan', role: 'genius' },
        { text: 'Hide under the blanket and panic', role: 'panic' },
        { text: 'Keep munching chips while listening', role: 'snacker' }
      ]
    },
    {
      q: 'One last bottle of water left. Your move?',
      opts: [
        { text: 'Split it equally among the squad', role: 'genius' },
        { text: 'Secretly sip half at midnight', role: 'snacker' },
        { text: 'Cry "We are not gonna make it!"', role: 'panic' },
        { text: 'Offer a sip to a friendly zombie', role: 'zombie_bff' }
      ]
    }
  ]
};

const ROLES_META = {
  genius: { tr: '🧠 Planı Kuran Dahi', en: '🧠 The Mastermind' },
  panic: { tr: '😱 İlk Panikleyen', en: '😱 First to Panic' },
  snacker: { tr: '🍕 Erzakları Gizlice Yiyen', en: '🍕 Secret Snacker' },
  zombie_bff: { tr: '🧟 Zombilerle Kanka Olan', en: '🧟 Zombie BFF' }
};

function getRankBadge(score, isEn) {
  if (score >= 80) return isEn ? '👑 Soulmates' : '👑 Ruh İkizi';
  if (score >= 55) return isEn ? '💖 Close Bestie' : '💖 Yakın Takipçi';
  return isEn ? '👀 Stranger Vibes' : '👀 Yabancılaşmış Kanka';
}

export async function renderQuizMode({ container, room, isOwner, submissions, ctx }) {
  const lang = getLang();
  const isEn = lang === 'en';
  const subMode = room.config?.subMode || 'flags';

  let questions = room.config?.questions || TEN_QUESTIONS[lang];
  if (questions.length < 10) questions = TEN_QUESTIONS[lang];

  let ownerAnswers = room.config?.ownerAnswers || Array(10).fill(0).map((_, i) => i % 4);
  let guestAnswers = Array(10).fill(0);
  let survivalPicks = [0, 0, 0, 0];
  let justSubmitted = false;

  function draw() {
    container.innerHTML = `
      <div class="card">
        <h2 style="font-size:19px;">🚩 ${escapeHTML(room.nickname)}${isEn ? "'s Friendship Quiz" : '’in Arkadaşlık Testi'}</h2>
        <p class="muted-text">
          ${isEn ? 'Mode:' : 'Mod:'} <strong>${subMode === 'flags' ? (isEn ? 'Red / Green Flag (10 Qs)' : 'Red / Green Flag (10 Soru)') : (isEn ? 'Survival Scenario (4 Qs)' : 'Hayatta Kalma (4 Soru)')}</strong>
        </p>

        ${isOwner ? `
          <div class="flag-grid mt-12">
            <button type="button" class="flag-chip ${subMode === 'flags' ? 'is-green' : ''}" data-submode="flags">
              🚩 Red / Green Flag (10)
            </button>
            <button type="button" class="flag-chip ${subMode === 'survival' ? 'is-green' : ''}" data-submode="survival">
              🏝️ ${isEn ? 'Survival (4)' : 'Hayatta Kalma (4)'}
            </button>
          </div>
          <div class="mt-12">
            <button type="button" class="btn btn-soft" id="quizQuickPreviewBtn">
              👀 ${isEn ? 'Preview as Friend (Take Quiz)' : 'Arkadaş Gözüyle Önizle (Testi Çöz)'}
            </button>
          </div>
        ` : ''}
      </div>

      ${!isOwner && justSubmitted && ctx.hasNextInHub ? `
        <div class="card" style="background:#ECFDF5; text-align:center;">
          <p style="font-weight:800; margin-bottom:8px;">✅ ${isEn ? 'Score saved to Leaderboard!' : 'Skorun Liderlik Tablosuna eklendi!'}</p>
          <button type="button" class="btn btn-mint" id="nextHubGameBtn">
            ${isEn ? 'Next Game in Vibe Hub →' : 'Sıradaki Oyuna Geç →'}
          </button>
        </div>
      ` : ''}

      ${subMode === 'flags' ? renderFlagsSection() : renderSurvivalSection()}

      <!-- Leaderboard -->
      <div class="card">
        <h3 style="font-size:17px; margin-bottom:10px;">🏆 ${isEn ? 'Friendship Leaderboard' : 'Arkadaşlık Skor Tablosu'}</h3>
        ${submissions.length === 0 ? `
          <p class="muted-text">${isEn ? 'No one has taken the quiz yet. Share your link! 👀' : 'Henüz testi çözen yok. Linkini paylaş! 👀'}</p>
        ` : submissions
          .slice()
          .sort((a, b) => (b.payload.score || 0) - (a.payload.score || 0))
          .map((s, idx) => `
            <div class="leaderboard-item">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="leaderboard-rank">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`}</span>
                <div>
                  <div style="font-weight:800; font-size:14px;">${escapeHTML(s.author)}</div>
                  <div style="font-size:11px; color:var(--text-muted);">${escapeHTML(s.payload.badge || '')} ${s.payload.hits !== undefined ? `(${s.payload.hits}/10)` : ''}</div>
                </div>
              </div>
              <span class="leaderboard-score">%${s.payload.score ?? 100}</span>
            </div>
          `).join('')}
      </div>

      <button type="button" class="btn btn-story" id="quizStoryBtn">
        📸 ${isEn ? 'Create / Download Story Card' : 'Story İçin Kart Oluştur / İndir'}
      </button>
    `;

    bindEvents();
  }

  function renderFlagsSection() {
    if (isOwner) {
      return `
        <div class="card">
          <h3 style="font-size:16px; margin-bottom:6px;">🎯 ${isEn ? 'Pick Your True Answers (10 Questions)' : 'Doğru Cevaplarını İşaretle (10 Soru)'}</h3>
          <p class="muted-text mb-12" style="font-size:12px;">
            ${isEn ? 'Tap your real answer or swap any question!' : 'Her soru için sana uyan şıkkı seç veya istersen soruyu değiştir!'}
          </p>

          ${questions.map((item, qIdx) => `
            <div style="margin-bottom:12px; padding:12px; background:#FCFAFF; border-radius:16px; border:1.5px solid var(--border-soft);">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:8px;">
                <div style="font-weight:800; font-size:13.5px;">${qIdx + 1}. ${escapeHTML(item.q)}</div>
                <button type="button" class="pill-btn pill-btn--soft" style="font-size:10px; padding:4px 8px; flex-shrink:0;" data-swap-q="${qIdx}">
                  🔀 ${isEn ? 'Swap' : 'Değiştir'}
                </button>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${item.opts.map((opt, oIdx) => {
                  const selected = ownerAnswers[qIdx] === oIdx;
                  return `
                    <button type="button" class="flag-chip ${selected ? 'is-green' : ''}" style="text-align:left; border-radius:12px;" data-owner-q="${qIdx}" data-owner-opt="${oIdx}">
                      <strong>${['A', 'B', 'C', 'D'][oIdx]})</strong> ${escapeHTML(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <div class="card">
        <h3 style="font-size:16px; margin-bottom:6px;">🤔 ${isEn ? `How well do you know ${escapeHTML(room.nickname)}? (10 Qs)` : `${escapeHTML(room.nickname)}’i Ne Kadar Tanıyorsun? (10 Soru)`}</h3>
        <p class="muted-text mb-12" style="font-size:12px;">${isEn ? 'Guess their answers and aim for 10/10!' : 'Cevaplarını tahmin et, 10 üzerinden kaç tutturacağını gör!'}</p>

        ${questions.map((item, qIdx) => `
          <div style="margin-bottom:12px; padding:12px; background:#FCFAFF; border-radius:16px; border:1.5px solid var(--border-soft);">
            <div style="font-weight:800; font-size:13.5px; margin-bottom:8px;">${qIdx + 1}. ${escapeHTML(item.q)}</div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${item.opts.map((opt, oIdx) => {
                const selected = guestAnswers[qIdx] === oIdx;
                return `
                  <button type="button" class="flag-chip ${selected ? 'is-green' : ''}" style="text-align:left; border-radius:12px;" data-guest-q="${qIdx}" data-guest-opt="${oIdx}">
                    <strong>${['A', 'B', 'C', 'D'][oIdx]})</strong> ${escapeHTML(opt)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}

        <div class="input-group">
          <label class="input-label" for="quizAuthor">${isEn ? 'Your Nickname' : 'İsmin'}</label>
          <input id="quizAuthor" class="text-input" type="text" maxlength="24" placeholder="${isEn ? 'Your name...' : 'Adın nedir kanka?'}" />
        </div>
        <button type="button" class="btn btn-primary" id="submitFlagsBtn">🎯 ${isEn ? 'Submit 10 Answers' : '10 Tahmini Gönder'}</button>
      </div>
    `;
  }

  function renderSurvivalSection() {
    const sQuestions = SURVIVAL_QUESTIONS[lang];
    if (isOwner) {
      return `
        <div class="card">
          <h3 style="font-size:16px; margin-bottom:8px;">🏝️ ${isEn ? 'Survival Scenario Ready!' : 'Hayatta Kalma Senaryosu Hazır!'}</h3>
          <p class="muted-text" style="font-size:13px;">
            ${isEn
              ? 'Friends will answer 4 hilarious survival questions to discover their role in your squad!'
              : 'Arkadaşların 4 eğlenceli durum sorusunu yanıtlayıp senin ekibindeki hayatta kalma rolünü öğrenecek!'}
          </p>
        </div>
      `;
    }

    return `
      <div class="card">
        <h3 style="font-size:16px; margin-bottom:6px;">🏝️ ${isEn ? `${escapeHTML(room.nickname)}'s Survival Squad` : `${escapeHTML(room.nickname)}’in Hayatta Kalma Ekibi`}</h3>
        ${sQuestions.map((item, qIdx) => `
          <div style="margin-bottom:12px; padding:12px; background:#FCFAFF; border-radius:16px; border:1.5px solid var(--border-soft);">
            <div style="font-weight:800; font-size:13.5px; margin-bottom:8px;">${qIdx + 1}. ${escapeHTML(item.q)}</div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${item.opts.map((opt, oIdx) => `
                <button type="button" class="flag-chip ${survivalPicks[qIdx] === oIdx ? 'is-green' : ''}" style="text-align:left; border-radius:12px;" data-surv-q="${qIdx}" data-surv-opt="${oIdx}">
                  <strong>${['A', 'B', 'C', 'D'][oIdx]})</strong> ${escapeHTML(opt.text)}
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}

        <div class="input-group">
          <label class="input-label" for="survivalAuthor">${isEn ? 'Your Nickname' : 'İsmin'}</label>
          <input id="survivalAuthor" class="text-input" type="text" maxlength="24" placeholder="${isEn ? 'Survivor name' : 'Hayatta kalan adın'}" />
        </div>
        <button type="button" class="btn btn-primary" id="submitSurvivalBtn">🚀 ${isEn ? 'Reveal My Squad Role' : 'Rolümü Öğren'}</button>
      </div>
    `;
  }

  function bindEvents() {
    const quickPreview = document.getElementById('quizQuickPreviewBtn');
    if (quickPreview) {
      quickPreview.addEventListener('click', () => {
        window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=quiz&guest=1`;
      });
    }

    const nextBtn = document.getElementById('nextHubGameBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => ctx.goToNextInHub?.('quiz'));

    container.querySelectorAll('[data-submode]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await DB.updateRoomConfig(room.slug, { subMode: btn.dataset.submode });
        room.config = { ...room.config, subMode: btn.dataset.submode };
        ctx.reloadRoom();
      });
    });

    container.querySelectorAll('[data-swap-q]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.swapQ);
        const pool = BONUS_QUESTIONS[lang];
        const replacement = pool[Math.floor(Math.random() * pool.length)];
        questions = questions.map((item, i) => (i === idx ? replacement : item));
        await DB.updateRoomConfig(room.slug, { questions });
        room.config = { ...room.config, questions };
        ctx.showToast(isEn ? 'Question swapped! 🔀' : 'Soru değiştirildi! 🔀');
        draw();
      });
    });

    container.querySelectorAll('[data-owner-q]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        ownerAnswers[Number(btn.dataset.ownerQ)] = Number(btn.dataset.ownerOpt);
        await DB.updateRoomConfig(room.slug, { ownerAnswers, questions });
        room.config = { ...room.config, ownerAnswers, questions };
        draw();
      });
    });

    container.querySelectorAll('[data-guest-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        guestAnswers[Number(btn.dataset.guestQ)] = Number(btn.dataset.guestOpt);
        draw();
      });
    });

    container.querySelectorAll('[data-surv-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        survivalPicks[Number(btn.dataset.survQ)] = Number(btn.dataset.survOpt);
        draw();
      });
    });

    const flagsBtn = document.getElementById('submitFlagsBtn');
    if (flagsBtn) {
      flagsBtn.addEventListener('click', async () => {
        const author = document.getElementById('quizAuthor').value.trim() || (isEn ? 'Anonymous Bestie' : 'Anonim Kanka');
        const check = validateCleanInput(author, isEn ? 'Nickname' : 'İsim');
        if (!check.ok) return ctx.showToast(check.message);

        let hits = 0;
        questions.forEach((_, idx) => {
          if (guestAnswers[idx] === ownerAnswers[idx]) hits++;
        });
        const score = Math.round((hits / questions.length) * 100);
        const badge = getRankBadge(score, isEn);

        await DB.addSubmission({
          roomSlug: room.slug,
          author,
          payload: { mode: 'quiz', score, hits, badge, type: 'flags' }
        });
        justSubmitted = true;
        ctx.markCompleted?.('quiz');
        ctx.showToast(isEn ? `Score: ${hits}/10 (${score}%) ${badge} 🎉` : `Skorun: ${hits}/10 (%${score}) ${badge}! 🎉`);
        submissions.unshift({ id: `tmp_${Date.now()}`, author, payload: { mode: 'quiz', score, hits, badge, type: 'flags' } });
        draw();
      });
    }

    const survBtn = document.getElementById('submitSurvivalBtn');
    if (survBtn) {
      survBtn.addEventListener('click', async () => {
        const author = document.getElementById('survivalAuthor').value.trim() || (isEn ? 'Anonymous Survivor' : 'Anonim Survivor');
        const check = validateCleanInput(author, isEn ? 'Nickname' : 'İsim');
        if (!check.ok) return ctx.showToast(check.message);

        const sQuestions = SURVIVAL_QUESTIONS[lang];
        const counts = { genius: 0, panic: 0, snacker: 0, zombie_bff: 0 };
        survivalPicks.forEach((optIdx, qIdx) => {
          const role = sQuestions[qIdx].opts[optIdx]?.role || 'genius';
          counts[role]++;
        });
        const topRole = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        const roleLabel = ROLES_META[topRole][lang];
        const score = topRole === 'genius' ? 96 : topRole === 'zombie_bff' ? 88 : topRole === 'snacker' ? 79 : 72;

        await DB.addSubmission({
          roomSlug: room.slug,
          author,
          payload: { mode: 'quiz', score, badge: roleLabel, type: 'survival' }
        });
        justSubmitted = true;
        ctx.markCompleted?.('quiz');
        ctx.showToast(isEn ? `Your Role: ${roleLabel}` : `Rolün: ${roleLabel}`);
        submissions.unshift({ id: `tmp_${Date.now()}`, author, payload: { mode: 'quiz', score, badge: roleLabel, type: 'survival' } });
        draw();
      });
    }

    document.getElementById('quizStoryBtn').addEventListener('click', () => {
      const top3 = submissions
        .slice()
        .sort((a, b) => (b.payload.score || 0) - (a.payload.score || 0))
        .slice(0, 4);

      const bodyHtml = top3.length
        ? top3.map((s, idx) => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:#F7F2FF; padding:10px 12px; border-radius:16px; margin-bottom:8px;">
              <span style="font-weight:800; font-size:13px;">${idx + 1}. ${escapeHTML(s.author)}</span>
              <span style="font-weight:800; color:#7C3AED; font-size:13px;">%${s.payload.score} ${escapeHTML(s.payload.badge || '')}</span>
            </div>
          `).join('')
        : `<p style="text-align:center; font-weight:700; color:#6E657E;">${isEn ? 'How well do you know me? Tap the link to play! 🚩' : 'Bakalım beni en iyi kim tanıyor? Linke tıkla ve test et! 🚩'}</p>`;

      generateStoryCard({
        badge: subMode === 'flags' ? '🚩 10-Q Flag Quiz' : (isEn ? '🏝️ Survival Squad' : '🏝️ Hayatta Kalma'),
        title: isEn ? `How well do you know ${escapeHTML(room.nickname)}?` : `${escapeHTML(room.nickname)}’i Ne Kadar Tanıyorsun?`,
        subtitle: `${submissions.length} ${isEn ? 'friends played' : 'kişi yarıştı'}`,
        bodyHtml,
        filename: `vibezzy-quiz-${room.slug}.png`,
        onToast: ctx.showToast
      });
    });
  }

  draw();
}
