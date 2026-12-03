function commonsRecording(word, folder, speaker = 'Fukujinzuke', license = 'CC BY 4.0') {
  const filename = `LL-Q5287 (jpn)-${speaker}-${word}.wav`;
  const page = encodeURIComponent(filename.replaceAll(' ', '_'));
  return {
    src: `https://upload.wikimedia.org/wikipedia/commons/${folder}/${page}`,
    source: `https://commons.wikimedia.org/wiki/File:${page}`,
    speaker,
    license,
    licenseUrl: license === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by/4.0/',
  };
}

function localRecording(word, folder, speaker, license) {
  return { ...commonsRecording(word, folder, speaker, license), src: `./voice-${encodeURIComponent(word)}.wav` };
}

const cards = [
  {
    character: '食', hangul: '타베루', meaning: '먹다, 음식',
    on: 'ショク', kun: 'た(べる)',
    example: { word: '食べる', reading: 'たべる', meaning: '먹다' },
    image: { src: './card-food.jpg', alt: '주먹밥을 한입 먹고 웃는 흑발 캐릭터' },
    pronunciation: { ...commonsRecording('食べる', 'a/a3'), src: './taberu.wav', word: '食べる' },
    strokes: [
      'M54 14 C50 25 31 42 15 49', 'M54 17 C64 28 82 41 96 47', 'M51 34 Q56 37 59 42',
      'M39 50 Q53 48 71 46 Q74 46 73 50 L70 70', 'M39 59 L71 56', 'M39 70 L70 67',
      'M39 50 Q39 73 38 92 Q47 88 55 83', 'M76 71 Q71 77 64 81', 'M53 73 Q64 85 89 94',
    ],
  },
  {
    character: '水', reading: 'みず', hangul: '미즈', meaning: '물',
    pronunciation: localRecording('水', '8/83'),
    strokes: ['M55 17 L55 90 Q54 96 43 86', 'M19 47 L42 43 Q37 62 16 79', 'M82 34 Q74 43 62 50', 'M59 48 Q69 67 96 81'],
  },
  {
    character: '本', reading: 'ほん', hangul: '혼', meaning: '책',
    pronunciation: localRecording('本', '0/08'),
    strokes: ['M20 38 Q57 35 91 35', 'M56 16 Q55 57 55 95', 'M52 40 Q42 63 15 80', 'M60 40 Q74 63 97 78', 'M38 74 Q54 72 73 72'],
  },
  {
    character: '山', reading: 'やま', hangul: '야마', meaning: '산',
    pronunciation: localRecording('山', 'b/b1', 'Higa4', 'CC0'),
    strokes: ['M56 20 L55 81', 'M24 43 L24 85 Q51 82 89 81', 'M89 38 L88 91'],
  },
  {
    character: '川', reading: 'かわ', hangul: '카와', meaning: '강, 하천',
    pronunciation: localRecording('川', 'b/bc'),
    strokes: ['M29 23 Q31 70 17 92', 'M55 28 L54 77', 'M83 18 L82 94'],
  },
  {
    character: '木', reading: 'き', hangul: '키', meaning: '나무',
    pronunciation: commonsRecording('木', '9/9a'),
    strokes: ['M20 40 Q57 37 90 36', 'M55 16 L55 96', 'M53 40 Q42 65 15 84', 'M59 42 Q70 62 97 81'],
  },
  {
    character: '口', reading: 'くち', hangul: '쿠치', meaning: '입',
    pronunciation: commonsRecording('口', '3/36'),
    strokes: ['M26 33 Q29 53 31 81', 'M26 33 Q52 29 84 29 L79 77', 'M31 77 Q54 75 79 75'],
  },
  {
    character: '手', reading: 'て', hangul: '테', meaning: '손',
    pronunciation: commonsRecording('手', 'f/fe'),
    strokes: ['M78 20 Q62 28 32 33', 'M30 46 Q53 44 79 42', 'M17 64 Q54 61 95 60', 'M55 29 Q60 58 59 88 Q59 98 44 87'],
  },
  {
    character: '目', reading: 'め', hangul: '메', meaning: '눈',
    pronunciation: commonsRecording('目', '8/82'),
    strokes: ['M34 25 L35 89', 'M34 25 Q55 22 77 21 L76 89', 'M35 43 L76 41', 'M35 62 L76 59', 'M35 82 L76 79'],
  },
  {
    character: '耳', reading: 'みみ', hangul: '미미', meaning: '귀',
    pronunciation: commonsRecording('耳', 'a/ab'),
    strokes: ['M21 26 Q59 24 90 23', 'M37 25 L37 77', 'M37 43 L73 41', 'M37 59 L73 57', 'M19 82 Q52 76 92 68', 'M74 24 L73 96'],
  },
  { character: 'ねこ', hangul: '네코', meaning: '고양이', pronunciation: commonsRecording('ねこ', 'b/b9') },
  { character: 'いる', hangul: '이루', meaning: '있다 (사람·동물)', pronunciation: commonsRecording('いる', 'd/d6') },
  { character: 'ある', hangul: '아루', meaning: '있다 (물건 등)', pronunciation: commonsRecording('ある', '0/08') },
  { character: 'これ', hangul: '코레', meaning: '이것', pronunciation: commonsRecording('これ', '4/4e') },
  { character: 'そこ', hangul: '소코', meaning: '거기', pronunciation: commonsRecording('そこ', 'a/ac') },
  { character: 'いつ', hangul: '이츠', meaning: '언제', pronunciation: commonsRecording('いつ', '8/81') },
  { character: 'いくら', hangul: '이쿠라', meaning: '얼마', pronunciation: commonsRecording('いくら', '2/28') },
  { character: 'はい', hangul: '하이', meaning: '네', pronunciation: commonsRecording('はい', 'b/b8') },
  { character: 'いいえ', hangul: '이이에', meaning: '아니요', pronunciation: commonsRecording('いいえ', 'c/c0') },
  { character: 'ありがとう', hangul: '아리가토', meaning: '고마워', pronunciation: commonsRecording('ありがとう', '3/32') },
];
