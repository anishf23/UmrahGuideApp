import { LanguageOption } from '../i18n/types';

/**
 * All 10 supported languages from the design reference (3rd screenshot),
 * ordered to match the 2-column grid layout.
 */
export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    isRTL: false,
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    isRTL: true,
  },
  {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    isRTL: true,
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    isRTL: false,
  },
  {
    code: 'gu',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    isRTL: false,
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    isRTL: false,
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    isRTL: false,
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    isRTL: false,
  },
  {
    code: 'ms',
    nativeName: 'Bahasa Melayu',
    englishName: 'Malay',
    isRTL: false,
  },
  {
    code: 'fa',
    nativeName: 'فارسی',
    englishName: 'Persian',
    isRTL: true,
  },
] as const;

export const DEFAULT_LANGUAGE = 'en' as const;
