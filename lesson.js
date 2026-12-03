const lessonExamples = {
  食: { before: 'パンを', after: '', meaning: '빵을 먹다', choices: ['買う', '焼く'] },
  水: { before: '', after: 'をのむ', meaning: '물을 마시다', choices: ['お茶', 'ジュース'] },
  本: { before: '', after: 'をよむ', meaning: '책을 읽다', choices: ['しんぶん', 'てがみ'] },
  山: { before: '', after: 'にのぼる', meaning: '산에 오르다', choices: ['木', 'おか'] },
  川: { before: '', after: 'のそばをあるく', meaning: '강가를 걷다', choices: ['山', '駅'] },
  木: { before: '', after: 'の下でやすむ', meaning: '나무 밑에서 쉬다', choices: ['はし', 'やね'] },
  口: { before: '', after: 'をあける', meaning: '입을 열다', choices: ['目', 'ドア'] },
  手: { before: '', after: 'をあらう', meaning: '손을 씻다', choices: ['かお', '足'] },
  目: { before: '', after: 'をとじる', meaning: '눈을 감다', choices: ['口', 'まど'] },
  耳: { before: '', after: 'がいたい', meaning: '귀가 아프다', choices: ['目', '足'] },
  ねこ: { before: '', after: 'がねる', meaning: '고양이가 잔다', choices: ['いぬ', 'とり'] },
  いる: { before: 'ねこが', after: '', meaning: '고양이가 있다', choices: ['ある', 'いない'] },
  ある: { before: '本が', after: '', meaning: '책이 있다', choices: ['いる', 'ない'] },
  これ: { before: '', after: 'は本です', meaning: '이것은 책이에요', choices: ['それ', 'あれ'] },
  そこ: { before: '', after: 'にある', meaning: '거기에 있다', choices: ['ここ', 'あそこ'] },
  いつ: { before: '', after: '行きますか', meaning: '언제 가요?', choices: ['どこに', 'だれと'] },
  いくら: { before: '', after: 'ですか', meaning: '얼마예요?', choices: ['なんじ', 'いつ'] },
  はい: { before: '', after: '、そうです', meaning: '네, 맞아요', choices: ['いいえ', 'たぶん'] },
  いいえ: { before: '', after: '、ちがいます', meaning: '아니요, 달라요', choices: ['はい', 'たぶん'] },
  ありがとう: { before: 'いつも', after: '', meaning: '항상 고마워', choices: ['ごめんね', 'おめでとう'] },
};

function createVocabularyLesson(root, { allCards, markLearned, playTap, onComplete, hasNewCards }) {
  const part = (name) => root.querySelector(`#lesson-${name}`);
  const task = part('task');
  const prompt = part('prompt');
  const details = part('details');
  const phrase = part('phrase');
  const phraseJapanese = part('phrase-japanese');
  const phraseKorean = part('phrase-korean');
  const listen = part('listen');
  const audio = part('audio');
  const audioStatus = part('audio-status');
  const choices = part('choices');
  const feedback = part('feedback');
  const feedbackLabel = part('feedback-label');
  const feedbackAnswer = part('feedback-answer');
  const next = part('next');
  const credit = part('credit');
  const creditSource = part('source');
  const creditLicense = part('license');
  const progress = part('progress');
  const count = part('count');
  let words = [];
  let queue = [];
  let passed = new Map();
  let correct = '';
  let selected = '';
  let graded = false;
  let total = 0;
  let completed = 0;

  const japaneseWord = (card) => card.example?.word ?? card.character;
  const reading = (card) => card.example?.reading ?? card.reading ?? card.character;
  const meaning = (card) => card.example?.meaning ?? card.meaning;

  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  function setProgress() {
    progress.max = total;
    progress.value = completed;
    count.textContent = `${completed} / ${total}`;
  }

  function showAudio(card) {
    audio.src = card.pronunciation.src;
    listen.hidden = false;
    listen.textContent = '발음 듣기';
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
      const example = lessonExamples[card.character];
      task.textContent = '문장 완성';
      prompt.hidden = true;
      phrase.hidden = false;
      phraseJapanese.textContent = `${example.before}＿＿${example.after}`;
      phraseKorean.textContent = example.meaning;
      correct = japaneseWord(card);
      renderChoices(example.choices, 'ja');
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
    listen.hidden = true;
    credit.hidden = true;
    audioStatus.textContent = '';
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
      const example = lessonExamples[card.character];
      task.textContent = '새 단어';
      prompt.hidden = false;
      prompt.lang = 'ja';
      prompt.textContent = japaneseWord(card);
      details.hidden = false;
      part('reading').textContent = reading(card);
      part('hangul').textContent = card.hangul;
      part('meaning').textContent = meaning(card);
      phrase.hidden = false;
      phraseJapanese.textContent = `${example.before}${japaneseWord(card)}${example.after}`;
      phraseKorean.textContent = example.meaning;
      showAudio(card);
      next.textContent = '계속';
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
      phraseJapanese.textContent = `${example.before}${japaneseWord(exercise.card)}${example.after}`;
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
    } else if (exercise.kind !== 'teach' && !graded) {
      if (selected) grade(exercise);
    } else {
      queue.shift();
      if (graded && selected !== correct) {
        const later = queue.filter((item) => item.kind !== 'teach').slice(0, 2).at(-1);
        queue.splice(later ? queue.indexOf(later) + 1 : queue.length, 0, exercise);
      }
      playTap();
      render();
    }
  }

  function playPronunciation() {
    const exercise = queue[0];
    if (!exercise) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }

    audio.currentTime = 0;
    audio.play().catch((error) => {
      if (error.name === 'AbortError' || exercise !== queue[0]) return;
      if (exercise.kind === 'listen' && !graded) {
        selected = '';
        listen.hidden = true;
        credit.hidden = true;
        audioStatus.textContent = '발음 재생 실패';
        renderQuestion(exercise, true);
      } else {
        audioStatus.textContent = '발음 재생 실패';
      }
    });
  }

  next.addEventListener('click', advance);
  listen.addEventListener('click', playPronunciation);
  audio.addEventListener('playing', () => { listen.textContent = '정지'; });
  audio.addEventListener('pause', () => { listen.textContent = '발음 듣기'; });
  audio.addEventListener('ended', () => { listen.textContent = '발음 듣기'; });

  return {
    start(cardsForLesson, focus) {
      words = cardsForLesson;
      queue = words.flatMap((card) => [{ kind: 'teach', card }, { kind: 'meaning', card }]);
      for (const [index, card] of words.entries()) {
        queue.push({ kind: 'listen', card });
        queue.push({ kind: 'sentence', card: words[(index + 1) % words.length] });
      }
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
