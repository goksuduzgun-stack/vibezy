/**
 * 9:16 Instagram Story Kart Olusturucu (storyCard.js)
 * html2canvas ile 360x640 sahneyi 3x olcekte (1080x1920 PNG) render eder.
 */

export async function generateStoryCard({
  badge = '✨ Vibezzy',
  title = 'Arkadaşlık Raporu',
  subtitle = '',
  bodyHtml = '',
  footerNote = 'Sen de kendi linkini oluştur 👉 vibezzy.fun',
  filename = 'vibezzy-story.png',
  onToast
}) {
  if (typeof window.html2canvas !== 'function') {
    onToast?.('Story aracı yükleniyor, lütfen birkaç saniye sonra tekrar dene ⏳');
    return;
  }

  const stage = document.getElementById('storyStage');
  stage.innerHTML = `
    <div class="story-canvas" id="storyCaptureTarget">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="background:rgba(255,255,255,0.9); padding:7px 14px; border-radius:999px; font-weight:800; font-size:13px; color:#7C3AED;">
          ${badge}
        </span>
        <span style="font-size:18px;">💖✨</span>
      </div>

      <div class="story-inner-card">
        <div style="text-align:center;">
          <h2 style="font-family:'Fredoka',sans-serif; font-size:22px; color:#2D2638; margin-bottom:4px;">${title}</h2>
          ${subtitle ? `<p style="font-size:13px; color:#6E657E; font-weight:700;">${subtitle}</p>` : ''}
        </div>
        <div style="margin-top:6px;">
          ${bodyHtml}
        </div>
      </div>

      <div style="text-align:center; background:rgba(255,255,255,0.85); padding:10px 14px; border-radius:18px;">
        <p style="font-size:12px; font-weight:800; color:#7C3AED;">${footerNote}</p>
      </div>
    </div>
  `;

  try {
    onToast?.('Story kartın hazırlanıyor... 🎨');
    const target = document.getElementById('storyCaptureTarget');
    const canvas = await window.html2canvas(target, {
      scale: 3,
      useCORS: true,
      backgroundColor: null
    });

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();

    onToast?.('9:16 Story kartın indirildi! Instagram Story’de paylaşabilirsin 🎉');
  } catch (err) {
    console.error('Story card error:', err);
    onToast?.('Kart oluşturulurken bir hata oldu, tekrar dener misin? 🥺');
  } finally {
    stage.innerHTML = '';
  }
}
