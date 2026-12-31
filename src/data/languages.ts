import type { CaptionOutputMode } from '../types/caption';

export interface WhisperLanguageOption {
  code: string;
  name: string;
  nativeName: string;
  priority: boolean;
  defaultOutputMode: CaptionOutputMode;
}

export const WHISPER_SPECIAL_MODES: WhisperLanguageOption[] = [
  { code: 'auto', name: 'Automatic Language Detection', nativeName: 'Auto Detect', priority: true, defaultOutputMode: 'original' },
  { code: 'mixed', name: 'Mixed-Language Speech (Code-Switched)', nativeName: 'Multi / Mixed', priority: true, defaultOutputMode: 'original' },
];

// 23 prioritized languages requested by user
export const PRIORITY_LANGUAGES: WhisperLanguageOption[] = [
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', priority: true, defaultOutputMode: 'roman-ne' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', priority: true, defaultOutputMode: 'roman-hi' },
  { code: 'en', name: 'English', nativeName: 'English', priority: true, defaultOutputMode: 'original' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', priority: true, defaultOutputMode: 'roman-ur' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', priority: true, defaultOutputMode: 'roman-ar' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', priority: true, defaultOutputMode: 'roman-indic' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', priority: true, defaultOutputMode: 'original' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', priority: true, defaultOutputMode: 'original' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', priority: true, defaultOutputMode: 'original' },
  { code: 'fr', name: 'French', nativeName: 'Français', priority: true, defaultOutputMode: 'original' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', priority: true, defaultOutputMode: 'original' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', priority: true, defaultOutputMode: 'original' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', priority: true, defaultOutputMode: 'original' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', priority: true, defaultOutputMode: 'original' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', priority: true, defaultOutputMode: 'original' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', priority: true, defaultOutputMode: 'original' },
];

