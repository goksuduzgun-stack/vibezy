# ✨ Vibezzy — Arkadaşlık Mini Oyunları & Sosyal Pano

**Vibezzy**, kullanıcıların kayıt veya giriş yapmadan saniyeler içinde kendi kişisel oda bağlantısını oluşturup arkadaşlarıyla etkileşimli mini oyunlar oynayabildiği, gelen yanıtları görüntüleyebildiği ve sonuçları **Instagram Story (9:16)** formatında görsel kartlara dönüştürebildiği mobil öncelikli bir web uygulamasıdır.

## 🎯 Amaç
Arkadaş grupları arasında eğlenceli, hızlı ve paylaşılabilir sosyal etkileşimler yaratmak; herkesin tek bir link üzerinden anonim ya da takma adla katılabileceği mini oyunlar sunmak ve ortaya çıkan sonuçları tek tıkla sosyal medyada paylaşılabilir PNG kartlarına dönüştürmektir.

## 🎮 Oyun Modları
- **🚩 Red Flag / Kişilik Testi (`js/modes/quiz.js`):** Arkadaşların senin hakkındaki sorulara verdiği yanıtları ve eğlenceli analizleri toplar.
- **🧪 Kişilik İksiri (`js/modes/potion.js`):** Arkadaşlarının senin kişiliğini hangi özelliklerden/malzemelerden oluşan bir iksirle tanımladığını gösterir.
- **💌 Neden Arkadaşız? (`js/modes/whyfriends.js`):** Arkadaşlarının seninle neden arkadaş olduğunu anlatan kısa notlar ve mesajlar bırakmasını sağlar.
- **🧲 Buzdolabı Panosu (`js/modes/fridge.js`):** Arkadaşlarının buzdolabına magnet, etiket ve küçük notlar yapıştırarak ortak bir sosyal pano oluşturmasına imkân tanır.

## ✨ Öne Çıkan Özellikler
- **Üyeliksiz Hızlı Başlangıç:** Takma ad ile anında benzersiz bir oda linki (`#/?hub=...`) oluşturma.
- **9:16 Instagram Story Kartı:** `html2canvas` ile oyun sonuçlarını ve gelen yanıtları doğrudan PNG olarak dışa aktarma (`js/storyCard.js`).
- **Çoklu Dil Desteği:** Türkçe (`TR`) ve İngilizce (`EN`) arayüz desteği (`js/i18n.js`).
- **İçerik Güvenliği:** Kullanıcı girdileri için yerleşik küfür/hakaret filtresi (`js/profanity.js`) ve HTML kaçış koruması.
- **Esnek Veri Katmanı:** Varsayılan olarak `LocalStorage` üzerinde çalışan, istenildiğinde `USE_SUPABASE = true` ayarıyla canlı **Supabase** veritabanına geçirilebilen modüler yapı (`js/db.js`).
- **Mobil Öncelikli Tasarım:** Masaüstünde telefon çerçevesi görünümü, mobilde tam ekran uyumlu arayüz (`css/styles.css`).

## 📁 Proje Yapısı
```text
Vibezzy/
├── index.html            # Ana uygulama kabuğu
├── ads.txt               # Reklam yetkilendirme dosyası
├── css/
│   └── styles.css        # Mobil öncelikli tema ve bileşen stilleri
└── js/
    ├── app.js            # Yönlendirme, oda yönetimi ve ana akış
    ├── db.js             # LocalStorage / Supabase veri katmanı
    ├── i18n.js           # TR / EN dil sözlüğü
    ├── legal.js          # Gizlilik, kullanım koşulları, çerez ve hakkımızda modalları
    ├── profanity.js      # Metin doğrulama ve filtreleme
    ├── storyCard.js      # 9:16 Story kartı oluşturucu
    └── modes/
        ├── fridge.js     # Buzdolabı modu
        ├── potion.js     # Kişilik iksiri modu
        ├── quiz.js       # Red flag / Quiz modu
        └── whyfriends.js # Neden arkadaşız modu
```

## 🚀 Yerelde Çalıştırma
Uygulama ES modülleri (`type="module"`) kullandığı için basit bir statik sunucu üzerinden çalıştırılmalıdır:

```bash
npx serve .
# veya
python -m http.server 8080
```
