import { ar } from './locales/ar';
import { bn } from './locales/bn';
import { en } from './locales/en';
import { fa } from './locales/fa';
import { gu } from './locales/gu';
import { hi } from './locales/hi';
import { id } from './locales/id';
import { ms } from './locales/ms';
import { tr } from './locales/tr';
import { ur } from './locales/ur';
import { LanguageCode, NestedTranslationKey, TranslationSchema } from './types';

export const LOCALES: Record<LanguageCode, TranslationSchema> = {
  en,
  ar,
  ur,
  hi,
  gu,
  id,
  bn,
  tr,
  ms,
  fa,
};

export const translate = (
  language: LanguageCode,
  key: NestedTranslationKey,
): string => {
  const [section, field] = key.split('.') as [
    keyof TranslationSchema,
    string,
  ];
  const locale = LOCALES[language] ?? LOCALES.en;
  const sectionObj = locale[section] as Record<string, string>;
  const fallbackSection = LOCALES.en[section] as Record<string, string>;
  return sectionObj?.[field] ?? fallbackSection?.[field] ?? key;
};

export * from './types';
