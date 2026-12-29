import { CODES } from './domain.mjs';
import { direction, normalizeLanguage } from './locale-registry.mjs';

const hints = {
  zh: '点图或文字可多选。左右以自己为准（背面图），再点选具体部位。',
  en: 'Select one or more pictures or labels. Choose your side (shown from behind) and the area separately.',
  es: 'Puedes pulsar varias imágenes o etiquetas. Elige por separado tu lado (vista desde atrás) y la zona.',
  fr: 'Touchez une ou plusieurs images ou légendes. Choisissez séparément votre côté (vu de dos) et la zone.',
  ru: 'Можно выбрать несколько рисунков или подписей. Отдельно укажите сторону (вид сзади) и область боли.',
  ar: 'يمكنك اختيار عدة صور أو تسميات. حدّد الجهة بالنسبة إليك (منظر من الخلف) وموضع الألم كلًا على حدة.',
  hi: 'एक या अधिक चित्र या नाम चुनें। अपनी तरफ़ (पीछे से दिखाया गया है) और दर्द की जगह अलग-अलग चुनें।',
  ur: 'ایک یا زیادہ تصاویر یا نام منتخب کریں۔ اپنی سمت (پیچھے سے دکھائی گئی ہے) اور درد کی جگہ الگ الگ چنیں۔'
};
const escapeHTML = text => String(text ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Side diagrams face away from the viewer. Front views identify a region only.
const side = 'M32 6C18 6 12 15 12 29C12 43 18 52 32 53Z';
const zones = {
  left: side,
  right: 'M36 6C50 6 56 15 56 29C56 43 50 52 36 53Z',
  bilateral: 'M30 6C17 7 12 16 12 29C12 42 18 51 30 53ZM38 6C51 7 56 16 56 29C56 42 50 51 38 53Z',
  forehead: 'M15 23Q17 8 34 8Q51 8 53 23Q34 19 15 23Z',
  temple: 'M13 22L19 21L18 33L14 35Q12 29 13 22ZM55 22L49 21L50 33L54 35Q56 29 55 22Z',
  behind_eye: 'M16 31a9 7 0 1 0 18 0a9 7 0 1 0 -18 0M34 31a9 7 0 1 0 18 0a9 7 0 1 0 -18 0',
  back_head: 'M14 36C27 31 41 31 54 36Q51 53 34 53Q17 53 14 36Z',
  whole_head: 'M34 6C18 6 12 15 12 29C12 44 19 53 34 53C49 53 56 44 56 29C56 15 50 6 34 6Z'
};
const rear = 'M34 3C17 3 9 14 10 30C10 43 16 56 34 56C52 56 58 43 58 30C59 14 51 3 34 3Z';
const front = 'M34 3C17 3 9 14 10 30L13 42C15 49 27 61 34 61S53 49 55 42L58 30C59 14 51 3 34 3Z';
const features = '<path d="M18 26Q24 23 30 26M38 26Q44 23 50 26M19 31Q25 28 30 31M38 31Q43 28 49 31M34 34L32 40L36 41M28 47Q34 49 40 47" fill="none"/><path d="M25 31v1M43 31v1" stroke-width="3"/>';
function diagram(code) {
  const face = ['forehead', 'temple', 'behind_eye'].includes(code);
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 68 68" width="52" height="52" fill="#f2f8f6" stroke="#42645f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#d3e7e1" d="M3 65L18 60Q23 58 23 48H45Q45 58 50 60L65 65M11 31C2 24 5 46 15 44M57 31C66 24 63 46 53 44"/>
    <path d="${face ? front : rear}"/>
    <path d="${zones[code] || ''}" fill="#faad81" stroke="#b64a22" stroke-width="1.5"/>
    ${face ? features : ''}
  </svg>`;
}

// Keep one native checkbox per code. The diagram and text share its label and event path.
export function renderPainMap(lang, T, selected = []) {
  const language = normalizeLanguage(lang);
  const current = new Set(Array.isArray(selected) ? selected : []);
  const tiles = CODES.location.map(code =>
    `<label class="chip" data-pain-zone="${code}"><input name="location" value="${code}" type="checkbox"${current.has(code) ? ' checked' : ''}>${diagram(code)}<span dir="${direction(language)}">${escapeHTML(T(code))}</span></label>`
  ).join('');
  return `<fieldset class="full" data-pain-map><legend>${escapeHTML(T('location'))}</legend><p class="pain-hint">${hints[language]}</p><div class="pain-layout"><div class="chips" dir="ltr">${tiles}</div></div></fieldset>`;
}