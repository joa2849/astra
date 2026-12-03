// 우주 퀴즈 — 문제는 data/quiz.csv 에서 관리합니다. (이 파일에는 문제를 적지 않아요)
//
// CSV 열: 묶음, 묶음이름, 문제, 보기1, 보기2, 보기3, 보기4, 정답, 해설
//  - 묶음:     영어 소문자 이름 (예: solar, venus). 행성 카드의 data-quiz 와 같아야 해요.
//  - 묶음이름: 팝업 제목에 쓰여요. "금성" → "🧩 금성 문제"
//  - 정답:     1~4 중 정답 보기 번호

const QUIZ_CSV = "data/quiz.csv";

const list = document.getElementById("quiz-list");
const scoreEl = document.getElementById("score");
const totalEl = document.getElementById("total");

let quizSets = {};       // { solar: { title, items: [...] }, venus: {...} }
let currentSet = "solar";

// ----- CSV 읽기 (따옴표 안의 쉼표·줄바꿈도 처리) -----
function parseCSV(text) {
  text = text.replace(/^﻿/, "");
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ""));
}

function buildSets(rows) {
  const [header, ...data] = rows;
  const col = name => header.indexOf(name);
  const sets = {};
  data.forEach(r => {
    const key = r[col("묶음")].trim();
    if (!sets[key]) sets[key] = { title: `🧩 ${r[col("묶음이름")].trim()} 문제`, items: [] };
    sets[key].items.push({
      q: r[col("문제")],
      options: ["보기1", "보기2", "보기3", "보기4"].map(n => r[col(n)]).filter(v => v && v.trim() !== ""),
      answer: Number(r[col("정답")]) - 1,   // CSV는 1부터, 프로그램은 0부터 셉니다
      explain: r[col("해설")],
      wrongNote: col("오답풀이") >= 0 ? (r[col("오답풀이")] || "") : ""   // 틀렸을 때 보여 줄 풀이 (없어도 됨)
    });
  });
  return sets;
}

