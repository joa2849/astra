// 효과음(SFX) — 소리 파일 없이 브라우저에서 바로 만들어 냅니다. (Web Audio API)
// data-sfx="효과음 이름"을 가진 요소를 누르면 그 효과음이 납니다.
//   예: <button data-sfx="mercury">  → 수성 효과음

let audioCtx = null;
function ctx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

// 전체 음량 (0 ~ 1)
const SFX_VOLUME = 0.35;

const sfx = {
  // 🪐 수성: 빠르게 날아오는 '슈웅' + 반짝이는 별 소리
  mercury() {
    const ac = ctx();
    const t = ac.currentTime;
    const master = ac.createGain();
    master.gain.value = SFX_VOLUME;
    master.connect(ac.destination);

    // 1) 슈웅 — 위로 올라가는 소리 (수성은 가장 빠른 행성!)
    const sweep = ac.createOscillator();
    const sweepGain = ac.createGain();
    sweep.type = "sine";
    sweep.frequency.setValueAtTime(180, t);
    sweep.frequency.exponentialRampToValueAtTime(1400, t + 0.45);
    sweepGain.gain.setValueAtTime(0.0001, t);
    sweepGain.gain.exponentialRampToValueAtTime(0.5, t + 0.08);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    sweep.connect(sweepGain).connect(master);
    sweep.start(t);
    sweep.stop(t + 0.6);

    // 2) 바람 소리 — 잡음을 걸러서 '휙' 지나가는 느낌
    const len = Math.floor(ac.sampleRate * 0.6);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    const band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 1.2;
    band.frequency.setValueAtTime(400, t);
    band.frequency.exponentialRampToValueAtTime(4000, t + 0.5);
    const noiseGain = ac.createGain();
    noiseGain.gain.setValueAtTime(0.0001, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.35, t + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    noise.connect(band).connect(noiseGain).connect(master);
    noise.start(t);

    // 3) 반짝 — 별이 빛나는 높은 음 4개 (도-미-솔-도)
    [1046.5, 1318.5, 1568, 2093].forEach((freq, i) => {
      const start = t + 0.4 + i * 0.07;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.25, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      o.connect(g).connect(master);
      o.start(start);
      o.stop(start + 0.55);
    });
  }
};

function playSfx(name) {
  try {
    if (sfx[name]) sfx[name]();
  } catch (e) {
    // 소리를 못 내는 환경이어도 페이지는 그대로 작동
  }
}

document.querySelectorAll("[data-sfx]").forEach(el => {
  el.addEventListener("click", () => {
    playSfx(el.dataset.sfx);
    // 눈으로도 보이게: 카드가 잠깐 반짝
    el.classList.remove("sfx-flash");
    void el.offsetWidth;
    el.classList.add("sfx-flash");
  });
});
