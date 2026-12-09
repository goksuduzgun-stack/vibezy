/**
 * Bilingual Translation Helper (TR & EN) — i18n.js
 */

const LS_LANG_KEY = 'vibezzy_lang_v1';

export function getLang() {
  return localStorage.getItem(LS_LANG_KEY) || 'tr';
}

export function setLang(lang) {
  localStorage.setItem(LS_LANG_KEY, lang === 'en' ? 'en' : 'tr');
}

export const TEXT = {
  tr: {
    myRooms: 'Alanlarım',
    heroPill: '✨ Giriş Yok • Kişisel Vibe Alanı',
    heroTitle: 'Kendi Vibe Alanını Kur, Story’de Viral Ol!',
    heroSub: 'Takma adını yaz; arkadaşların testini çözsün, kişilik iksirini karıştırsın, mektup yazsın ve buzdolabını süslesin!',
    nicknameLabel: 'Takma Adın (Rumuz)',
    nicknamePlaceholder: 'Örn: Göksu, Melis, Kaan...',
    createHubBtn: '✨ Kişisel Vibe Alanımı Oluştur',
    orQuickStart: 'Veya tek bir oyunla hızlı başla:',
    backHome: '← Ana Sayfa',
    backHub: '← Vibe Alanına Dön',
    shareHubTitle: '🌟 Hepsini Birden Gönder (Tüm Vibe Alanı)',
    shareSingleBtn: '🎯 Sadece Bunu Paylaş',
    copyBtn: 'Kopyala',
    copiedToast: "Link kopyalandı! Şimdi Instagram Story'de paylaş 🎉",
    previewFriend: '👀 Arkadaş Gözüyle Önizle',
    backOwner: '👑 Sahip Görünümüne Dön',
    storyBtn: '📸 Story İçin Kart Oluştur / İndir',
    adLabel: 'Sponsorlu Alan • Google AdSense',
    adHint: 'Özel alan adı bağlandığında burada reklam gösterilecek',
    notFoundTitle: 'Alan Bulunamadı',
    notFoundDesc: 'Bu link silinmiş veya henüz oluşturulmamış olabilir.',
    createOwn: '✨ Sen de Oluştur',
    myRoomsTitle: '🎒 Oluşturduğum Vibe Alanları',
    noRooms: 'Henüz bir alan oluşturmadın. Ana sayfadan 1 saniyede oluşturabilirsin! ✨',
    openBtn: 'Aç →',
    needNickname: 'Önce tatlı bir takma ad yazmalısın! ✨',
    roomReady: 'Vibe Alanın hazır! Modülleri düzenleyip paylaşabilirsin 🎉',
    dashboardTitle: '🎨 Benim Vibe Alanım',
    dashboardSub: 'İstediğin modülleri ayarla; ister hepsini tek linkle, ister tek tek paylaş!',
    openModuleBtn: 'Aç / Düzenle →',
    hubChecklistTitle: '✨ Senin İçin Hazırlanan Oyunlar',
    hubChecklistSub: 'Sırayla hepsini tamamla veya dilediğinden başla!',
    completedBadge: 'Tamamlandı ✓',
    playNowBadge: 'Oyna →',
    modes: {
      quiz: { title: 'Arkadaşlık Testi (10 Soru)', desc: '10 soruluk Red/Green Flag veya Hayatta Kalma testi!' },
      potion: { title: 'Kişilik İksiri (10 Soru)', desc: '10 hızlı soruyla kişilik kokteylini karıştır & buzdolabına as!' },
      whyfriends: { title: 'Neden Arkadaşız?', desc: 'Mektup yaz, koleksiyon kartı & buzdolabı zarfı olarak as!' },
      fridge: { title: 'Buzdolabı & Anı Panosu', desc: 'Stickerlar, mektuplar ve iksir Polaroidleri burada toplanır!' }
    }
  },
  en: {
    myRooms: 'My Hubs',
    heroPill: '✨ No Login • Personal Vibe Hub',
    heroTitle: 'Build Your Vibe Hub, Go Viral on Stories!',
    heroSub: 'Enter your nickname; let friends take your 10-Q quiz, brew your potion, write a letter, and decorate your fridge!',
    nicknameLabel: 'Your Nickname',
    nicknamePlaceholder: 'e.g., Alex, Maya, Deniz...',
    createHubBtn: '✨ Create My Vibe Hub',
    orQuickStart: 'Or jump straight into a single game:',
    backHome: '← Home',
    backHub: '← Back to Vibe Hub',
    shareHubTitle: '🌟 Share All-in-One Vibe Hub',
    shareSingleBtn: '🎯 Share Only This',
    copyBtn: 'Copy',
    copiedToast: 'Link copied! Share it on your Instagram Story 🎉',
    previewFriend: '👀 Preview as Friend',
    backOwner: '👑 Back to Owner View',
    storyBtn: '📸 Create / Download Story Card',
    adLabel: 'Sponsored • Google AdSense',
    adHint: 'Ads will appear here once your custom domain is connected',
    notFoundTitle: 'Hub Not Found',
    notFoundDesc: 'This link may have been deleted or does not exist yet.',
    createOwn: '✨ Create Yours',
    myRoomsTitle: '🎒 My Vibe Hubs',
    noRooms: 'You have not created any hubs yet. Create one in 1 second from Home! ✨',
    openBtn: 'Open →',
    needNickname: 'Please enter a cute nickname first! ✨',
    roomReady: 'Your Vibe Hub is ready! Customize and share 🎉',
    dashboardTitle: '🎨 My Vibe Hub Dashboard',
    dashboardSub: 'Set up any modules you want; share the full hub or each game individually!',
    openModuleBtn: 'Open / Edit →',
    hubChecklistTitle: '✨ Vibe Hub Checklist',
    hubChecklistSub: 'Play through all of them in one session or pick any game!',
    completedBadge: 'Done ✓',
    playNowBadge: 'Play →',
    modes: {
      quiz: { title: 'Friendship Quiz (10 Qs)', desc: '10-question Red/Green Flag or Survival Scenario!' },
      potion: { title: 'Personality Potion (10 Qs)', desc: 'Answer 10 fun questions to brew & pin to the fridge!' },
      whyfriends: { title: 'Why Are We Friends?', desc: 'Write a sweet letter & pin it as a folded envelope!' },
      fridge: { title: 'Fridge Scrapbook', desc: 'Stickers, folded letters & potion Polaroids live here!' }
    }
  }
};

export function t() {
  return TEXT[getLang()];
}
