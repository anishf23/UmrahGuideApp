import { ImageSourcePropType } from 'react-native';

export interface UmrahStepItem {
  id: number;
  titleKey:
    | 'steps.step1'
    | 'steps.step2'
    | 'steps.step3'
    | 'steps.step4'
    | 'steps.step5'
    | 'steps.step6'
    | 'steps.step7'
    | 'steps.step8'
    | 'steps.step9';
  descKey:
    | 'steps.step1Desc'
    | 'steps.step2Desc'
    | 'steps.step3Desc'
    | 'steps.step4Desc'
    | 'steps.step5Desc'
    | 'steps.step6Desc'
    | 'steps.step7Desc'
    | 'steps.step8Desc'
    | 'steps.step9Desc';
  image: ImageSourcePropType;
}

/**
 * All 9 Umrah ritual steps with their corresponding uploaded step photos.
 */
export const UMRAH_STEPS: readonly UmrahStepItem[] = [
  {
    id: 1,
    titleKey: 'steps.step1',
    descKey: 'steps.step1Desc',
    image: require('../assets/images/steps/step-1-ihram.png'),
  },
  {
    id: 2,
    titleKey: 'steps.step2',
    descKey: 'steps.step2Desc',
    image: require('../assets/images/steps/step-2-miqat.png'),
  },
  {
    id: 3,
    titleKey: 'steps.step3',
    descKey: 'steps.step3Desc',
    image: require('../assets/images/steps/step-3-haram.png'),
  },
  {
    id: 4,
    titleKey: 'steps.step4',
    descKey: 'steps.step4Desc',
    image: require('../assets/images/steps/step-4-tawaf.png'),
  },
  {
    id: 5,
    titleKey: 'steps.step5',
    descKey: 'steps.step5Desc',
    image: require('../assets/images/steps/step-5-maqam.png'),
  },
  {
    id: 6,
    titleKey: 'steps.step6',
    descKey: 'steps.step6Desc',
    image: require('../assets/images/steps/step-6-zamzam.png'),
  },
  {
    id: 7,
    titleKey: 'steps.step7',
    descKey: 'steps.step7Desc',
    image: require('../assets/images/steps/step-7-sai.png'),
  },
  {
    id: 8,
    titleKey: 'steps.step8',
    descKey: 'steps.step8Desc',
    image: require('../assets/images/steps/step-8-halq.png'),
  },
  {
    id: 9,
    titleKey: 'steps.step9',
    descKey: 'steps.step9Desc',
    image: require('../assets/images/steps/step-9-complete.png'),
  },
] as const;

export const MAKKAH_HERO_IMAGE: ImageSourcePropType = require('../assets/images/steps/step-9-complete.png');
