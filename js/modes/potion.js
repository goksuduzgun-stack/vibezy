import { DB, escapeHTML } from '../db.js';
import { getLang } from '../i18n.js';
import { validateCleanInput } from '../profanity.js';
import { generateStoryCard } from '../storyCard.js';

const TRAITS = [
  { key: 'chaos', tr: 'Tatlı Kaos', en: 'Sweet Chaos', emoji: '🌪️', color: '#FB7185' },
  { key: 'loyalty', tr: 'Koşulsuz Sadakat', en: 'Pure Loyalty', emoji: '💜', color: '#8B5CF6' },
  { key: 'gossip', tr: 'Dedikodu Radarı', en: 'Gossip Radar', emoji: '👀', color: '#FB923C' },
  { key: 'coffee', tr: 'Kahve & Chill', en: 'Coffee & Chill', emoji: '☕', color: '#34D399' }
];

const VIBE_QUESTIONS = {
  tr: [
    {
      q: 'Grup sohbetindeki ana vibe’ı nedir?',
      opts: [
        { text: 'Ortamı karıştıran tatlı kaos başlatıcı', boost: 'chaos' },
        { text: 'Herkesi dinleyen ücretsiz terapist', boost: 'loyalty' },
        { text: 'Son dakika haberlerini ilk getiren', boost: 'gossip' },
        { text: 'Sessizce okuyup sadece meme atan', boost: 'coffee' }
      ]
    },
    {
      q: 'Kafede klasik siparişi hangisidir?',
      opts: [
        { text: 'Adını bile okuyamadığı renkli bir içecek', boost: 'chaos' },
        { text: 'Her zaman aynı güvenli sıcak kahve', boost: 'loyalty' },
        { text: 'Buzlu latte + yan masayı analiz etme', boost: 'gossip' },
        { text: 'Double shot espresso (uyumak yok)', boost: 'coffee' }
      ]
    },
    {
      q: 'Cuma gecesi saat 23:45’te ne yapıyordur?',
      opts: [
        { text: 'Son dakika dışarı çıkma planı kuruyordur', boost: 'chaos' },
        { text: 'En yakın arkadaşını teselli ediyordur', boost: 'loyalty' },
        { text: 'Story’leri dedektif gibi inceliyordur', boost: 'gossip' },
        { text: 'Bitki çayı/kahveyle dizi izliyordur', boost: 'coffee' }
      ]
    },
    {
      q: 'Büyük bir drama çıktığında ilk tepkisi?',
      opts: [
        { text: '“Durun şimdi daha da ilginçleşecek!”', boost: 'chaos' },
        { text: 'Haklı olan dostunu anında savunur', boost: 'loyalty' },
        { text: '4 dakikalık ses kaydıyla özet geçer', boost: 'gossip' },
        { text: 'Kulaklığını takıp uzaklaşır', boost: 'coffee' }
      ]
    },
    {
      q: 'Müzik zevki tek cümleyle nasıl?',
      opts: [
        { text: 'Bir şarkı pop, sonraki şarkı arabesk', boost: 'chaos' },
        { text: 'Yıllardır değişmeyen nostaljik favoriler', boost: 'loyalty' },
        { text: 'TikTok’ta trend olan her şey', boost: 'gossip' },
        { text: 'Lo-fi, indie ve kahve dükkanı listeleri', boost: 'coffee' }
      ]
    },
    {
      q: 'Tatil planı yaparken rolü nedir?',
      opts: [
        { text: 'Uçuştan 2 saat önce bavul hazırlayan', boost: 'chaos' },
        { text: 'Herkesin biletini ve otelini ayarlayan', boost: 'loyalty' },
        { text: 'Gidilecek yerdeki tüm mekanları araştıran', boost: 'gossip' },
        { text: '“Ben sadece deniz kenarında yatacağım”', boost: 'coffee' }
      ]
    },
    {
      q: 'Mesajlara dönüş hızı nasıl?',
      opts: [
        { text: 'Ya 2 saniyede ya 2 günde döner', boost: 'chaos' },
        { text: 'Acilse anında ışınlanır', boost: 'loyalty' },
        { text: 'Dedikodu varsa 0.1 saniyede orada', boost: 'gossip' },
        { text: 'Kahvesini bitirince sakince yazar', boost: 'coffee' }
      ]
    },
    {
      q: 'Alışveriş yaparken hangi modda?',
      opts: [
        { text: 'Hiç ihtiyacı olmayan ışıklı bir şey alır', boost: 'chaos' },
        { text: 'Arkadaşına da küçük bir hediye kapar', boost: 'loyalty' },
        { text: 'İndirim kodlarını herkesten önce bulur', boost: 'gossip' },
        { text: 'Sepeti doldurup almadan kapatır', boost: 'coffee' }
      ]
    },
    {
      q: 'Sabah uyanınca ilk 10 dakikası?',
      opts: [
        { text: '5 alarm erteleyip koşarak hazırlanır', boost: 'chaos' },
        { text: 'Sevdiklerine günaydın mesajı atar', boost: 'loyalty' },
        { text: 'Gece neler olmuş diye telefona bakar', boost: 'gossip' },
        { text: 'Kahve içmeden konuşmayı reddeder', boost: 'coffee' }
      ]
    },
    {
      q: 'Sence bu kişinin gizli süper gücü ne?',
      opts: [
        { text: 'Her anı unutulmaz bir anıya çevirmek', boost: 'chaos' },
        { text: 'Sırları mezara kadar saklamak', boost: 'loyalty' },
        { text: 'Kimsenin görmediği detayları yakalamak', boost: 'gossip' },
        { text: 'En stresli anda bile sakin kalabilmek', boost: 'coffee' }
      ]
    }
  ],
  en: [
    {
      q: 'What is their main vibe in the group chat?',
      opts: [
        { text: 'Cute chaos starter', boost: 'chaos' },
        { text: 'Free therapist for everyone', boost: 'loyalty' },
        { text: 'Breaking news reporter', boost: 'gossip' },
        { text: 'Silent reader who only drops memes', boost: 'coffee' }
      ]
    },
    {
      q: 'Their go-to café order?',
      opts: [
        { text: 'A colorful drink nobody can pronounce', boost: 'chaos' },
        { text: 'The exact same comforting hot latte', boost: 'loyalty' },
        { text: 'Iced coffee + people watching', boost: 'gossip' },
        { text: 'Double shot espresso (sleep is optional)', boost: 'coffee' }
      ]
    },
    {
      q: 'What are they doing at 11:45 PM on Friday?',
      opts: [
        { text: 'Starting a spontaneous last-minute plan', boost: 'chaos' },
        { text: 'Comforting a bestie on FaceTime', boost: 'loyalty' },
        { text: 'Investigating Stories like a detective', boost: 'gossip' },
        { text: 'Cozy tea/coffee & binge-watching', boost: 'coffee' }
      ]
    },
    {
      q: 'First reaction when drama happens?',
      opts: [
        { text: '“Wait, let’s see how wild this gets!”', boost: 'chaos' },
        { text: 'Immediately defends their bestie', boost: 'loyalty' },
        { text: 'Sends a 4-minute voice note recap', boost: 'gossip' },
        { text: 'Puts headphones on and chills', boost: 'coffee' }
      ]
    },
    {
      q: 'Their music taste in one line?',
      opts: [
        { text: 'Pop bangers straight into sad ballads', boost: 'chaos' },
        { text: 'Same nostalgic favorites for years', boost: 'loyalty' },
        { text: 'Every viral TikTok sound', boost: 'gossip' },
        { text: 'Lo-fi, indie & cozy café playlists', boost: 'coffee' }
      ]
    },
    {
      q: 'Their role when planning a trip?',
      opts: [
        { text: 'Packs 2 hours before the flight', boost: 'chaos' },
        { text: 'Books the hotel & keeps everyone safe', boost: 'loyalty' },
        { text: 'Finds every viral spot in town', boost: 'gossip' },
        { text: '“I’m just here to nap by the beach”', boost: 'coffee' }
      ]
    },
    {
      q: 'Their texting reply speed?',
      opts: [
        { text: 'Either 2 seconds or 2 business days', boost: 'chaos' },
        { text: 'Teleports immediately in emergencies', boost: 'loyalty' },
        { text: '0.1 seconds if there’s tea to spill', boost: 'gossip' },
        { text: 'Replies calmly after finishing coffee', boost: 'coffee' }
      ]
    },
    {
      q: 'Their shopping habit?',
      opts: [
        { text: 'Buys a shiny impulse item they don’t need', boost: 'chaos' },
        { text: 'Always picks up a small gift for a friend', boost: 'loyalty' },
        { text: 'Finds promo codes before anyone else', boost: 'gossip' },
        { text: 'Fills the online cart and closes the tab', boost: 'coffee' }
      ]
    },
    {
      q: 'First 10 minutes after waking up?',
      opts: [
        { text: 'Snoozes 5 alarms and sprints out', boost: 'chaos' },
        { text: 'Sends sweet good morning texts', boost: 'loyalty' },
        { text: 'Checks notifications for overnight updates', boost: 'gossip' },
        { text: 'Refuses to speak before coffee', boost: 'coffee' }
      ]
    },
    {
      q: 'Their secret superpower?',
      opts: [
        { text: 'Turning any day into a core memory', boost: 'chaos' },
        { text: 'Taking your secrets to the grave', boost: 'loyalty' },
        { text: 'Spotting clues nobody else noticed', boost: 'gossip' },
        { text: 'Staying chill under any pressure', boost: 'coffee' }
      ]
    }
  ]
};

