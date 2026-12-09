/**
 * Google AdSense Uyumlu Yasal & Bilgilendirme Sayfalari (legal.js)
 */

const LEGAL_DOCS = {
  privacy: {
    title: '🔒 Gizlilik Politikası',
    body: `
      <p><strong>Son Güncelleme:</strong> 2026</p>
      <p><strong>Vibezzy</strong> olarak ziyaretçilerimizin gizliliğine önem veriyoruz. Platformumuz üyelik veya şifre gerektirmeden çalışır.</p>
      <h4>1. Toplanan Veriler</h4>
      <p>Oyun odası oluştururken girdiğiniz takma ad (rumuz) ve arkadaşlarınızın bıraktığı eğlenceli notlar/yanıtlar yalnızca oyun deneyimini sunmak amacıyla tarayıcı belleğinde (LocalStorage) veya bulut veritabanında saklanır. Gerçek ad, e-posta veya telefon numarası talep edilmez.</p>
      <h4>2. Üçüncü Taraf Reklamlar (Google AdSense)</h4>
      <p>Sitemizde gelecekte veya aktif olarak Google AdSense reklamları gösterilebilir. Google, kullanıcılara ilgi alanlarına göre reklam sunmak için çerezler (DoubleClick çerezi dahil) kullanabilir. Google reklam ayarlarından kişiselleştirilmiş reklamları dilediğiniz zaman devre dışı bırakabilirsiniz.</p>
      <h4>3. İletişim</h4>
      <p>Gizlilikle ilgili sorularınız için bizimle <strong>iletisim@vibezzy.fun</strong> adresinden iletişime geçebilirsiniz.</p>
    `
  },
  terms: {
    title: '📜 Kullanım Koşulları',
    body: `
      <p>Vibezzy'yi kullanarak aşağıdaki kuralları kabul etmiş sayılırsınız:</p>
      <ul>
        <li>Platform tamamen eğlence ve arkadaşlık amaçlıdır.</li>
        <li>Hakaret, nefret söylemi, zorbalık, tehdit veya yasa dışı içerik paylaşmak kesinlikle yasaktır.</li>
        <li>Oda sahipleri kendilerine gelen içerikleri diledikleri zaman silebilir.</li>
        <li>Vibezzy, kullanıcılar tarafından oluşturulan içeriklerden doğabilecek anlaşmazlıklarda moderasyon ve içeriği kaldırma hakkını saklı tutar.</li>
      </ul>
    `
  },
  cookies: {
    title: '🍪 Çerez Politikası',
    body: `
      <p>Vibezzy, size kesintisiz ve girişsiz bir deneyim sunmak için tarayıcı depolama teknolojilerini (LocalStorage ve zorunlu çerezler) kullanır.</p>
      <ul>
        <li><strong>Zorunlu Depolama:</strong> Oluşturduğunuz odaların size ait olduğunu doğrulayan gizli sahiplik anahtarını (token) cihazınızda saklar.</li>
        <li><strong>Reklam Çerezleri:</strong> Google AdSense gibi reklam ortaklarımız, alakalı reklamlar göstermek amacıyla çerez kullanabilir.</li>
      </ul>
      <p>Tarayıcı ayarlarınızdan çerezleri ve site verilerini istediğiniz zaman temizleyebilirsiniz.</p>
    `
  },
  about: {
    title: '✨ Hakkımızda & İletişim',
    body: `
      <p><strong>Vibezzy</strong>, arkadaş gruplarının Instagram Story, TikTok ve WhatsApp üzerinden birbirini daha eğlenceli tanıması için tasarlanmış sıcak, renkli ve ücretsiz bir sosyal mini oyun platformudur.</p>
      <p>Üyelik yok, karmaşa yok: Sadece takma adını yaz, linkini kap ve arkadaşlarının senin hakkındaki tatlı (ve komik) yorumlarını topla!</p>
      <p><strong>İletişim &amp; İş Birliği:</strong><br/>📧 iletisim@vibezzy.fun</p>
    `
  }
};

export function openLegalModal(type, openModalFn) {
  const doc = LEGAL_DOCS[type] || LEGAL_DOCS.about;
  openModalFn(`
    <div class="legal-modal">
      <h2 style="margin-bottom: 12px;">${doc.title}</h2>
      <div style="font-size: 13.5px; line-height: 1.6; color: var(--text-muted); display: flex; flex-direction: column; gap: 10px;">
        ${doc.body}
      </div>
    </div>
  `);
}
