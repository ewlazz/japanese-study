const lessonExamples = {
  食: { before: [['パン', '빵'], ['を', '~을/를 (오)']], meaning: '빵을 먹다' },
  水: { after: [['を', '~을/를 (오)'], ['のむ', '마시다']], meaning: '물을 마시다' },
  本: { after: [['を', '~을/를 (오)'], ['よむ', '읽다']], meaning: '책을 읽다' },
  山: { after: [['に', '~에'], ['のぼる', '오르다']], meaning: '산에 오르다' },
  川: { after: [['の', '~의'], ['そば', '곁'], ['を', '~을/를 (오)'], ['あるく', '걷다']], meaning: '강가를 걷다' },
  木: { after: [['の', '~의'], ['した', '아래'], ['で', '~에서'], ['やすむ', '쉬다']], meaning: '나무 밑에서 쉬다' },
  口: { after: [['を', '~을/를 (오)'], ['あける', '열다']], meaning: '입을 열다' },
  手: { after: [['を', '~을/를 (오)'], ['あらう', '씻다']], meaning: '손을 씻다' },
  目: { after: [['を', '~을/를 (오)'], ['とじる', '감다']], meaning: '눈을 감다' },
  耳: { after: [['が', '~이/가'], ['いたい', '아프다']], meaning: '귀가 아프다' },
  ねこ: { after: [['が', '~이/가'], ['ねる', '자다']], meaning: '고양이가 잔다' },
  いる: { before: [['ねこ', '고양이'], ['が', '~이/가']], meaning: '고양이가 있다' },
  ある: { before: [['ほん', '책'], ['が', '~이/가']], meaning: '책이 있다' },
  これ: { after: [['は', '~은/는 (와)'], ['ほん', '책'], ['です', '~이에요']], meaning: '이것은 책이에요' },
  そこ: { after: [['に', '~에'], ['ある', '있다']], meaning: '거기에 있다' },
  いつ: { after: [['いきます', '가요'], ['か', '질문을 나타냄']], meaning: '언제 가요?' },
  いくら: { after: [['です', '~이에요'], ['か', '질문을 나타냄']], meaning: '얼마예요?' },
  はい: { punctuation: '、', after: [['そうです', '맞아요']], meaning: '네, 맞아요' },
  いいえ: { punctuation: '、', after: [['ちがいます', '달라요']], meaning: '아니요, 달라요' },
  ありがとう: { before: [['いつも', '항상']], meaning: '항상 고마워' },
};

