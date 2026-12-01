{
  const pool = [...document.querySelectorAll('.deck li')].map(li => ({ q: li.querySelector('.q'), a: li.querySelector('.a') }));
  const [run, done, pos, score, question, opts, status, next, final, restart] =
    ['#t-run', '#t-done', '#t-pos', '#t-score', '#t-q', '#t-opts', '#t-status', '#t-next', '#t-final', '#t-restart'].map(s => document.querySelector(s));
  const LEN = Math.min(20, pool.length);
  let test, k, right, answer;

  const shuffle = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const option = card => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.className = 'option';
    b.append(...card.a.cloneNode(true).childNodes);
    b.addEventListener('click', () => pick(b));
    if (card === test[k]) answer = b;
    li.append(b);
    return li;
  };

  const ask = () => {
    const card = test[k];
    pos.textContent = `Vraag ${k + 1} van ${LEN}`;
    score.textContent = `${right} juist`;
    question.textContent = card.q.textContent;
    opts.replaceChildren(...shuffle([card, ...shuffle(pool.filter(c => c !== card)).slice(0, 3)]).map(option));
    status.textContent = '';
    next.hidden = true;
    next.textContent = k === LEN - 1 ? 'Bekijk resultaat' : 'Volgende vraag';
    question.focus();
  };

  const pick = b => {
    for (const o of opts.querySelectorAll('button')) o.disabled = true;
    answer.classList.add('right');
    if (b === answer) right++;
    else b.classList.add('wrong');
    score.textContent = `${right} juist`;
    status.textContent = b === answer ? 'Juist' : 'Fout, het juiste antwoord is groen gemarkeerd';
    next.hidden = false;
    next.focus();
  };

  const start = () => {
    test = shuffle([...pool]).slice(0, LEN);
    k = right = 0;
    run.hidden = false;
    done.hidden = true;
    ask();
  };

  next.addEventListener('click', () => {
    if (++k < LEN) return ask();
    run.hidden = true;
    done.hidden = false;
    final.textContent = `Je had ${right} van de ${LEN} juist`;
    final.focus();
  });
  restart.addEventListener('click', start);
  document.querySelector('.modes').addEventListener('change', e => e.target.value === 'test' && start());
  // browsers can restore the checked radio on back navigation
  if (document.querySelector('.modes :checked').value === 'test') start();
}
