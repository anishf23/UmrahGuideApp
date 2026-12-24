import { ImageSourcePropType } from 'react-native';

export interface StepDua {
  title: string;
  when: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface UmrahStepDetail {
  id: number;
  name: string;
  shortName: string;
  description: string;
  howToDo: string[];
  duas: StepDua[];
  note?: string;
  image: ImageSourcePropType;
}

export interface CounterDuaItem {
  id: string;
  title: string;
  when: string;
  repeat: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

/**
 * Umrah Guide: complete content for all 9 steps.
 * NOTE: Have a qualified scholar review all Arabic text and translations before release.
 */
export const UMRAH_STEP_DETAILS: readonly UmrahStepDetail[] = [
  {
    id: 1,
    name: 'Ihram and niyyah',
    shortName: 'Ihram',
    description: 'Prepare, wear ihram and make your intention for Umrah.',
    howToDo: [
      'Bathe (ghusl) and trim nails before you wear ihram.',
      'Men wear two unstitched white sheets. Women wear modest everyday clothing.',
      'Pray two rakat if it is not a disliked time.',
      'Say your niyyah, then start the Talbiyah.',
    ],
    duas: [
      {
        title: 'Niyyah (intention)',
        when: 'When you enter the state of ihram',
        arabic: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
        transliteration: 'Labbayk Allāhumma ʿumrah.',
        meaning: 'Here I am, O Allah, for Umrah.',
      },
      {
        title: 'Talbiyah',
        when: 'After niyyah, until you see the Kaaba',
        arabic:
          'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
        transliteration:
          'Labbayk Allāhumma labbayk, labbayka lā sharīka laka labbayk. Innal-ḥamda wan-niʿmata laka wal-mulk, lā sharīka lak.',
        meaning:
          'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise and blessings are Yours, and all dominion. You have no partner.',
      },
    ],
    image: require('../assets/images/steps/step-1-ihram.png'),
  },
  {
    id: 2,
    name: 'Cross the Miqat',
    shortName: 'Miqat',
    description:
      'Be in ihram before passing your Miqat and keep reciting the Talbiyah.',
    howToDo: [
      'If flying, make your intention before the plane reaches the Miqat.',
      'Recite the Talbiyah often, loudly for men and softly for women.',
      'Avoid perfume, arguing and cutting hair or nails.',
    ],
    duas: [
      {
        title: 'Talbiyah',
        when: 'Keep repeating from the Miqat until you see the Kaaba',
        arabic:
          'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
        transliteration:
          'Labbayk Allāhumma labbayk, labbayka lā sharīka laka labbayk. Innal-ḥamda wan-niʿmata laka wal-mulk, lā sharīka lak.',
        meaning:
          'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise and blessings are Yours, and all dominion. You have no partner.',
      },
    ],
    image: require('../assets/images/steps/step-2-miqat.png'),
  },
  {
    id: 3,
    name: 'Enter Masjid al-Haram',
    shortName: 'Haram',
    description:
      'Enter with humility and stop the Talbiyah when you see the Kaaba.',
    howToDo: [
      'Enter with your right foot and say the entering dua.',
      'Note your gate name or number for the way back.',
      'Stop the Talbiyah when you reach the Mataf.',
    ],
    duas: [
      {
        title: 'Entering the mosque',
        when: 'At the gate of Masjid al-Haram',
        arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
        transliteration: 'Allāhumma-ftaḥ lī abwāba raḥmatik.',
        meaning: 'O Allah, open for me the doors of Your mercy.',
      },
    ],
    image: require('../assets/images/steps/step-3-haram.png'),
  },
  {
    id: 4,
    name: 'Tawaf',
    shortName: 'Tawaf',
    description:
      'Seven rounds around the Kaaba, counter-clockwise, starting at the Hajr-e-Aswad line.',
    howToDo: [
      'Face the Hajr-e-Aswad, say the start dua and begin.',
      'Keep the Kaaba on your left for all seven rounds.',
      'Men uncover the right shoulder (idtiba) during Tawaf.',
      'Use the Counter tab to keep track of rounds.',
    ],
    duas: [
      {
        title: 'Start of Tawaf',
        when: 'Facing the Hajr-e-Aswad',
        arabic: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ',
        transliteration: 'Bismillāhi wallāhu akbar.',
        meaning: 'In the name of Allah, Allah is the Greatest.',
      },
      {
        title: 'Between the two corners',
        when: 'Between the Yemeni Corner and the Hajr-e-Aswad, each round',
        arabic:
          'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
        transliteration:
          'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.',
        meaning:
          'Our Lord, give us good in this world and good in the next, and protect us from the Fire.',
      },
    ],
    note: 'There is no fixed dua for the other parts of Tawaf. You may make any dua in your own language.',
    image: require('../assets/images/steps/step-4-tawaf.png'),
  },
  {
    id: 5,
    name: 'Pray two rakat',
    shortName: 'Maqam',
    description:
      'Pray two rakat behind Maqam Ibrahim, or anywhere in the mosque if it is crowded.',
    howToDo: [
      'Move out of the Mataf before you pray.',
      'Pray two short rakat. It is Sunnah to recite Surah al-Kafirun in the first and Surah al-Ikhlas in the second.',
      'Do not push through the crowd to reach the Maqam.',
    ],
    duas: [
      {
        title: 'On approaching Maqam Ibrahim (Quran 2:125)',
        when: 'When you come near the Maqam, before praying',
        arabic: 'وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى',
        transliteration: 'Wattakhidhū min maqāmi Ibrāhīma muṣallā.',
        meaning: 'And take the standing place of Ibrahim as a place of prayer.',
      },
    ],
    image: require('../assets/images/steps/step-5-maqam.png'),
  },
  {
    id: 6,
    name: 'Drink Zamzam',
    shortName: 'Zamzam',
    description: 'Drink Zamzam water and make dua.',
    howToDo: [
      'Find a Zamzam point in the mosque.',
      'Drink standing or sitting, in three sips if you like.',
      'Make dua while you drink.',
    ],
    duas: [
      {
        title: 'Zamzam',
        when: 'While drinking Zamzam',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ',
        transliteration:
          'Allāhumma innī asʾaluka ʿilman nāfiʿan wa rizqan wāsiʿan wa shifāʾan min kulli dāʾ.',
        meaning:
          'O Allah, I ask You for beneficial knowledge, abundant provision and healing from every illness.',
      },
    ],
    image: require('../assets/images/steps/step-6-zamzam.png'),
  },
  {
    id: 7,
    name: 'Saʿi',
    shortName: 'Saʿi',
    description:
      'Seven laps between Safa and Marwa. Start at Safa and finish at Marwa.',
    howToDo: [
      'Go up Safa, face the Kaaba and make dua.',
      'Walk to Marwa. That is lap one.',
      'Men walk faster between the green lights.',
      'Finish lap seven at Marwa.',
    ],
    duas: [
      {
        title: 'On first approaching Safa (Quran 2:158)',
        when: 'Once, when you come near Safa at the start',
        arabic:
          'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ، أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ',
        transliteration:
          'Innaṣ-Ṣafā wal-Marwata min shaʿāʾirillāh. Abdaʾu bimā badaʾallāhu bih.',
        meaning:
          'Indeed, Safa and Marwa are among the symbols of Allah. I begin with what Allah began with.',
      },
      {
        title: 'On Safa and Marwa',
        when: 'At the top of each hill',
        arabic:
          'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
        transliteration:
          'Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ʿalā kulli shayʾin qadīr.',
        meaning:
          'There is no god but Allah alone, with no partner. His is the dominion and the praise, and He is over all things capable.',
      },
    ],
    image: require('../assets/images/steps/step-7-sai.png'),
  },
  {
    id: 8,
    name: 'Halq or Taqsir',
    shortName: 'Halq',
    description: 'Men shave or trim all hair. Women trim a fingertip length.',
    howToDo: [
      'Use a licensed barber or trim carefully yourself.',
      'Women trim about one fingertip length from the ends.',
      'This ends your ihram restrictions.',
    ],
    duas: [],
    note: 'No specific dua is required here. You may make any personal dua and thank Allah.',
    image: require('../assets/images/steps/step-8-halq.png'),
  },
  {
    id: 9,
    name: 'Umrah complete',
    shortName: 'Complete',
    description: 'Your Umrah is finished. Thank Allah and ask Him to accept it.',
    howToDo: [
      'Say thanks to Allah and make a long dua.',
      'Review your report and save the PDF.',
      'You may now return to normal clothing.',
    ],
    duas: [],
    note: 'No specific dua is required here. Make dua for acceptance in your own words.',
    image: require('../assets/images/steps/step-9-complete.png'),
  },
] as const;

export const COUNTER_DUAS: {
  tawaf: readonly CounterDuaItem[];
  sai: readonly CounterDuaItem[];
  note: string;
} = {
  tawaf: [
    {
      id: 'tawaf-start',
      title: 'Start of Tawaf',
      when: 'Facing the Hajr-e-Aswad, at the start of round 1',
      repeat: 'Once',
      arabic: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ',
      transliteration: 'Bismillāhi wallāhu akbar.',
      meaning: 'In the name of Allah, Allah is the Greatest.',
    },
    {
      id: 'tawaf-black-stone',
      title: 'Each time you pass the Hajr-e-Aswad line',
      when: 'At the end of every round, facing or pointing to the Hajr-e-Aswad',
      repeat: 'Each round',
      arabic: 'اللَّهُ أَكْبَرُ',
      transliteration: 'Allāhu akbar.',
      meaning: 'Allah is the Greatest.',
    },
    {
      id: 'tawaf-between-corners',
      title: 'Between the two corners',
      when: 'Between the Yemeni Corner (Rukn al-Yamani) and the Hajr-e-Aswad, in every round',
      repeat: 'Each round',
      arabic:
        'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      transliteration:
        'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.',
      meaning:
        'Our Lord, give us good in this world and good in the next, and protect us from the Fire.',
    },
  ],
  sai: [
    {
      id: 'sai-safa-start',
      title: 'On first approaching Safa (Quran 2:158)',
      when: 'Once, when you come near Safa before lap 1',
      repeat: 'Once',
      arabic:
        'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ، أَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ',
      transliteration:
        'Innaṣ-Ṣafā wal-Marwata min shaʿāʾirillāh. Abdaʾu bimā badaʾallāhu bih.',
      meaning:
        'Indeed, Safa and Marwa are among the symbols of Allah. I begin with what Allah began with.',
    },
    {
      id: 'sai-hill-dhikr',
      title: 'On top of Safa and on top of Marwa',
      when: 'Facing the Kaaba at the top of each hill, at the start and end of every lap',
      repeat: 'Three times, with your own dua in between',
      arabic:
        'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ',
      transliteration:
        'Allāhu akbar, Allāhu akbar, Allāhu akbar. Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ʿalā kulli shayʾin qadīr. Lā ilāha illallāhu waḥdah, anjaza waʿdah, wa naṣara ʿabdah, wa hazamal-aḥzāba waḥdah.',
      meaning:
        'Allah is the Greatest (three times). There is no god but Allah alone, with no partner. His is the dominion and the praise, and He is over all things capable. There is no god but Allah alone. He fulfilled His promise, helped His servant and defeated the confederates alone.',
    },
    {
      id: 'sai-green-lights',
      title: 'Between the green lights',
      when: 'While walking between the two green lights (commonly recited, narrated from the Companions)',
      repeat: 'As you walk',
      arabic: 'رَبِّ اغْفِرْ وَارْحَمْ إِنَّكَ أَنتَ الْأَعَزُّ الْأَكْرَمُ',
      transliteration: 'Rabbighfir warḥam innaka antal-aʿazzul-akram.',
      meaning:
        'My Lord, forgive and have mercy. Indeed, You are the Most Mighty, the Most Generous.',
    },
  ],
  note: 'Other than these, there is no fixed dua for each round or lap. Pilgrims may make any dua in their own language.',
};

export interface DuaReaderItem {
  id: string;
  stepName: string;
  title: string;
  when: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

/**
 * Curated list of 11 unique Umrah duas for the swipeable Duas reader screen.
 */
export const ALL_UMRAH_DUAS: readonly DuaReaderItem[] = [
  {
    id: 'dua-1',
    stepName: 'Ihram and niyyah',
    ...UMRAH_STEP_DETAILS[0].duas[0],
  },
  {
    id: 'dua-2',
    stepName: 'Ihram and niyyah',
    ...UMRAH_STEP_DETAILS[0].duas[1],
  },
  {
    id: 'dua-3',
    stepName: 'Enter Masjid al-Haram',
    ...UMRAH_STEP_DETAILS[2].duas[0],
  },
  {
    id: 'dua-4',
    stepName: 'Tawaf',
    ...UMRAH_STEP_DETAILS[3].duas[0],
  },
  {
    id: 'dua-5',
    stepName: 'Tawaf',
    title: COUNTER_DUAS.tawaf[1].title,
    when: COUNTER_DUAS.tawaf[1].when,
    arabic: COUNTER_DUAS.tawaf[1].arabic,
    transliteration: COUNTER_DUAS.tawaf[1].transliteration,
    meaning: COUNTER_DUAS.tawaf[1].meaning,
  },
  {
    id: 'dua-6',
    stepName: 'Tawaf',
    ...UMRAH_STEP_DETAILS[3].duas[1],
  },
  {
    id: 'dua-7',
    stepName: 'Pray two rakat',
    ...UMRAH_STEP_DETAILS[4].duas[0],
  },
  {
    id: 'dua-8',
    stepName: 'Drink Zamzam',
    ...UMRAH_STEP_DETAILS[5].duas[0],
  },
  {
    id: 'dua-9',
    stepName: 'Saʿi',
    ...UMRAH_STEP_DETAILS[6].duas[0],
  },
  {
    id: 'dua-10',
    stepName: 'Saʿi',
    ...UMRAH_STEP_DETAILS[6].duas[1],
  },
  {
    id: 'dua-11',
    stepName: 'Saʿi',
    title: COUNTER_DUAS.sai[2].title,
    when: COUNTER_DUAS.sai[2].when,
    arabic: COUNTER_DUAS.sai[2].arabic,
    transliteration: COUNTER_DUAS.sai[2].transliteration,
    meaning: COUNTER_DUAS.sai[2].meaning,
  },
] as const;
