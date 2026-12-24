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
    previous: string;
    done: string;
    close: string;
    cancel: string;
    reset: string;
    theme: string;
    lightMode: string;
    darkMode: string;
    systemMode: string;
    start: string;
    end: string;
    time: string;
    duration: string;
    step: string;
    active: string;
    savedOnDevice: string;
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
    nextPrayerMakkah: string;
    enableLocation: string;
    trackerTitle: string;
    currentStepLabel: string;
    inProgress: string;
    inProgressAt: string;
    readyToContinue: string;
    notStartedTitle: string;
    beginWithIhram: string;
    umrahCompleteBanner: string;
    readyNextJourney: string;
    startUmrah: string;
    startNewUmrah: string;
    resumeUmrah: string;
    openStep: string;
    guideCardTitle: string;
    guideCardSubtitle: string;
    counterCardTitle: string;
    historyCardTitle: string;
    historyCardSubtitle: string;
    oneCompletedPilgrimage: string;
    manyCompletedPilgrimages: string;
    stepPhotosTitle: string;
    tapToPreview: string;
    disclaimer: string;
  };
  guide: {
    title: string;
    subtitle: string;
    completeSummary: string;
    notStarted: string;
    doneWithDuration: string;
    resetTracker: string;
    resetConfirmTitle: string;
    resetConfirmMessage: string;
  };
  stepDetail: {
    stepOf: string;
    openCounter: string;
    uploadPicture: string;
    changePicture: string;
    updatePicture: string;
    startThisStep: string;
    completeStep: string;
    finishUmrah: string;
    stepCompleted: string;
    howToDoIt: string;
    duasForStep: string;
    showMeaning: string;
    hideMeaning: string;
    viewReport: string;
    takePhoto: string;
    takePhotoDesc: string;
    chooseGallery: string;
    chooseGalleryDesc: string;
    removePhoto: string;
    removePhotoDesc: string;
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
    oneSetRounds: string;
    tawaf: string;
    sai: string;
    setLabel: string;
    oneSetCompleted: string;
    manySetsCompleted: string;
    roundsOf7: string;
    addOne: string;
    undo: string;
    resetSet: string;
    completedSets: string;
    emptySets: string;
    tawafInstruction: string;
    saiSafaToMarwa: string;
    saiMarwaToSafa: string;
    tawafCompletedTitle: string;
    saiCompletedTitle: string;
    tawafCompletedStepMsg: string;
    saiCompletedStepMsg: string;
    tawafCompletedTabMsg: string;
    saiCompletedTabMsg: string;
    backToTracker: string;
    startNextSet: string;
    tapToCount: string;
    reset: string;
    completed: string;
  };
  history: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyNote: string;
    completedLabel: string;
    umrahLabel: string;
    setsSummary: string;
  };
  report: {
    title: string;
    heroTitle: string;
    totalSummary: string;
    totalStepTime: string;
    stepPhotos: string;
    downloadPdf: string;
    pdfSavedTitle: string;
    startNextUmrah: string;
  };
  settings: {
    title: string;
    appearance: string;
    replayOnboarding: string;
    shareApp: string;
    rateApp: string;
    privacyPolicy: string;
    termsConditions: string;
    rateTitle: string;
    rateMessage: string;
    shareMessage: string;
  };
  language: {
    title: string;
    subtitle: string;
    selected: string;
    replaySplash: string;
  };
  duas: {
    homeTitle: string;
    homeSubtitle: string;
    swipeHint: string;
    guideTitle: string;
    guideSubtitle: string;
    gotIt: string;
  };
}

export type NestedTranslationKey = {
  [Section in keyof TranslationSchema]: `${Section}.${Extract<
    keyof TranslationSchema[Section],
    string
  >}`;
}[keyof TranslationSchema];
