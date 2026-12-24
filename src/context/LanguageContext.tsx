import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  LanguageCode,
  LanguageOption,
  LOCALES,
  NestedTranslationKey,
  translate,
  TranslationSchema,
} from '../i18n';

interface LanguageContextValue {
  language: LanguageCode;
  languageOption: LanguageOption;
  isRTL: boolean;
  strings: TranslationSchema;
  languages: readonly LanguageOption[];
  setLanguage: (code: LanguageCode) => void;
  t: (key: NestedTranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

interface LanguageProviderProps {
  children: React.ReactNode;
  initialLanguage?: LanguageCode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
  initialLanguage = DEFAULT_LANGUAGE,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(initialLanguage);

  const languageOption = useMemo<LanguageOption>(() => {
    return (
      SUPPORTED_LANGUAGES.find(item => item.code === language) ??
      SUPPORTED_LANGUAGES[0]
    );
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
  }, []);

  const t = useCallback(
    (key: NestedTranslationKey): string => translate(language, key),
    [language],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      languageOption,
      isRTL: languageOption.isRTL,
      strings: LOCALES[language] ?? LOCALES.en,
      languages: SUPPORTED_LANGUAGES,
      setLanguage,
      t,
    }),
    [language, languageOption, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const useTranslation = () => {
  const { t, strings, language, isRTL, setLanguage } = useLanguage();
  return { t, strings, language, isRTL, setLanguage };
};
