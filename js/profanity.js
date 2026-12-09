/**
 * Hafif Istemci Tarafi Turkce Argo & Kufur Filtresi (profanity.js)
 * AdSense politikalarina uyum ve guvenli topluluk deneyimi icin.
 */

const BLOCKED_ROOTS = [
  'amk', 'aq', 'mk', 'orospu', 'oruspu', 'pic', 'piç', 'sik', 'yarrak',
  'yarak', 'göt', 'gotveren', 'ibne', 'pezevenk', 'kahpe', 'kaltak',
  'sürtük', 'surtuk', 'puşt', 'pust', 'gerizekali', 'gerizekalı',
  'aptal', 'salak', 'mal', 'öküz', 'okuz', 'şerefsiz', 'serefsiz',
  'haysiyetsiz', 'bok', 'fuck', 'shit', 'bitch', 'asshole'
];

function normalizeForCheck(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/[^a-zçğıöşü\s]/g, ' ');
}

export function containsProfanity(text) {
  const normalized = normalizeForCheck(text);
  const words = normalized.split(/\s+/).filter(Boolean);
  return words.some((word) =>
    BLOCKED_ROOTS.some((bad) => word === bad || (bad.length >= 4 && word.includes(bad)))
  );
}

export function validateCleanInput(text, fieldName = 'Metin') {
  if (containsProfanity(text)) {
    return {
      ok: false,
      message: `${fieldName} içinde uygunsuz ifadeler tespit edildi. Lütfen daha tatlı bir dil kullan! 💕`
    };
  }
  return { ok: true };
}
