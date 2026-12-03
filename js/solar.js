// 태양계 페이지 — 지구형 / 목성형 행성 전환
// data-tab="terrestrial" 또는 "jovian"을 가진 메뉴·버튼·카드를 누르면 해당 종류로 바뀝니다.

const TABS = ["terrestrial", "jovian"];

function showTab(name, scroll) {
  if (!TABS.includes(name)) name = TABS[0];

  // 행성 카드 묶음 보이기/숨기기
  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.hidden = panel.id !== name;
  });

  // 네비게이션 바 버튼, 상단 메뉴, 종류 카드에 '선택됨' 표시
  document.querySelectorAll("[data-tab]").forEach(el => {
    const on = el.dataset.tab === name;
    el.classList.toggle("active", on);
    if (el.classList.contains("tab-btn")) el.setAttribute("aria-selected", on);
  });

  // 크기 비교 줄에서 해당 종류 행성만 밝게
  document.querySelectorAll(".lineup-item").forEach(item => {
    item.classList.toggle("dim", item.dataset.type !== name);
  });

  if (scroll) {
    document.getElementById("planets").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.querySelectorAll("[data-tab]").forEach(el => {
  el.addEventListener("click", e => {
    e.preventDefault();
    const name = el.dataset.tab;
    history.replaceState(null, "", "#" + name);
    // 네비게이션 바 안의 버튼은 이미 화면에 있으니 스크롤하지 않음
    showTab(name, !el.classList.contains("tab-btn"));
  });
});

// 주소 끝에 #jovian 처럼 붙어 있으면 그 종류로 시작
showTab(location.hash.slice(1), false);


// ===== 가운데 팝업 =====
// data-popup="팝업 id"를 가진 요소를 누르면 그 팝업이 열립니다.
let lastOpener = null;

function openPopup(id, opener) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  lastOpener = opener;

  // data-quiz="venus"처럼 문제 묶음이 지정돼 있으면 그 문제로 바꾸고 제목도 바꿈
  if (opener.dataset.quiz && typeof renderQuiz === "function") {
    const title = renderQuiz(opener.dataset.quiz);
    const titleEl = overlay.querySelector(".popup h2");
    if (titleEl) titleEl.textContent = title;
  }

  overlay.hidden = false;
  document.body.classList.add("popup-open");
  overlay.querySelector(".popup-close").focus();
}

function closePopup(overlay) {
  overlay.hidden = true;
  document.body.classList.remove("popup-open");
  if (lastOpener) lastOpener.focus();
}

document.querySelectorAll("[data-popup]").forEach(el => {
  el.addEventListener("click", () => openPopup(el.dataset.popup, el));
});

document.querySelectorAll(".popup-overlay").forEach(overlay => {
  // ✕ 버튼으로 닫기
  overlay.querySelector(".popup-close").addEventListener("click", () => closePopup(overlay));
  // 팝업 바깥(어두운 부분)을 눌러 닫기
  overlay.addEventListener("click", e => {
    if (e.target === overlay) closePopup(overlay);
  });
});

// Esc 키로 닫기
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  const open = document.querySelector(".popup-overlay:not([hidden])");
  if (open) closePopup(open);
});