function normalizeTraits(raw) {
  const sum = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
  const pct = {};
  let running = 0;
  TRAITS.forEach((t, idx) => {
    if (idx === TRAITS.length - 1) {
      pct[t.key] = Math.max(0, 100 - running);
    } else {
      pct[t.key] = Math.round((raw[t.key] / sum) * 100);
      running += pct[t.key];
    }
  });
  return pct;
}

/**
 * Harry Potter Evreni Ilhamli Büyülü İksir Kataloğu
 * Baskın özelliğe ve kombinasyonlara göre benzersiz isim + benzersiz renk paleti üretir.
 */
function resolveMagicalPotion(pct, isEn) {
  const sorted = [...TRAITS].sort((a, b) => pct[b.key] - pct[a.key]);
  const top = sorted[0];
  const second = sorted[1];
  const topVal = pct[top.key];

  // Balanced / Polyjuice
  if (topVal <= 30) {
    return {
      name: isEn ? '🌈 Polyjuice Vibe Elixir' : '🌈 Çok Özlü Vibe İksiri (Polyjuice)',
      lore: isEn ? 'Equal parts chaos, loyalty, tea & caffeine!' : 'Her ruh haline uyum sağlayan bukalemun iksiri!',
      colors: ['#EC4899', '#8B5CF6', '#34D399', 'rgba(236,72,153,0.65)']
    };
  }

  // Extreme single dominant trait (>= 42%)
  if (topVal >= 42) {
    if (top.key === 'chaos') {
      return {
        name: isEn ? '⚡ Felix Kaosicis (Liquid Luck & Trouble)' : '⚡ Felix Kaosicis (Şanslı Bela İksiri)',
        lore: isEn ? 'Golden sparks of pure impulsive magic!' : 'Bir damlası bile geceyi unutulmaz bir maceraya çevirir!',
        colors: ['#FF2E63', '#FF8E3C', '#FFD166', 'rgba(255,46,99,0.72)']
      };
    }
    if (top.key === 'loyalty') {
      return {
        name: isEn ? '💜 Amortentia Bestie Elixir' : '💜 Amortentia Dostluk İksiri',
        lore: isEn ? 'Smells like unconditional trust & 3 AM calls.' : 'Koşulsuz güven, sırdaşlık ve sonsuz dostluk kokar.',
        colors: ['#7C3AED', '#C026D3', '#F472B6', 'rgba(168,85,247,0.75)']
      };
    }
    if (top.key === 'gossip') {
      return {
        name: isEn ? '👀 Veritaserum Tea-Spill Serum' : '👀 Veritaserum Dedikodu Özü',
        lore: isEn ? 'No secret survives within 500 meters!' : 'Yalan dedektörü! Tüm gizli gerçekleri anında ortaya çıkarır.',
        colors: ['#EA580C', '#F59E0B', '#FDE047', 'rgba(245,158,11,0.72)']
      };
    }
    return {
      name: isEn ? '🍵 Draught of Iced Latte & Peace' : '🍵 Huzur & Buzlu Latte İksiri',
      lore: isEn ? 'Emerald chill energy powered by espresso.' : 'Zümrüt yeşili sakinlik ve sonsuz kafein büyüsü.',
      colors: ['#059669', '#14B8A6', '#67E8F9', 'rgba(20,184,166,0.72)']
    };
  }

  // Two-trait combinations (each combination has its own unique palette!)
  const pair = `${top.key}+${second.key}`;
  const combos = {
    'chaos+loyalty': {
      name: isEn ? '🔥 Phoenix Wing & Chaos Tonic' : '🔥 Anka Kuşu & Tatlı Bela İksiri',
      lore: isEn ? 'Chaotic ideas, fiercely loyal heart.' : 'Fikirleri çılgın, dostluğu ömürlük!',
      colors: ['#E11D48', '#9333EA', '#FB7185', 'rgba(225,29,72,0.7)']
    },
    'chaos+gossip': {
      name: isEn ? '🔮 Marauder’s Map Chaos Brew' : '🔮 Çapulcu Haritası & Kaos İksiri',
      lore: isEn ? 'Solemnly swearing they are up to no good!' : '“Yaramazlık peşindeyim” diyenlerin resmi iksiri!',
      colors: ['#F43F5E', '#FB923C', '#FBBF24', 'rgba(251,146,60,0.7)']
    },
    'chaos+coffee': {
      name: isEn ? '⚡ Espresso Patronum Overdrive' : '⚡ Espresso Patronum İksiri',
      lore: isEn ? '3 iced coffees deep & ready to sprint.' : 'Kafein + kaos = durdurulamayan enerji!',
      colors: ['#EC4899', '#10B981', '#A7F3D0', 'rgba(16,185,129,0.68)']
    },
    'loyalty+chaos': {
      name: isEn ? '🛡️ Gryffindor Ride-or-Die Potion' : '🛡️ Cesur Yürek Sırdaş İksiri',
      lore: isEn ? 'Will defend you & start trouble for you.' : 'Senin için her savaşa gözü kapalı girer.',
      colors: ['#7C3AED', '#FB7185', '#FDBA74', 'rgba(124,58,237,0.7)']
    },
    'loyalty+gossip': {
      name: isEn ? '🦉 Owl Post Secret Keeper' : '🦉 Baykuş Postası Sır İksiri',
      lore: isEn ? 'Knows all the tea, tells nobody else.' : 'Her şeyi bilir ama senin sırrını mezara götürür.',
      colors: ['#6366F1', '#F59E0B', '#FDE68A', 'rgba(99,102,241,0.7)']
    },
    'loyalty+coffee': {
      name: isEn ? '✨ Expecto Kafeinum Elixir' : '✨ Expecto Kafeinum Şurubu',
      lore: isEn ? 'Warm hugs, loyalty, and cozy café vibes.' : 'Sıcak bir kahve kadar güven veren ruh ikizi iksiri.',
      colors: ['#4F46E5', '#0EA5E9', '#6EE7B7', 'rgba(14,165,233,0.7)']
    },
    'gossip+chaos': {
      name: isEn ? '🗝️ Chamber of Secrets Tea Brew' : '🗝️ Sırlar Odası & Radar İksiri',
      lore: isEn ? 'Breaking news delivered at lightning speed!' : 'Son dakika haberlerini ışık hızıyla getirir!',
      colors: ['#D97706', '#F43F5E', '#FDA4AF', 'rgba(217,119,6,0.7)']
    },
    'gossip+loyalty': {
      name: isEn ? '📜 Pensieve Memory Elixir' : '📜 Düşünseli (Pensieve) İksiri',
      lore: isEn ? 'Remembers every single screenshot since 2019.' : '2019’dan kalma ekran görüntüsünü bile saklar.',
      colors: ['#F97316', '#8B5CF6', '#DDD6FE', 'rgba(139,92,246,0.7)']
    },
    'gossip+coffee': {
      name: isEn ? '🧋 Daily Prophet Brunch Potion' : '🧋 Gelecek Postası Kahve İksiri',
      lore: isEn ? 'Iced latte in one hand, hot tea in the other.' : 'Bir elinde buzlu kahve, diğerinde en taze haberler.',
      colors: ['#0D9488', '#F59E0B', '#FDE68A', 'rgba(13,148,136,0.7)']
    },
    'coffee+loyalty': {
      name: isEn ? '🌿 Liquid Serenity & Trust' : '🌿 Huzur & Güven İksiri',
      lore: isEn ? 'The calmest, kindest soul in the room.' : 'Ortamın en sakin, en güvenilir enerjisi.',
      colors: ['#059669', '#6366F1', '#C4B5FD', 'rgba(5,150,105,0.7)']
    }
  };

  return combos[pair] || {
    name: isEn ? '✨ Starlight Alchemy Brew' : '✨ Yıldız Tozu Simya İksiri',
    lore: isEn ? 'A rare magical blend of pure personality.' : 'Eşsiz bir kişilik karışımı!',
    colors: ['#8B5CF6', '#EC4899', '#38BDF8', 'rgba(139,92,246,0.7)']
  };
}