function createVocabularyLesson(root, { allCards, markLearned, playTap, onComplete, hasNewCards }) {
  const part = (name) => root.querySelector(`#lesson-${name}`);
  const task = part('task');
  const prompt = part('prompt');
  const details = part('details');
  const phrase = part('phrase');
  const phraseJapanese = part('phrase-japanese');
  const phraseKorean = part('phrase-korean');
  const phraseParts = part('phrase-parts');
  const audioActions = part('audio-actions');
  const listen = part('listen');
  const listenSlow = part('listen-slow');
  const audio = part('audio');
  const audioStatus = part('audio-status');
  const choices = part('choices');
  const feedback = part('feedback');
  const feedbackLabel = part('feedback-label');
  const feedbackAnswer = part('feedback-answer');
  const previous = part('previous');
  const next = part('next');
  const credit = part('credit');
  const creditSource = part('source');
  const creditLicense = part('license');
  const progress = part('progress');
  const count = part('count');
  const countLabel = part('count-label');
  let words = [];
  let queue = [];
  let passed = new Map();
  let correct = '';
  let selected = '';
  let graded = false;
  let total = 0;
  let completed = 0;
  let activeAudioButton = listen;

  const japaneseWord = (card) => card.example?.word ?? card.character;
  const reading = (card) => card.example?.reading ?? card.reading ?? card.character;
  const meaning = (card) => card.example?.meaning ?? card.meaning;
  const isIntroduction = (exercise) => exercise.kind === 'teach' || exercise.kind === 'phrase';

  function sentence(example, word) {
    return [
      ...(example.before ?? []).map(([text]) => text),
      word,
      example.punctuation ?? '',
      ...(example.after ?? []).map(([text]) => text),
    ].join('');
  }

  function showSentence(card, introduce) {
    const example = lessonExamples[card.character];
    phrase.hidden = false;
    phraseJapanese.textContent = sentence(example, introduce ? japaneseWord(card) : '＿＿');
    phraseKorean.textContent = example.meaning;
    phraseParts.hidden = !introduce;
    if (!introduce) return;

    const target = japaneseWord(card);
    const kana = reading(card);
    const targetLabel = kana === target ? target : `${target}（${kana}）`;
    const components = [...(example.before ?? []), [targetLabel, meaning(card)], ...(example.after ?? [])];
    phraseParts.replaceChildren();
    for (const [japanese, korean] of components) {
      const group = document.createElement('div');
      const word = document.createElement('dt');
      const gloss = document.createElement('dd');
      word.lang = 'ja';
      word.textContent = japanese;
      gloss.textContent = korean;
      group.append(word, gloss);
      phraseParts.append(group);
    }
  }

  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  function setProgress() {
    const exercise = queue[0];
    const teaching = exercise && isIntroduction(exercise);
    const maximum = teaching ? words.length : total;
    const current = teaching ? words.indexOf(exercise.card) + 1 : completed;
    const label = teaching ? exercise.kind === 'teach' ? '단어' : '문장' : '문제';
    countLabel.textContent = label;
    progress.setAttribute('aria-label', `${label} 진행도`);
    progress.max = maximum;
    progress.value = current;
    count.textContent = `${current} / ${maximum}`;
  }

  function showAudioState(playing) {
    listen.textContent = playing && activeAudioButton === listen ? '정지' : '발음 듣기';
    listenSlow.textContent = playing && activeAudioButton === listenSlow ? '정지' : '천천히 듣기';
  }

  function showAudio(card, withSlow = false) {
    audio.src = card.pronunciation.src;
    audioActions.hidden = false;
    listenSlow.hidden = !withSlow;
    showAudioState(false);
    creditSource.href = card.pronunciation.source;
    creditSource.textContent = `${card.pronunciation.speaker} · Lingua Libre`;
    creditLicense.href = card.pronunciation.licenseUrl;
    creditLicense.textContent = card.pronunciation.license;
    credit.hidden = false;
  }

  function renderChoices(values, language) {
    const otherValues = [...new Set(values)].filter((value) => value !== correct);
    const options = shuffle([correct, ...otherValues.slice(0, 2)]);
    choices.replaceChildren();
    for (const [index, value] of options.entries()) {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'button lesson-choice';
      option.lang = language;
      option.textContent = value;
      option.setAttribute('aria-pressed', 'false');
      option.setAttribute('aria-keyshortcuts', String(index + 1));
      option.addEventListener('click', () => {
        if (graded) return;
        selected = value;
        for (const peer of choices.children) peer.setAttribute('aria-pressed', String(peer === option));
        next.disabled = false;
      });
      choices.append(option);
    }
    choices.hidden = false;
  }

  function renderQuestion(exercise, fallback = false) {
    const { card, kind } = exercise;
    const alternatives = [...words, ...allCards];
    prompt.hidden = false;
    prompt.lang = 'ja';
    next.textContent = '확인';
    next.disabled = true;

    if (kind === 'meaning') {
      task.textContent = '뜻 고르기';
      prompt.textContent = japaneseWord(card);
      correct = meaning(card);
      renderChoices(alternatives.map(meaning), 'ko');
    } else if (kind === 'listen' && !fallback) {
      task.textContent = '듣고 고르기';
      prompt.hidden = true;
      showAudio(card);
      correct = japaneseWord(card);
      renderChoices(alternatives.map(japaneseWord), 'ja');
    } else if (kind === 'listen') {
      task.textContent = '읽기 고르기';
      prompt.textContent = japaneseWord(card);
      correct = card.hangul;
      renderChoices(alternatives.map((word) => word.hangul), 'ko');
    } else {
      task.textContent = '문장 완성';
      prompt.hidden = true;
      showSentence(card, false);
      correct = japaneseWord(card);
      renderChoices(alternatives.map(japaneseWord), 'ja');
    }
  }

  function render(focus = true) {
    audio.pause();
    selected = '';
    graded = false;
    feedback.hidden = true;
    choices.hidden = true;
    prompt.hidden = true;
    details.hidden = true;
    phrase.hidden = true;
    audioActions.hidden = true;
    credit.hidden = true;
    audioStatus.textContent = '';
    previous.hidden = true;
    next.disabled = false;
    const exercise = queue[0];
    if (!exercise) {
      task.textContent = '레슨 완료';
      prompt.hidden = false;
      prompt.lang = 'ko';
      prompt.textContent = `연습한 단어 ${words.length}개`;
      next.textContent = hasNewCards() ? '다음 레슨' : '홈';
    } else if (exercise.kind === 'teach') {
      const { card } = exercise;
      const index = words.indexOf(card);
      task.textContent = '듣고 따라 읽기';
      prompt.hidden = false;
      prompt.lang = 'ja';
      prompt.textContent = japaneseWord(card);
      details.hidden = false;
      part('reading').textContent = reading(card);
      part('hangul').textContent = card.hangul;
      part('meaning').textContent = meaning(card);
      showAudio(card, true);
      previous.hidden = index === 0;
      previous.textContent = '이전 단어';
      next.textContent = index === words.length - 1 ? '문제 시작' : '다음 단어';
    } else if (exercise.kind === 'phrase') {
      const index = words.indexOf(exercise.card);
      task.textContent = '문장 배우기';
      showSentence(exercise.card, true);
      previous.hidden = index === 0;
      previous.textContent = '이전 문장';
      next.textContent = index === words.length - 1 ? '문제 시작' : '다음 문장';
    } else {
      renderQuestion(exercise);
    }
    setProgress();
    if (focus) {
      task.focus({ preventScroll: true });
      task.scrollIntoView({ block: 'nearest' });
    }
  }

  function grade(exercise) {
    graded = true;
    const right = selected === correct;
    feedback.dataset.result = right ? 'correct' : 'wrong';
    feedbackLabel.textContent = right ? '정답' : '오답. 정답은';
    feedbackAnswer.textContent = right ? '' : correct;
    feedbackAnswer.lang = choices.firstElementChild.lang;
    feedback.hidden = false;
    for (const option of choices.children) {
      option.setAttribute('aria-disabled', 'true');
      if (option.textContent === correct) option.dataset.result = 'correct';
      else if (option.textContent === selected) option.dataset.result = 'wrong';
    }
    if (exercise.kind === 'sentence') {
      const example = lessonExamples[exercise.card.character];
      phraseJapanese.textContent = sentence(example, japaneseWord(exercise.card));
    }
    if (right) {
      const tasks = passed.get(exercise.card);
      tasks.add(exercise.kind);
      completed += 1;
      if (tasks.size === 3) markLearned(exercise.card);
      setProgress();
    }
    next.textContent = '계속';
    next.focus({ preventScroll: true });
  }

  function advance() {
    const exercise = queue[0];
    if (!exercise) {
      onComplete();
    } else if (!isIntroduction(exercise) && !graded) {
      if (selected) grade(exercise);
    } else {
      queue.shift();
      if (graded && selected !== correct) {
        const later = queue.filter((item) => !isIntroduction(item)).slice(0, 2).at(-1);
        queue.splice(later ? queue.indexOf(later) + 1 : queue.length, 0, exercise);
      }
      playTap();
      render();
    }
  }

  function playPronunciation(rate, button) {
    const exercise = queue[0];
    if (!exercise) return;
    if (!audio.paused && activeAudioButton === button) {
      audio.pause();
      return;
    }

    activeAudioButton = button;
    audio.playbackRate = rate;
    audio.currentTime = 0;
    showAudioState(!audio.paused);
    audio.play().catch((error) => {
      if (error.name === 'AbortError' || exercise !== queue[0]) return;
      showAudioState(false);
      if (exercise.kind === 'listen' && !graded) {
        selected = '';
        audioActions.hidden = true;
        credit.hidden = true;
        audioStatus.textContent = '발음 재생 실패';
        renderQuestion(exercise, true);
      } else {
        audioStatus.textContent = '발음 재생 실패';
      }
    });
  }

  next.addEventListener('click', advance);
  previous.addEventListener('click', () => {
    const index = words.indexOf(queue[0].card);
    if (index > 0) {
      queue.unshift({ kind: queue[0].kind, card: words[index - 1] });
      render();
    }
  });
  listen.addEventListener('click', () => playPronunciation(1, listen));
  listenSlow.addEventListener('click', () => playPronunciation(0.75, listenSlow));
  audio.addEventListener('playing', () => showAudioState(true));
  audio.addEventListener('pause', () => showAudioState(!audio.paused));
  audio.addEventListener('ended', () => showAudioState(false));

  return {
    start(cardsForLesson, focus) {
      words = cardsForLesson;
      queue = words.map((card) => ({ kind: 'teach', card }));
      for (const [index, card] of words.entries()) {
        queue.push({ kind: 'meaning', card });
        queue.push({ kind: 'listen', card: words[(index + 1) % words.length] });
      }
      queue.push(...words.map((card) => ({ kind: 'phrase', card })));
      queue.push(...words.map((card) => ({ kind: 'sentence', card })));
      passed = new Map(words.map((card) => [card, new Set()]));
      total = words.length * 3;
      completed = 0;
      render(focus);
    },
    stop() {
      audio.pause();
      queue = [];
    },
    handleKey(event, target) {
      if (!choices.hidden && !graded && /^[1-3]$/.test(event.key)) {
        const option = choices.children[Number(event.key) - 1];
        if (option) {
          event.preventDefault();
          option.click();
        }
      } else if (!next.disabled && !target?.closest('button, a') && (event.code === 'Space' || event.key === 'Enter')) {
        event.preventDefault();
        next.click();
      }
    },
  };
}
