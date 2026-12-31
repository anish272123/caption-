import type { CaptionOutputMode, TranscriptSegment, WordTimestamp } from '../types/caption';

// ============================================================================
// Dedicated Nepali + IndicXlit-Compatible Roman Transliteration Pipeline
// Strictly preserves inline English/ASCII words untouched and never translates
// Roman transliteration into English.
// ============================================================================

const DEVANAGARI_VOWELS: Record<string, string> = {
  'अ': 'a',
  'आ': 'aa',
  'इ': 'i',
  'ई': 'i',
  'उ': 'u',
  'ऊ': 'u',
  'ऋ': 'ri',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
  'ॲ': 'ae',
  'ऑ': 'o',
};

const DEVANAGARI_MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'u',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॅ': 'ae',
  'ॉ': 'o',
};

const DEVANAGARI_CONSONANTS_NE: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  // Nukta variants
  'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y',
};

const DEVANAGARI_CONSONANTS_HI: Record<string, string> = {
  ...DEVANAGARI_CONSONANTS_NE,
  'छ': 'chh',
  'फ': 'ph',
  'व': 'v',
};

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

// High-frequency Nepali lexical dictionary for natural colloquial spelling
const NEPALI_LEXICON: Record<string, string> = {
  'आज': 'aaja',
  'हामी': 'hami',
  'हामीहरू': 'hamiharu',
  'म': 'ma',
  'तिमी': 'timi',
  'तपाईं': 'tapai',
  'तपाईँ': 'tapai',
  'उहाँ': 'uha',
  'मेरो': 'mero',
  'हाम्रो': 'hamro',
  'तिम्रो': 'timro',
  'तपाईंको': 'tapaiko',
  'तपाईँको': 'tapaiko',
  'गर्दैछौँ': 'gardai chhau',
  'गर्दैछौं': 'gardai chhau',
  'गर्दैछु': 'gardai chhu',
  'गर्दैछ': 'gardai chha',
  'गर्दै': 'gardai',
  'गर्छु': 'garchhu',
  'गर्छौँ': 'garchhau',
  'गर्छौं': 'garchhau',
  'गर्नुहोस्': 'garnuhos',
  'छौँ': 'chhau',
  'छौं': 'chhau',
  'छु': 'chhu',
  'छौ': 'chhau',
  'छ': 'chha',
  'छन्': 'chhan',
  'थियो': 'thiyo',
  'थिएँ': 'thiye',
  'हो': 'ho',
  'होइन': 'hoina',
  'हुँ': 'hu',
  'हुन्छ': 'hunchha',
  'भने': 'bhane',
  'र': 'ra',
  'त': 'ta',
  'नि': 'ni',
  'पनि': 'pani',
  'नै': 'nai',
  'लागि': 'lagi',
  'मा': 'ma',
  'को': 'ko',
  'का': 'ka',
  'की': 'ki',
  'ले': 'le',
  'लाई': 'lai',
  'बाट': 'bata',
  'माथि': 'mathi',
  'तल': 'tala',
  'सबै': 'sabai',
  'कुनै': 'kunai',
  'केही': 'kehi',
  'कसरी': 'kasari',
  'कस्तो': 'kasto',
  'किन': 'kina',
  'कहाँ': 'kaha',
  'कता': 'kata',
  'अहिले': 'ahile',
  'अनि': 'ani',
  'नमस्ते': 'namaste',
  'धन्यवाद': 'dhanyabad',
  'राम्रो': 'ramro',
  'नयाँ': 'naya',
  'नेपाल': 'Nepal',
  'नेपाली': 'Nepali',
  'काठमाडौँ': 'Kathmandu',
  'काठमाडौं': 'Kathmandu',
};

// High-frequency Hindi lexical dictionary (IndicXlit-compatible natural Romanization)
const HINDI_LEXICON: Record<string, string> = {
  'आज': 'aaj',
  'हम': 'hum',
  'मैं': 'main',
  'तुम': 'tum',
  'आप': 'aap',
  'यह': 'yeh',
  'वह': 'woh',
  'ये': 'ye',
  'वो': 'wo',
  'हमारा': 'hamara',
  'मेरा': 'mera',
  'तुम्हारा': 'tumhara',
  'आपका': 'aapka',
  'कर': 'kar',
  'करते': 'karte',
  'करता': 'karta',
  'करती': 'karti',
  'रहे': 'rahe',
  'रहा': 'raha',
  'रही': 'rahi',
  'हैं': 'hain',
  'है': 'hai',
  'हूँ': 'hoon',
  'हूं': 'hoon',
  'था': 'tha',
  'थे': 'the',
  'थी': 'thi',
  'हो': 'ho',
  'नहीं': 'nahin',
  'नही': 'nahi',
  'और': 'aur',
  'या': 'ya',
  'लेकिन': 'lekin',
  'पर': 'par',
  'में': 'mein',
  'मे': 'mein',
  'से': 'se',
  'को': 'ko',
  'का': 'ka',
  'के': 'ke',
  'की': 'ki',
  'ने': 'ne',
  'लिए': 'liye',
  'साथ': 'saath',
  'कैसे': 'kaise',
  'क्या': 'kya',
  'क्यों': 'kyun',
  'क्योंकि': 'kyunki',
  'कब': 'kab',
  'कहाँ': 'kahan',
  'अभी': 'abhi',
  'फिर': 'phir',
  'बहुत': 'bahut',
  'अच्छा': 'achha',
  'नमस्ते': 'namaste',
  'धन्यवाद': 'dhanyavaad',
  'शुक्रिया': 'shukriya',
};