// Remaining Whisper-supported languages (99 total languages supported by Whisper models)
export const EXTENDED_WHISPER_LANGUAGES: WhisperLanguageOption[] = [
  ['af', 'Afrikaans', 'Afrikaans'],
  ['am', 'Amharic', 'አማርኛ'],
  ['as', 'Assamese', 'অসমীয়া'],
  ['az', 'Azerbaijani', 'Azərbaycan'],
  ['ba', 'Bashkir', 'Башҡорт'],
  ['be', 'Belarusian', 'Беларуская'],
  ['bg', 'Bulgarian', 'Български'],
  ['bo', 'Tibetan', 'བོད་སྐད'],
  ['br', 'Breton', 'Brezhoneg'],
  ['bs', 'Bosnian', 'Bosanski'],
  ['ca', 'Catalan', 'Català'],
  ['cs', 'Czech', 'Čeština'],
  ['cy', 'Welsh', 'Cymraeg'],
  ['da', 'Danish', 'Dansk'],
  ['el', 'Greek', 'Ελληνικά'],
  ['et', 'Estonian', 'Eesti'],
  ['eu', 'Basque', 'Euskara'],
  ['fa', 'Persian', 'فارسی'],
  ['fi', 'Finnish', 'Suomi'],
  ['fo', 'Faroese', 'Føroyskt'],
  ['gl', 'Galician', 'Galego'],
  ['ha', 'Hausa', 'Hausa'],
  ['haw', 'Hawaiian', 'ʻŌlelo Hawaiʻi'],
  ['he', 'Hebrew', 'עברית'],
  ['hr', 'Croatian', 'Hrvatski'],
  ['ht', 'Haitian Creole', 'Kreyòl ayisyen'],
  ['hu', 'Hungarian', 'Magyar'],
  ['hy', 'Armenian', 'Հայերեն'],
  ['id', 'Indonesian', 'Bahasa Indonesia'],
  ['is', 'Icelandic', 'Íslenska'],
  ['jw', 'Javanese', 'Basa Jawa'],
  ['ka', 'Georgian', 'ქართული'],
  ['kk', 'Kazakh', 'Қазақша'],
  ['km', 'Khmer', 'ភាសាខ្មែរ'],
  ['la', 'Latin', 'Latina'],
  ['lb', 'Luxembourgish', 'Lëtzebuergesch'],
  ['ln', 'Lingala', 'Lingála'],
  ['lo', 'Lao', 'ລາວ'],
  ['lt', 'Lithuanian', 'Lietuvių'],
  ['lv', 'Latvian', 'Latviešu'],
  ['mg', 'Malagasy', 'Malagasy'],
  ['mi', 'Maori', 'Māori'],
  ['mk', 'Macedonian', 'Македонски'],
  ['mn', 'Mongolian', 'Монгол'],
  ['ms', 'Malay', 'Bahasa Melayu'],
  ['mt', 'Maltese', 'Malti'],
  ['my', 'Burmese', 'မြန်မာ'],
  ['nl', 'Dutch', 'Nederlands'],
  ['nn', 'Norwegian Nynorsk', 'Nynorsk'],
  ['no', 'Norwegian', 'Norsk'],
  ['oc', 'Occitan', 'Occitan'],
  ['pl', 'Polish', 'Polski'],
  ['ps', 'Pashto', 'پښتو'],
  ['ro', 'Romanian', 'Română'],
  ['sa', 'Sanskrit', 'संस्कृतम्'],
  ['sd', 'Sindhi', 'سنڌي'],
  ['si', 'Sinhala', 'සිංහල'],
  ['sk', 'Slovak', 'Slovenčina'],
  ['sl', 'Slovenian', 'Slovenščina'],
  ['sn', 'Shona', 'ChiShona'],
  ['so', 'Somali', 'Soomaali'],
  ['sq', 'Albanian', 'Shqip'],
  ['sr', 'Serbian', 'Српски'],
  ['su', 'Sundanese', 'Basa Sunda'],
  ['sv', 'Swedish', 'Svenska'],
  ['sw', 'Swahili', 'Kiswahili'],
  ['tg', 'Tajik', 'Тоҷикӣ'],
  ['th', 'Thai', 'ไทย'],
  ['tk', 'Turkmen', 'Türkmençe'],
  ['tl', 'Tagalog', 'Tagalog'],
  ['tt', 'Tatar', 'Татар'],
  ['uk', 'Ukrainian', 'Українська'],
  ['uz', 'Uzbek', 'Oʻzbek'],
  ['vi', 'Vietnamese', 'Tiếng Việt'],
  ['yi', 'Yiddish', 'ייִדיש'],
  ['yo', 'Yoruba', 'Yorùbá'],
  ['yue', 'Cantonese', '粵語'],
].map(([code, name, nativeName]) => ({
  code,
  name,
  nativeName,
  priority: false,
  defaultOutputMode: 'original' as CaptionOutputMode,
}));

export const ALL_WHISPER_LANGUAGES: WhisperLanguageOption[] = [
  ...WHISPER_SPECIAL_MODES,
  ...PRIORITY_LANGUAGES,
  ...EXTENDED_WHISPER_LANGUAGES,
];

export interface OutputModeOption {
  id: CaptionOutputMode;
  label: string;
  description: string;
}

export const CAPTION_OUTPUT_MODES: OutputModeOption[] = [
  { id: 'original', label: 'Original Language', description: 'Keep recognized native script with punctuation' },
  { id: 'roman-ne', label: 'Roman Nepali', description: 'Dedicated Nepali transliteration; keeps English words intact' },
  { id: 'roman-hi', label: 'Roman Hindi', description: 'IndicXlit Hindi transliteration; keeps English words intact' },
  { id: 'hinglish', label: 'Hinglish', description: 'Natural Roman Hindi + English mixed captions' },
  { id: 'mixed-ne-en', label: 'Mixed Roman Nepali & English', description: 'Natural Roman Nepali + English mixed captions' },
  { id: 'english-translation', label: 'English Translation', description: 'Translate speech captions into natural English' },
  { id: 'roman-ur', label: 'Roman Urdu', description: 'Pronunciation-accurate Roman Urdu script' },
  { id: 'roman-ar', label: 'Roman Arabic', description: 'Pronunciation-accurate Romanized Arabic script' },
  { id: 'roman-indic', label: 'Other Roman Transliteration', description: 'IndicXlit & Latinization (BN, PA, GU, MR, TA, TE, ML, KN, RU)' },
];
