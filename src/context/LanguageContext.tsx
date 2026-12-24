import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  LanguageCode,
  LanguageOption,
  LOCALES,
  NestedTranslationKey,
  translate,
  TranslationSchema,
} from '../i18n';
import { getString, setString, STORAGE_KEYS } from '../utils/storage';

interface LanguageContextValue {
  language: LanguageCode;
  languageOption: LanguageOption;
  isRTL: boolean;
  strings: TranslationSchema;
  languages: readonly LanguageOption[];
  setLanguage: (code: LanguageCode) => void;
  t: (
    key: NestedTranslationKey,
    params?: Record<string, string | number>,
  ) => string;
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

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const saved = await getString(STORAGE_KEYS.LANGUAGE);
      if (
        mounted &&
        saved &&
        SUPPORTED_LANGUAGES.some(item => item.code === saved)
      ) {
        setLanguageState(saved as LanguageCode);
      }
    };
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const languageOption = useMemo<LanguageOption>(() => {
    return (
      SUPPORTED_LANGUAGES.find(item => item.code === language) ??
      SUPPORTED_LANGUAGES[0]
    );
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    setString(STORAGE_KEYS.LANGUAGE, code);
  }, []);

  const t = useCallback(
    (
      key: NestedTranslationKey,
      params?: Record<string, string | number>,
    ): string => translate(language, key, params),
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
