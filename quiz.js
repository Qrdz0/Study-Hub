{
  const [run, done, pos, score, question, opts, status, next, final, restart] =
    ['#t-run', '#t-done', '#t-pos', '#t-score', '#t-q', '#t-opts', '#t-status', '#t-next', '#t-final', '#t-restart'].map(s => document.querySelector(s));
  const exam = document.querySelector('#exam');
  const cards = [...document.querySelectorAll('.deck .a')];
  // pages with an exam bank get application questions, the rest are built from the cards
  const pool = exam ? [...exam.content.children] : cards;
  const LEN = Math.min(20, pool.length);
  // explanation box, shown only after a wrong answer
  const why = document.createElement('div');
  why.className = 'why-box';
  why.id = 't-why';
  why.hidden = true;
  why.innerHTML = '<p class="meta">Onthoud</p><p></p>';
  status.after(why);
  let test, k, right, answer;

  const shuffle = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const words = el => new Set(el.textContent.toLowerCase().match(/\p{L}{4,}/gu) || []);
  const overlap = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n || 1); };

  // exam bank: the first option is correct
  const fromExam = li => {
    const options = [...li.querySelectorAll('li')];
    return { q: li.querySelector('p').textContent, right: options[0], options, why: li.querySelector('.why')?.textContent };
  };
  // card: wrong options are picked from the answers that share the most words, so they look alike
  const fromCard = a => {
    const w = words(a);
    const near = cards.filter(c => c !== a).map(c => [c, overlap(w, words(c))]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([c]) => c);
    return { q: a.previousElementSibling.textContent, right: a, options: [a, ...shuffle(near).slice(0, 3)] };
  };

  const option = (el, item) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.className = 'option';
    b.lang = el.closest('[lang]')?.lang || '';
    b.append(...el.cloneNode(true).childNodes);
    b.addEventListener('click', () => pick(b));
    if (el === item.right) answer = b;
    li.append(b);
    return li;
  };

  let item;
  const ask = () => {
    item = (exam ? fromExam : fromCard)(test[k]);
    pos.textContent = `Vraag ${k + 1} van ${LEN}`;
    score.textContent = `${right} juist`;
    question.textContent = item.q;
    opts.replaceChildren(...shuffle(item.options).map(el => option(el, item)));
    status.textContent = '';
    why.hidden = true;
    next.removeAttribute('aria-describedby');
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
    if (b !== answer && item.why) {
      why.lastChild.textContent = item.why;
      why.hidden = false;
      next.setAttribute('aria-describedby', 't-why');
    }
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