function buildPotionSVG(pct, potionMeta, fillRatio = 1) {
  const [c1, c2, c3, glow] = potionMeta.colors;
  const totalH = 112 * fillRatio;
  const topY = 186 - totalH;

  return `
    <svg width="155" height="188" viewBox="0 0 180 210" xmlns="http://www.w3.org/2000/svg"
         style="filter: drop-shadow(0 0 16px ${glow});" aria-label="Magical Potion Bottle">
      <defs>
        <linearGradient id="magicalLiquidGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="52%" stop-color="${c2}" />
          <stop offset="100%" stop-color="${c3}" />
        </linearGradient>
        <clipPath id="bottleClip">
          <path d="M72 34 L108 34 L108 62 C132 76 140 104 140 135 C140 168 122 186 90 186 C58 186 40 168 40 135 C40 104 48 76 72 62 Z" />
        </clipPath>
      </defs>
      <!-- Cork & Neck -->
      <rect x="74" y="14" width="32" height="18" rx="6" fill="#FDBA74" />
      <rect x="68" y="28" width="44" height="10" rx="5" fill="#EDE9FE" />

      <!-- Liquid Body -->
      <g clip-path="url(#bottleClip)">
        <rect x="40" y="34" width="100" height="155" fill="rgba(255,255,255,0.14)" />
        <rect x="40" y="${topY.toFixed(1)}" width="100" height="${(totalH + 2).toFixed(1)}" fill="url(#magicalLiquidGrad)" opacity="0.95" />
        <!-- Shimmering Magic Bubbles -->
        <circle cx="68" cy="145" r="5" fill="#FFFFFF" opacity="0.65">
          <animate attributeName="cy" values="170;88;170" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <circle cx="106" cy="125" r="3.8" fill="#FFFFFF" opacity="0.7">
          <animate attributeName="cy" values="160;80;160" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="88" cy="155" r="2.5" fill="#FDE68A" opacity="0.85">
          <animate attributeName="cy" values="175;95;175" dur="1.9s" repeatCount="indefinite" />
        </circle>
      </g>

      <!-- Bottle Outline & Glass Highlight -->
      <path d="M72 34 L108 34 L108 62 C132 76 140 104 140 135 C140 168 122 186 90 186 C58 186 40 168 40 135 C40 104 48 76 72 62 Z"
            fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4.5" />
      <path d="M58 105 C53 125 55 150 68 166" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.75" />
      <!-- Floating Stars -->
      <text x="26" y="75" font-size="16" fill="#FDE68A">✦</text>
      <text x="142" y="68" font-size="14" fill="#FDE68A">✨</text>
    </svg>
  `;
}

