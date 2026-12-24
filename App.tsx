import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomTabBar, TabKey } from './src/components';
import {
  LanguageProvider,
  RitualMode,
  ThemeProvider,
  UmrahHistoryRecord,
  UmrahProvider,
  useUmrah,
} from './src/context';
import {
  CounterScreen,
  DuasScreen,
  GuideScreen,
  HistoryScreen,
  HomeScreen,
  OnboardingScreen,
  SettingsScreen,
  SplashScreen,
  StepDetailScreen,
  UmrahReportScreen,
} from './src/screens';
import {
  getCachedLocation,
  getCurrentLocationOrFallback,
  LocationResult,
} from './src/utils/location';
import { getBoolean, setBoolean, STORAGE_KEYS } from './src/utils/storage';

type AppStep = 'splash' | 'onboarding' | 'main';

function AppNavigator() {
  const { startUmrah } = useUmrah();
  const [step, setStep] = useState<AppStep>('splash');
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [tabHistory, setTabHistory] = useState<TabKey[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<number | null>(null);
  const [stepStack, setStepStack] = useState<number[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [showDuas, setShowDuas] = useState(false);
  const [selectedReportRecord, setSelectedReportRecord] =
    useState<UmrahHistoryRecord | null>(null);
  const [counterMode, setCounterMode] = useState<RitualMode>('tawaf');
  const [counterOpenedFromStep, setCounterOpenedFromStep] = useState(false);
  const [stepOpenedFromGuide, setStepOpenedFromGuide] = useState(false);
  const [initialLocation, setInitialLocation] = useState<LocationResult | null>(
    null,
  );

  // Read persisted first-install flag & cached location during splash animation
  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const [completed, cachedLoc] = await Promise.all([
        getBoolean(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING),
        getCachedLocation(),
      ]);
      if (!mounted) {
        return;
      }
      setHasCompletedOnboarding(completed);
      if (cachedLoc) {
        setInitialLocation({
          coords: cachedLoc.coords,
          timeZone: cachedLoc.timeZone,
          source: 'cache',
          permissionStatus: 'granted',
        });
      }
      setStorageReady(true);

      // Prefetch live GPS in parallel during splash so Home opens with exact times
      const liveLoc = await getCurrentLocationOrFallback();
      if (mounted) {
        setInitialLocation(liveLoc);
      }
    };
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSplashFinish = useCallback(() => {
    if (hasCompletedOnboarding) {
      setStep('main');
    } else {
      setStep('onboarding');
    }
  }, [hasCompletedOnboarding]);

  const handleOnboardingDone = useCallback(() => {
    setHasCompletedOnboarding(true);
    setBoolean(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING, true);
    setActiveTab('home');
    setSelectedStepId(null);
    setStep('main');
  }, []);

  const handlePreviewSplash = useCallback(() => {
    setStep('splash');
  }, []);

  const handleReplayOnboarding = useCallback(() => {
    setHasCompletedOnboarding(false);
    setBoolean(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING, false);
    setSelectedStepId(null);
    setStep('onboarding');
  }, []);

  const handleTabPress = useCallback(
    (tab: TabKey) => {
      setSelectedStepId(null);
      setStepStack([]);
      setShowReport(false);
      setShowDuas(false);
      setSelectedReportRecord(null);
      setCounterOpenedFromStep(false);
      setStepOpenedFromGuide(false);
      if (tab !== activeTab) {
        setTabHistory(prev => [...prev, activeTab]);
      }
      setActiveTab(tab);
    },
    [activeTab],
  );

  const handleOpenStep = useCallback((stepId: number, fromGuide = false) => {
    setShowReport(false);
    setShowDuas(false);
    setSelectedReportRecord(null);
    setCounterOpenedFromStep(false);
    setStepOpenedFromGuide(fromGuide);
    setStepStack([]);
    setSelectedStepId(stepId);
  }, []);

  const handleNavigateStep = useCallback(
    (nextStepId: number) => {
      if (selectedStepId !== null && selectedStepId !== nextStepId) {
        setStepStack(prev => [...prev, selectedStepId]);
      }
      setSelectedStepId(nextStepId);
    },
    [selectedStepId],
  );

  const handleOpenCounter = useCallback((mode: RitualMode) => {
    setCounterMode(mode);
    setCounterOpenedFromStep(true);
    setSelectedStepId(null);
    setStepStack([]);
    setShowReport(false);
    setShowDuas(false);
    setSelectedReportRecord(null);
    setActiveTab('counter');
  }, []);

  const handleOpenDuas = useCallback(() => {
    setSelectedStepId(null);
    setStepStack([]);
    setShowReport(false);
    setSelectedReportRecord(null);
    setShowDuas(true);
  }, []);

  const handleViewReport = useCallback(
    (record: UmrahHistoryRecord | null = null) => {
      setSelectedStepId(null);
      setStepStack([]);
      setSelectedReportRecord(record);
      setShowReport(true);
    },
    [],
  );

  const handleStartNextUmrah = useCallback(() => {
    const firstId = startUmrah();
    setShowReport(false);
    setSelectedReportRecord(null);
    setStepOpenedFromGuide(false);
    setStepStack([]);
    setSelectedStepId(firstId);
  }, [startUmrah]);

  // Android-only hardware back button & edge swipe-back navigation stack
  const handleAndroidBack = useCallback((): boolean => {
    if (step !== 'main') {
      return false;
    }

    if (showDuas) {
      setShowDuas(false);
      return true;
    }

    if (showReport) {
      setShowReport(false);
      setSelectedReportRecord(null);
      return true;
    }

    if (selectedStepId !== null) {
      if (stepStack.length > 0) {
        const previousStepId = stepStack[stepStack.length - 1];
        setStepStack(prev => prev.slice(0, -1));
        setSelectedStepId(previousStepId);
      } else {
        setSelectedStepId(null);
      }
      return true;
    }

    if (counterOpenedFromStep) {
      setCounterOpenedFromStep(false);
      setSelectedStepId(counterMode === 'tawaf' ? 4 : 7);
      return true;
    }

    if (tabHistory.length > 0) {
      const previousTab = tabHistory[tabHistory.length - 1];
      setTabHistory(prev => prev.slice(0, -1));
      setActiveTab(previousTab);
      return true;
    }

    if (activeTab !== 'home') {
      setActiveTab('home');
      return true;
    }

    return false;
  }, [
    activeTab,
    counterMode,
    counterOpenedFromStep,
    selectedStepId,
    showDuas,
    showReport,
    step,
    stepStack,
    tabHistory,
  ]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleAndroidBack,
    );
    return () => subscription.remove();
  }, [handleAndroidBack]);

  if (step === 'splash' || !storageReady) {
    return (
      <SplashScreen onFinish={storageReady ? handleSplashFinish : undefined} />
    );
  }

  if (step === 'onboarding') {
    return <OnboardingScreen onDone={handleOnboardingDone} />;
  }

  return (
    <View style={styles.mainContainer}>
      <View style={styles.screenArea}>
        {showDuas ? (
          <DuasScreen onBack={() => setShowDuas(false)} />
        ) : showReport ? (
          <UmrahReportScreen
            record={selectedReportRecord}
            onBack={() => {
              setShowReport(false);
              setSelectedReportRecord(null);
            }}
            onStartNextUmrah={handleStartNextUmrah}
          />
        ) : selectedStepId !== null ? (
          <StepDetailScreen
            stepId={selectedStepId}
            hideViewReport={stepOpenedFromGuide}
            onBack={() => {
              setStepStack([]);
              setSelectedStepId(null);
            }}
            onNavigateStep={handleNavigateStep}
            onOpenCounter={handleOpenCounter}
            onViewReport={() => handleViewReport(null)}
            onUmrahFinished={record => handleViewReport(record)}
          />
        ) : (
          <>
            {activeTab === 'home' ? (
              <HomeScreen
                initialLocation={initialLocation}
                onLocationUpdated={setInitialLocation}
                onNavigateTab={handleTabPress}
                onOpenStep={id => handleOpenStep(id, false)}
                onOpenCounter={handleOpenCounter}
                onOpenDuas={handleOpenDuas}
              />
            ) : null}
            {activeTab === 'guide' ? (
              <GuideScreen
                onOpenStep={id => handleOpenStep(id, true)}
                onOpenReport={() => handleViewReport(null)}
              />
            ) : null}
            {activeTab === 'counter' ? (
              <CounterScreen
                initialMode={counterMode}
                onReturnToStep={
                  counterOpenedFromStep ? handleOpenStep : undefined
                }
              />
            ) : null}
            {activeTab === 'history' ? (
              <HistoryScreen
                onSelectRecord={record => handleViewReport(record)}
              />
            ) : null}
            {activeTab === 'settings' ? (
              <SettingsScreen
                onPreviewSplash={handlePreviewSplash}
                onReplayOnboarding={handleReplayOnboarding}
              />
            ) : null}
          </>
        )}
      </View>

      {selectedStepId === null && !showReport && !showDuas ? (
        <BottomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
      ) : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider initialMode="system">
        <LanguageProvider initialLanguage="en">
          <UmrahProvider>
            <AppNavigator />
          </UmrahProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
});
