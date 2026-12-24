export type LanguageCode =
  | 'en'
  | 'ar'
  | 'ur'
  | 'hi'
  | 'gu'
  | 'id'
  | 'bn'
  | 'tr'
  | 'ms'
  | 'fa';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  isRTL: boolean;
}

export interface TranslationSchema {
  common: {
    appName: string;
    continue: string;
    back: string;
    next: string;
    done: string;
    close: string;
    theme: string;
    lightMode: string;
    darkMode: string;
  };
  splash: {
    bismillah: string;
    arabicBadge: string;
    title: string;
    subtitle: string;
    loading: string;
  };
  onboarding: {
    badge: string;
    skip: string;
    getStarted: string;
    next: string;
    finish: string;
    slide1Title: string;
    slide1Subtitle: string;
    slide1Desc: string;
    slide1Feature1: string;
    slide1Feature2: string;
    slide1Feature3: string;
    slide2Title: string;
    slide2Subtitle: string;
    slide2Desc: string;
    slide2Feature1: string;
    slide2Feature2: string;
    slide2Feature3: string;
    slide3Title: string;
    slide3Subtitle: string;
    slide3Desc: string;
    slide3Feature1: string;
    slide3Feature2: string;
    slide3Feature3: string;
  };
  tabs: {
    home: string;
    guide: string;
    counter: string;
    history: string;
    settings: string;
  };
  home: {
    greeting: string;
    arabicBadge: string;
    nextPrayerLabel: string;
    trackerTitle: string;
    currentStepLabel: string;
    inProgress: string;
    resumeUmrah: string;
    guideCardTitle: string;
    guideCardSubtitle: string;
    counterCardTitle: string;
    historyCardTitle: string;
    historyCardSubtitle: string;
    stepPhotosTitle: string;
    tapToPreview: string;
    disclaimer: string;
  };
  steps: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    step6: string;
    step7: string;
    step8: string;
    step9: string;
    step1Desc: string;
    step2Desc: string;
    step3Desc: string;
    step4Desc: string;
    step5Desc: string;
    step6Desc: string;
    step7Desc: string;
    step8Desc: string;
    step9Desc: string;
  };
  counter: {
    title: string;
    subtitle: string;
    tawaf: string;
    sai: string;
    roundsOf7: string;
    tapToCount: string;
    reset: string;
    completed: string;
  };
  history: {
    title: string;
    subtitle: string;
    emptyNote: string;
    completedLabel: string;
  };
  settings: {
    title: string;
    appearance: string;
    replayOnboarding: string;
  };
  language: {
    title: string;
    subtitle: string;
    selected: string;
    replaySplash: string;
  };
}

export type NestedTranslationKey = {
  [Section in keyof TranslationSchema]: `${Section}.${Extract<
    keyof TranslationSchema[Section],
    string
  >}`;
}[keyof TranslationSchema];