export async function renderPotionMode({ container, room, isOwner, submissions, ctx }) {
  const lang = getLang();
  const isEn = lang === 'en';
  const raw = { chaos: 25, loyalty: 25, gossip: 25, coffee: 25 };
  const vibeAnswers = Array(10).fill(-1);
  let lastCreatedPotion = null;
  let isBrewing = false;
  let brewStepText = '';

  function getAveragePct() {
    if (submissions.length === 0) return normalizeTraits(raw);
    const sums = { chaos: 0, loyalty: 0, gossip: 0, coffee: 0 };
    submissions.forEach((s) => {
      TRAITS.forEach((t) => {
        sums[t.key] += Number(s.payload.pct?.[t.key] || 25);
      });
    });
    return normalizeTraits(sums);
  }

  function applyVibeAnswersToRaw() {
    const base = { chaos: 8, loyalty: 8, gossip: 8, coffee: 8 };
    const qs = VIBE_QUESTIONS[lang];
    vibeAnswers.forEach((optIdx, qIdx) => {
      if (optIdx >= 0) {
        const boostKey = qs[qIdx]?.opts[optIdx]?.boost;
        if (boostKey) base[boostKey] += 22;
      }
    });
    Object.assign(raw, base);
  }

  function renderView() {
    const activePct = isOwner ? getAveragePct() : (lastCreatedPotion ? lastCreatedPotion.pct : normalizeTraits(raw));
    const potionMeta = resolveMagicalPotion(activePct, isEn);
    const qs = VIBE_QUESTIONS[lang];
    const answeredCount = vibeAnswers.filter((x) => x >= 0).length;

    container.innerHTML = `
      <div class="card">
        <h2 style="font-size:19px;">🧪 ${escapeHTML(room.nickname)}${isEn ? "'s Personality Potion" : '’in Kişilik İksiri'}</h2>
        <p class="muted-text">${submissions.length} ${isEn ? 'friends brewed a magical potion' : 'arkadaş büyülü iksirini hazırladı'}</p>
        ${isOwner ? `
          <div class="mt-12">
            <button type="button" class="btn btn-soft" id="potionQuickPreviewBtn">
              👀 ${isEn ? 'Preview as Friend (10-Q Potion)' : 'Arkadaş Gözüyle Önizle (10 Sorulu İksir)'}
            </button>
          </div>
        ` : ''}
      </div>

      <div class="potion-stage" id="potionStage">
        <div class="potion-svg-aura ${isBrewing ? 'is-brewing' : ''}" id="potionSvgWrap">
          ${buildPotionSVG(activePct, potionMeta, isBrewing ? 0.85 : 1)}
        </div>
        ${isBrewing ? `<div class="potion-brew-banner">${brewStepText}</div>` : ''}
        <div class="potion-name-badge" id="potionNameBadge">${potionMeta.name}</div>
        <p class="potion-lore" id="potionLore">${potionMeta.lore}</p>
        <div class="flag-grid mt-12" id="potionPills" style="justify-content:center;">
          ${TRAITS.map((t) => `
            <span class="flag-chip" style="border-color:${t.color}; background:rgba(255,255,255,0.92); font-size:11.5px; padding:6px 10px;">
              ${t.emoji} %${activePct[t.key]} ${isEn ? t.en : t.tr}
            </span>
          `).join('')}
        </div>
      </div>

      ${!isOwner && lastCreatedPotion ? `
        <div class="card" style="background:linear-gradient(135deg, #F5F3FF 0%, #FFF1F2 100%); text-align:center;">
          <h3 style="font-size:17px; margin-bottom:6px;">✨ ${isEn ? 'Your Potion Is Ready!' : 'Büyülü İksirin Hazır!'}</h3>
          <p class="muted-text mb-12" style="font-size:12.5px;">${escapeHTML(lastCreatedPotion.potionName)}</p>
          <button type="button" class="btn btn-mint" id="pinPotionToFridgeBtn">
            📌 ${isEn ? 'Pin Potion Snapshot to Fridge 🧪' : 'İksir Fotoğrafını Buzdolabına As 🧪'}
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
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <h3 style="font-size:16px;">⚡ ${isEn ? '10 Quick Vibe Questions' : '10 Hızlı Vibe Sorusu'}</h3>
            <span class="pill-btn pill-btn--soft" style="font-size:11px;">${answeredCount}/10</span>
          </div>
          ${qs.map((item, qIdx) => `
            <div style="margin-bottom:10px; padding:10px; background:#FCFAFF; border-radius:14px; border:1px solid var(--border-soft);">
              <div style="font-weight:800; font-size:13px; margin-bottom:6px;">${qIdx + 1}. ${escapeHTML(item.q)}</div>
              <div style="display:flex; flex-direction:column; gap:5px;">
                ${item.opts.map((opt, oIdx) => `
                  <button type="button" class="flag-chip ${vibeAnswers[qIdx] === oIdx ? 'is-green' : ''}" style="text-align:left; border-radius:10px; font-size:12px;" data-vibe-q="${qIdx}" data-vibe-opt="${oIdx}">
                    <strong>${['A', 'B', 'C', 'D'][oIdx]})</strong> ${escapeHTML(opt.text)}
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}

          <h3 style="font-size:16px; margin:14px 0 10px;">🎨 ${isEn ? 'Fine-Tune Sliders (Optional)' : 'İnce Ayar Yap (İsteğe Bağlı)'}</h3>
          ${TRAITS.map((t) => `
            <div class="slider-row">
              <div class="slider-header">
                <span>${t.emoji} ${isEn ? t.en : t.tr}</span>
                <span id="val_${t.key}" style="color:${t.color};">%${activePct[t.key]}</span>
              </div>
              <input type="range" min="5" max="100" value="${raw[t.key]}" class="range-slider" data-trait="${t.key}" />
            </div>
          `).join('')}

          <div class="input-group mt-12">
            <label class="input-label" for="potionAuthor">${isEn ? 'Your Nickname' : 'İsmin'}</label>
            <input id="potionAuthor" class="text-input" type="text" maxlength="24" placeholder="${isEn ? 'Anonymous Wizard' : 'Anonim Büyücü'}" />
          </div>

          <button type="button" class="btn btn-primary" id="submitPotionBtn" ${isBrewing ? 'disabled' : ''}>
            🪄 ${isEn ? 'Brew Magical Potion!' : 'İksiri Hazırla & Büyü Yap!'}
          </button>
        </div>
      ` : ''}

      ${submissions.length > 0 ? `
        <div class="card">
          <h3 style="font-size:16px; margin-bottom:10px;">💌 ${isEn ? 'Brewed Potions' : 'Hazırlanan İksirler'}</h3>
          ${submissions.map((s) => `
            <div class="leaderboard-item" style="flex-direction:column; align-items:flex-start; gap:6px;">
              <div style="display:flex; justify-content:space-between; width:100%; align-items:center; gap:8px;">
                <strong>${escapeHTML(s.author)}</strong>
                <span style="font-size:12px; color:var(--lilac-deep); font-weight:800; text-align:right;">${escapeHTML(s.payload.potionName)}</span>
              </div>
              <div style="font-size:12px; color:var(--text-muted);">
                ${TRAITS.map((t) => `${t.emoji} %${s.payload.pct[t.key]}`).join(' • ')}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <button type="button" class="btn btn-story" id="potionStoryBtn">
        📸 ${isEn ? 'Create / Download Story Card' : 'Story İçin Kart Oluştur / İndir'}
      </button>
    `;

    bindEvents();
  }

  function updateLivePotion() {
    const pct = normalizeTraits(raw);
    const meta = resolveMagicalPotion(pct, isEn);
    document.getElementById('potionSvgWrap').innerHTML = buildPotionSVG(pct, meta, 1);
    document.getElementById('potionNameBadge').textContent = meta.name;
    document.getElementById('potionLore').textContent = meta.lore;
    document.getElementById('potionPills').innerHTML = TRAITS.map((t) => `
      <span class="flag-chip" style="border-color:${t.color}; background:rgba(255,255,255,0.92); font-size:11.5px; padding:6px 10px;">
        ${t.emoji} %${pct[t.key]} ${isEn ? t.en : t.tr}
      </span>
    `).join('');
    TRAITS.forEach((t) => {
      const el = document.getElementById(`val_${t.key}`);
      if (el) el.textContent = `%${pct[t.key]}`;
    });
  }

  async function runBrewingAnimation(author, pct, potionMeta) {
    isBrewing = true;
    const steps = isEn
      ? ['1/3: Gathering stardust & memories... ✨', '2/3: Distilling magical traits... 🫧', '3/3: Sealing the Hogwarts spell... ⚡']
      : ['1/3: Yıldız tozu ve anılar ekleniyor... ✨', '2/3: Kişilik özleri damıtılıyor... 🫧', '3/3: Büyü mühürleniyor... ⚡'];

    document.getElementById('potionStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    for (const msg of steps) {
      brewStepText = msg;
      renderView();
      await new Promise((r) => setTimeout(r, 700));
    }

    isBrewing = false;
    brewStepText = '';
    await DB.addSubmission({
      roomSlug: room.slug,
      author,
      payload: { mode: 'potion', pct, potionName: potionMeta.name, colors: potionMeta.colors }
    });
    lastCreatedPotion = { author, pct, potionName: potionMeta.name, colors: potionMeta.colors };
    ctx.markCompleted?.('potion');
    ctx.showToast(isEn ? `Brewed: ${potionMeta.name}! ✨` : `Hazır: ${potionMeta.name}! ✨`);
    submissions.unshift({ id: `tmp_${Date.now()}`, author, payload: { mode: 'potion', pct, potionName: potionMeta.name } });
    renderView();
  }

  function bindEvents() {
    const quickPreview = document.getElementById('potionQuickPreviewBtn');
    if (quickPreview) {
      quickPreview.addEventListener('click', () => {
        window.location.hash = `#/?hub=${encodeURIComponent(room.slug)}&mode=potion&guest=1`;
      });
    }

    container.querySelectorAll('[data-vibe-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        vibeAnswers[Number(btn.dataset.vibeQ)] = Number(btn.dataset.vibeOpt);
        applyVibeAnswersToRaw();
        lastCreatedPotion = null;
        renderView();
      });
    });

    container.querySelectorAll('[data-trait]').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        raw[e.target.dataset.trait] = Number(e.target.value);
        lastCreatedPotion = null;
        updateLivePotion();
      });
    });

    const submitBtn = document.getElementById('submitPotionBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        if (isBrewing) return;
        const author = document.getElementById('potionAuthor').value.trim() || (isEn ? 'Anonymous Wizard' : 'Anonim Büyücü');
        const check = validateCleanInput(author, isEn ? 'Nickname' : 'İsim');
        if (!check.ok) return ctx.showToast(check.message);

        const pct = normalizeTraits(raw);
        const potionMeta = resolveMagicalPotion(pct, isEn);
        await runBrewingAnimation(author, pct, potionMeta);
      });
    }

    const pinBtn = document.getElementById('pinPotionToFridgeBtn');
    if (pinBtn && lastCreatedPotion) {
      pinBtn.addEventListener('click', async () => {
        await DB.addSubmission({
          roomSlug: room.slug,
          author: lastCreatedPotion.author,
          payload: {
            mode: 'fridge',
            kind: 'potion',
            sticker: '🧪',
            potionName: lastCreatedPotion.potionName,
            pct: lastCreatedPotion.pct,
            x: Math.round(20 + Math.random() * 60),
            y: Math.round(22 + Math.random() * 58)
          }
        });
        pinBtn.disabled = true;
        pinBtn.textContent = isEn ? 'Pinned to Fridge! ✓' : 'Buzdolabına Asıldı! ✓';
        ctx.showToast(isEn ? 'Potion Polaroid pinned to the fridge! 🧪📌' : 'İksir Polaroidi buzdolabına asıldı! 🧪📌');
      });
    }

    const nextBtn = document.getElementById('nextHubGameBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => ctx.goToNextInHub?.('potion'));
    }

    document.getElementById('potionStoryBtn').addEventListener('click', () => {
      const pct = isOwner ? getAveragePct() : (lastCreatedPotion ? lastCreatedPotion.pct : normalizeTraits(raw));
      const potionMeta = resolveMagicalPotion(pct, isEn);
      const bodyHtml = `
        <div style="text-align:center; margin-bottom:10px;">
          <div style="display:inline-block; background:#F5F3FF; color:#7C3AED; padding:8px 14px; border-radius:999px; font-weight:800; font-size:13px;">
            ${potionMeta.name}
          </div>
          <p style="font-size:11.5px; color:#6E657E; margin-top:4px;">${potionMeta.lore}</p>
        </div>
        ${TRAITS.map((t) => `
          <div style="margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; margin-bottom:3px;">
              <span>${t.emoji} ${isEn ? t.en : t.tr}</span>
              <span>%${pct[t.key]}</span>
            </div>
            <div style="height:10px; background:#F3F4F6; border-radius:999px; overflow:hidden;">
              <div style="width:${pct[t.key]}%; height:100%; background:${t.color}; border-radius:999px;"></div>
            </div>
          </div>
        `).join('')}
      `;

      generateStoryCard({
        badge: isEn ? '🧪 Magical Potion' : '🧪 Büyülü Kişilik İksiri',
        title: isEn ? `${escapeHTML(room.nickname)}'s Formula` : `${escapeHTML(room.nickname)}’in Formülü`,
        subtitle: `${submissions.length} ${isEn ? 'friends brewed' : 'arkadaşın iksiri'}`,
        bodyHtml,
        filename: `vibezzy-potion-${room.slug}.png`,
        onToast: ctx.showToast
      });
    });
  }

  renderView();
}