// ----- 문제 그리기 -----
// 다른 파일에서도 renderQuiz("venus")처럼 부를 수 있어요. 묶음 제목을 돌려줍니다.
function renderQuiz(setName) {
  if (quizSets[setName]) currentSet = setName;
  const set = quizSets[currentSet];
  list.innerHTML = "";
  if (!set) return "🧩 문제";

  const items = set.items;
  const slideMode = list.dataset.mode === "slide";
  let score = 0;
  scoreEl.textContent = score;
  totalEl.textContent = items.length;

  // 슬라이드 모드: 한 번에 한 문제, 풀면 "다음 문제" 버튼이 켜짐
  let current = 0;
  let nextBtn, progressText, progressFill;
  const cards = [];
  const chosen = [];   // 문제마다 고른 보기 번호 (오답풀이에 씀)

  function showSlide(n) {
    current = n;
    cards.forEach((c, i) => (c.hidden = i !== n));
    progressText.textContent = `${n + 1} / ${items.length}`;
    progressFill.style.width = `${((n + 1) / items.length) * 100}%`;
    nextBtn.disabled = true;
    nextBtn.textContent = n === items.length - 1 ? "결과 보기 🏁" : "다음 문제 →";
    nextBtn.hidden = false;
  }

  function showResult() {
    cards.forEach(c => (c.hidden = true));
    nextBtn.hidden = true;
    progressText.textContent = "완료!";
    progressFill.style.width = "100%";

    const ratio = score / items.length;
    const result = document.createElement("div");
    result.className = "quiz-result";
    const big = document.createElement("p");
    big.className = "result-score";
    big.textContent = `${items.length}문제 중 ${score}개 맞혔어요!`;
    const msg = document.createElement("p");
    msg.className = "result-msg";
    msg.textContent =
      ratio === 1 ? "🚀 완벽해요! 우주 박사님이네요." :
      ratio >= 0.6 ? "⭐ 잘했어요! 조금만 더 하면 만점이에요." :
      "🌙 괜찮아요. 카드 내용을 읽고 다시 도전해 봐요!";
    result.append(big, msg);
    list.insertBefore(result, list.querySelector(".slide-nav"));

    // 📝 오답풀이: 틀린 문제만 모아서 보여 줌
    const wrongs = items
      .map((item, i) => ({ item, i, pick: chosen[i] }))
      .filter(w => w.pick !== w.item.answer);
    if (!wrongs.length) return;

    const review = document.createElement("div");
    review.className = "wrong-review";
    const head = document.createElement("h3");
    head.textContent = `📝 오답풀이 (${wrongs.length}문제)`;
    review.appendChild(head);

    wrongs.forEach(({ item, i, pick }) => {
      const box = document.createElement("div");
      box.className = "wrong-item";

      const q = document.createElement("p");
      q.className = "wrong-q";
      q.textContent = `문제 ${i + 1}. ${item.q}`;

      const mine = document.createElement("p");
      mine.className = "wrong-mine";
      mine.textContent = `❌ 내가 고른 답: ${pick + 1}. ${item.options[pick]}`;

      const right = document.createElement("p");
      right.className = "wrong-right";
      right.textContent = `✅ 정답: ${item.answer + 1}. ${item.options[item.answer]}`;

      box.append(q, mine, right);

      if (item.wrongNote) {
        const why = document.createElement("p");
        why.className = "wrong-why";
        why.textContent = `🤔 틀린 이유: ${item.wrongNote}`;
        box.appendChild(why);
      }

      const exp = document.createElement("p");
      exp.className = "wrong-exp";
      exp.textContent = `💡 ${item.explain}`;
      box.appendChild(exp);

      review.appendChild(box);
    });

    list.insertBefore(review, list.querySelector(".slide-nav"));
  }

  items.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = slideMode ? "quiz slide" : "quiz";

    const num = document.createElement("span");
    num.className = "q-num";
    num.textContent = `문제 ${i + 1}`;
    const qText = document.createElement("p");
    qText.className = "q-text";
    qText.textContent = item.q;
    card.append(num, qText);

    const explain = document.createElement("p");
    explain.className = "explain";
    explain.textContent = "💡 " + item.explain;

    const buttons = item.options.map((opt, j) => {
      const btn = document.createElement("button");
      btn.textContent = `${j + 1}. ${opt}`;
      btn.addEventListener("click", () => {
        buttons.forEach(b => (b.disabled = true));
        chosen[i] = j;
        if (buttons[item.answer]) buttons[item.answer].classList.add("correct");
        if (j === item.answer) {
          score++;
          scoreEl.textContent = score;
        } else {
          btn.classList.add("wrong");
        }
        explain.style.display = "block";
        if (slideMode) {
          nextBtn.disabled = false;
          nextBtn.focus();
        }
      });
      card.appendChild(btn);
      return btn;
    });

    card.appendChild(explain);
    list.appendChild(card);
    cards.push(card);
  });

  if (slideMode && items.length) {
    // 진행 막대 + 다음 버튼
    const top = document.createElement("div");
    top.className = "slide-progress";
    progressText = document.createElement("span");
    progressText.className = "progress-text";
    const bar = document.createElement("div");
    bar.className = "progress-bar";
    progressFill = document.createElement("div");
    progressFill.className = "progress-fill";
    bar.appendChild(progressFill);
    top.append(bar, progressText);
    list.prepend(top);

    const nav = document.createElement("div");
    nav.className = "slide-nav";
    nextBtn = document.createElement("button");
    nextBtn.className = "next-btn";
    nextBtn.addEventListener("click", () => {
      if (current < items.length - 1) showSlide(current + 1);
      else showResult();
    });
    nav.appendChild(nextBtn);
    list.appendChild(nav);

    showSlide(0);
  }

  return set.title;
}

function showLoadError() {
  list.innerHTML = "";
  const msg = document.createElement("p");
  msg.className = "quiz-error";
  msg.textContent = "문제를 불러오지 못했어요. 폴더의 '문제반영.bat'을 한 번 실행한 뒤 새로고침(F5) 해 주세요.";
  list.appendChild(msg);
}

function loadFromText(text) {
  quizSets = buildSets(parseCSV(text));
  renderQuiz(currentSet);
}

// 서버 없이 더블클릭으로 연 경우: 브라우저가 CSV 읽기를 막으므로
// 문제반영.bat이 CSV를 그대로 옮겨 둔 js/quiz-data.js 를 씁니다.
function loadFallback() {
  if (typeof window.QUIZ_CSV_TEXT === "string") loadFromText(window.QUIZ_CSV_TEXT);
  else showLoadError();
}

document.getElementById("reset").addEventListener("click", () => renderQuiz(currentSet));

if (location.protocol === "file:") {
  loadFallback();
} else {
  // 서버나 인터넷에 올린 경우: data/quiz.csv 를 직접 읽음 (항상 최신)
  fetch(QUIZ_CSV, { cache: "no-store" })
    .then(res => {
      if (!res.ok) throw new Error(res.status);
      return res.text();
    })
    .then(loadFromText)
    .catch(loadFallback);
}