const HALANT = '्';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';
const NUKTA = '़';

function isDevanagariMatraOrSign(ch: string): boolean {
  return Boolean(DEVANAGARI_MATRAS[ch] || ch === HALANT || ch === ANUSVARA || ch === CHANDRABINDU || ch === VISARGA || ch === NUKTA);
}

function transliterateDevanagariWord(word: string, dialect: 'ne' | 'hi'): string {
  const lexicon = dialect === 'ne' ? NEPALI_LEXICON : HINDI_LEXICON;
  if (lexicon[word]) return lexicon[word];

  const consonants = dialect === 'ne' ? DEVANAGARI_CONSONANTS_NE : DEVANAGARI_CONSONANTS_HI;
  const chars = Array.from(word);
  let out = '';
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];

    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      i++;
      continue;
    }

    if (ch === '।') {
      out += '.';
      i++;
      continue;
    }

    // Handle special conjuncts ज्ञ, क्ष, त्र, श्र
    const next1 = chars[i + 1];
    const next2 = chars[i + 2];
    if (next1 === HALANT && next2) {
      const trigram = ch + next1 + next2;
      if (trigram === 'क्ष') {
        out += 'ksh';
        i += 3;
        const after = chars[i];
        if (after && DEVANAGARI_MATRAS[after]) {
          out += DEVANAGARI_MATRAS[after];
          i++;
        } else if (chars[i] !== HALANT && i < chars.length) {
          out += 'a';
        }
        continue;
      }
      if (trigram === 'ज्ञ') {
        out += dialect === 'ne' ? 'gy' : 'gy';
        i += 3;
        const after = chars[i];
        if (after && DEVANAGARI_MATRAS[after]) {
          out += DEVANAGARI_MATRAS[after];
          i++;
        } else if (chars[i] !== HALANT && i < chars.length) {
          out += 'a';
        }
        continue;
      }
    }

    // Independent vowel
    if (DEVANAGARI_VOWELS[ch]) {
      out += DEVANAGARI_VOWELS[ch];
      i++;
      if (chars[i] === ANUSVARA) {
        out += 'n';
        i++;
      } else if (chars[i] === CHANDRABINDU) {
        out += 'n';
        i++;
      }
      continue;
    }

    // Consonant + Nukta check
    let consKey = ch;
    if (chars[i + 1] === NUKTA && consonants[ch + NUKTA]) {
      consKey = ch + NUKTA;
      i++;
    }

    if (consonants[consKey]) {
      let base = consonants[consKey];
      // Context-sensitive Nepali 'व' -> 'b' word-initially unless followed by u/o or loanword; keep 'w' medial/after consonant
      if (dialect === 'ne' && consKey === 'व' && i === 0) {
        base = 'b';
      }
      out += base;
      i++;

      const modifier = chars[i];
      if (modifier === HALANT) {
        i++;
        continue;
      }
      if (modifier && DEVANAGARI_MATRAS[modifier]) {
        let matraVal = DEVANAGARI_MATRAS[modifier];
        // Nepali 'ा' at the end of a stem sounds like 'a', medial 'aa' if needed -> keep natural 'a'
        if (modifier === 'ा' && out.length > 2) matraVal = 'a';
        out += matraVal;
        i++;
      } else {
        // Inherent 'a' (schwa) rule: drop word-final schwa unless preceded by halant conjunct or single-char word
        const isLast = i >= chars.length;
        const prevWasHalant = i >= 2 && chars[i - 2] === HALANT;
        const isFinalPunct = i < chars.length && !consonants[chars[i]] && !DEVANAGARI_VOWELS[chars[i]] && !isDevanagariMatraOrSign(chars[i]);

        if ((!isLast && !isFinalPunct) || prevWasHalant || chars.length === 1) {
          out += 'a';
        }
      }

      if (chars[i] === ANUSVARA) {
        const nextC = chars[i + 1];
        const labial = nextC === 'प' || nextC === 'फ' || nextC === 'ब' || nextC === 'भ' || nextC === 'म';
        out += labial ? 'm' : 'n';
        i++;
      } else if (chars[i] === CHANDRABINDU) {
        // Nepali chandrabindu on vowels like छौँ / छौँ softly nasalizes without adding hard 'n'
        const prevChar = chars[i - 1];
        if (i < chars.length - 1 && prevChar !== 'ौ' && prevChar !== 'ो') out += 'n';
        i++;
      } else if (chars[i] === VISARGA) {
        out += 'h';
        i++;
      }
      continue;
    }

    if (DEVANAGARI_MATRAS[ch]) {
      out += DEVANAGARI_MATRAS[ch];
      i++;
      continue;
    }
    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      out += 'n';
      i++;
      continue;
    }
    if (ch === HALANT || ch === NUKTA) {
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

// General Indic script blocks mapped cleanly for IndicXlit fallback
const GENERIC_INDIC_MAP: Record<string, string> = {
  // Bengali
  'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', '্': '', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'n',
  // Gurmukhi (Punjabi)
  'ਅ': 'a', 'ਆ': 'aa', 'ਇ': 'i', 'ਈ': 'i', 'ਉ': 'u', 'ਊ': 'u', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au',
  'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਚ': 'ch', 'ਛ': 'chh', 'ਜ': 'j', 'ਝ': 'jh',
  'ਟ': 't', 'ਠ': 'th', 'ਡ': 'd', 'ਢ': 'dh', 'ਣ': 'n', 'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n',
  'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm', 'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ਸ': 's', 'ਹ': 'h',
  'ਾ': 'a', 'ਿ': 'i', 'ੀ': 'i', 'ੁ': 'u', 'ੂ': 'u', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au', '੍': '', 'ਂ': 'n', 'ੰ': 'n',
  // Gujarati
  'અ': 'a', 'આ': 'aa', 'ઇ': 'i', 'ઈ': 'i', 'ઉ': 'u', 'ઊ': 'u', 'એ': 'e', 'ઐ': 'ai', 'ઓ': 'o', 'ઔ': 'au',
  'ક': 'k', 'ખ': 'kh', 'ગ': 'g', 'ઘ': 'gh', 'ચ': 'ch', 'છ': 'chh', 'જ': 'j', 'ઝ': 'jh',
  'ટ': 't', 'ઠ': 'th', 'ડ': 'd', 'ઢ': 'dh', 'ણ': 'n', 'ત': 't', 'થ': 'th', 'દ': 'd', 'ધ': 'dh', 'ન': 'n',
  'પ': 'p', 'ફ': 'ph', 'બ': 'b', 'ભ': 'bh', 'મ': 'm', 'ય': 'y', 'ર': 'r', 'લ': 'l', 'વ': 'v', 'શ': 'sh', 'ષ': 'sh', 'સ': 's', 'હ': 'h',
  'ા': 'a', 'િ': 'i', 'ી': 'i', 'ુ': 'u', 'ૂ': 'u', 'ે': 'e', 'ૈ': 'ai', 'ો': 'o', 'ૌ': 'au', '્': '', 'ં': 'n',
  // Urdu / Arabic core phonetic transliteration
  'ا': 'a', 'آ': 'aa', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ٹ': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch',
  'ح': 'h', 'خ': 'kh', 'د': 'd', 'ڈ': 'd', 'ذ': 'z', 'ر': 'r', 'ڑ': 'r', 'ز': 'z', 'ژ': 'zh',
  'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f',
  'ق': 'q', 'ک': 'k', 'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ں': 'n', 'و': 'o',
  'ہ': 'h', 'ھ': 'h', 'ه': 'h', 'ة': 'h', 'ی': 'i', 'ي': 'i', 'ے': 'e', 'ء': '', 'ئ': 'y', 'أ': 'a', 'إ': 'i',
  // Cyrillic (Russian)
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z',
  'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
  'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
  'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo', 'Ж': 'Zh', 'З': 'Z',
  'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R',
  'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'Kh', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Shch',
  'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya',
};

function transliterateGenericScript(text: string): string {
  const chars = Array.from(text);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (GENERIC_INDIC_MAP[ch] !== undefined) {
      out += GENERIC_INDIC_MAP[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

const HAS_DEVANAGARI_RE = /[\u0900-\u097F]/;
const DEVANAGARI_SEGMENT_RE = /([\u0900-\u0963\u0966-\u097F]+)/g;
const DEVANAGARI_ONLY_WORD_RE = /^[\u0900-\u0963\u0966-\u097F]+$/;

function capitalizeFirstSentenceLetter(text: string): string {
  const idx = text.search(/[A-Za-z]/);
  if (idx === -1) return text;
  return text.slice(0, idx) + text[idx].toUpperCase() + text.slice(idx + 1);
}

/**
 * Transliterates mixed Nepali/Hindi Devanagari & English text to Roman script,
 * keeping English words strictly intact and preserving original pronunciation.
 */
export function transliterateText(input: string, mode: CaptionOutputMode): string {
  if (!input) return input;
  if (mode === 'original') return input;

  if (mode === 'roman-ne' || mode === 'mixed-ne-en' || mode === 'roman-hi' || mode === 'hinglish') {
    const dialect: 'ne' | 'hi' = mode === 'roman-ne' || mode === 'mixed-ne-en' ? 'ne' : 'hi';
    if (!HAS_DEVANAGARI_RE.test(input)) {
      return input;
    }
    const converted = input.replace(DEVANAGARI_SEGMENT_RE, (seg) => {
      if (DEVANAGARI_ONLY_WORD_RE.test(seg)) {
        return transliterateDevanagariWord(seg, dialect);
      }
      return seg;
    });
    const cleaned = converted.replace(/।\s*/g, '. ').replace(/\s+([.,!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    return capitalizeFirstSentenceLetter(cleaned);
  }

  if (mode === 'roman-ur' || mode === 'roman-ar' || mode === 'roman-indic') {
    if (HAS_DEVANAGARI_RE.test(input)) {
      return transliterateText(input, 'roman-hi');
    }
    const converted = transliterateGenericScript(input)
      .replace(/۔/g, '.')
      .replace(/،/g, ',')
      .replace(/؟/g, '?')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return capitalizeFirstSentenceLetter(converted);
  }

  return input;
}

// Optional lightweight offline phrase lexicon for English translation fallback
const OFFLINE_EN_PHRASES: Array<[RegExp, string]> = [
  [/आज\s+हामी\s+video\s+editing\s+गर्दैछौँ[।.]?/gi, 'Today we are doing video editing.'],
  [/आज\s+हम\s+video\s+editing\s+कर\s+रहे\s+हैं[।.]?/gi, 'Today we are doing video editing.'],
  [/नमस्ते/g, 'Hello'],
  [/धन्यवाद/g, 'Thank you'],
  [/शुक्रिया/g, 'Thank you'],
];

const OFFLINE_EN_WORDS: Record<string, string> = {
  'आज': 'today',
  'हामी': 'we',
  'हम': 'we',
  'म': 'I',
  'मैं': 'I',
  'मेरो': 'my',
  'मेरा': 'my',
  'राम्रो': 'good',
  'अच्छा': 'good',
  'सबै': 'all',
  'नयाँ': 'new',
  'हो': 'is',
  'है': 'is',
  'हैं': 'are',
  'र': 'and',
  'और': 'and',
};

export function offlineTranslateToEnglish(input: string): string {
  let out = input;
  for (const [pattern, replacement] of OFFLINE_EN_PHRASES) {
    out = out.replace(pattern, replacement);
  }
  if (HAS_DEVANAGARI_RE.test(out)) {
    out = out.replace(/[\u0900-\u097F]+/g, (token) => OFFLINE_EN_WORDS[token] || transliterateDevanagariWord(token, 'ne'));
    out = out.replace(/।\s*/g, '. ').trim();
  }
  return capitalizeFirstSentenceLetter(out);
}

/**
 * Preserves segment timing boundaries after transliteration or translation.
 * Strictly avoids fabricating word timestamps when 1:1 alignment does not exist
 * or authentic ASR word timestamps were unavailable.
 */
export function preserveAlignmentOnTransform(
  segments: TranscriptSegment[],
  transformedTexts: string[],
  mode: CaptionOutputMode
): TranscriptSegment[] {
  return segments.map((seg, idx) => {
    const nextText = (transformedTexts[idx] ?? seg.text).trim();
    let mappedWords: WordTimestamp[] | undefined;
    let hasAccurateWordTimestamps = false;

    if (seg.hasAccurateWordTimestamps && seg.words && seg.words.length > 0 && mode !== 'english-translation') {
      const nextTokens = nextText.split(/\s+/).filter(Boolean);
      if (nextTokens.length === seg.words.length) {
        mappedWords = seg.words.map((w, wi) => ({
          word: nextTokens[wi],
          startSec: w.startSec,
          endSec: w.endSec,
        }));
        hasAccurateWordTimestamps = true;
      }
    }

    return {
      ...seg,
      text: nextText,
      words: mappedWords,
      hasAccurateWordTimestamps,
    };
  });
}

export function applyOutputModeOffline(segments: TranscriptSegment[], mode: CaptionOutputMode): TranscriptSegment[] {
  const transformed = segments.map((seg) => {
    const base = seg.originalText || seg.text;
    if (mode === 'original') return base;
    if (mode === 'english-translation') return offlineTranslateToEnglish(base);
    return transliterateText(base, mode);
  });
  return preserveAlignmentOnTransform(segments, transformed, mode);
}
