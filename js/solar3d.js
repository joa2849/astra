// 태양계 3D — Three.js로 만든 우주 공간
//
// - 행성 표면 무늬는 사진 파일 없이 코드(노이즈)로 직접 그립니다.
// - Three.js는 인터넷(CDN)에서 불러옵니다. 주소는 solar3d.html의 importmap에 있어요.
// - 더블클릭으로 열어도 작동하도록 일반 스크립트에서 import()로 불러옵니다.

// ===== 행성 정보 =====
// radius: 화면 속 크기, distance: 화면 속 태양과의 거리 (실제 비율 아님)
// period: 공전 주기(일), rotHours: 자전 주기(시간, 음수 = 반대 방향), tilt: 자전축 기울기(도)
const PLANETS = [
  { key: "mercury", name: "수성", type: "지구형 행성", radius: 0.8, distance: 12, period: 88, rotHours: 1408, tilt: 0.03,
    desc: "태양과 가장 가깝고, 태양계에서 가장 작은 행성이에요.",
    facts: [["태양과 거리", "약 0.39 AU"], ["공전 주기", "약 88일"], ["자전 주기", "약 59일"], ["위성", "없음"]] },
  { key: "venus", name: "금성", type: "지구형 행성", radius: 1.4, distance: 17, period: 224.7, rotHours: -5832, tilt: 177.4,
    desc: "두꺼운 이산화탄소 대기 때문에 가장 뜨거운 행성이에요. 다른 행성과 반대 방향으로 자전해요.",
    facts: [["태양과 거리", "약 0.72 AU"], ["공전 주기", "약 225일"], ["자전 주기", "약 243일 (반대 방향)"], ["위성", "없음"]] },
  { key: "earth", name: "지구", type: "지구형 행성", radius: 1.5, distance: 23, period: 365.25, rotHours: 23.93, tilt: 23.4,
    desc: "액체 상태의 물이 있고, 생명체가 사는 것으로 알려진 유일한 행성이에요.",
    facts: [["태양과 거리", "1 AU (약 1억 5천만 km)"], ["공전 주기", "약 365일"], ["자전 주기", "약 24시간"], ["위성", "1개 (달)"]] },
  { key: "mars", name: "화성", type: "지구형 행성", radius: 1.0, distance: 30, period: 687, rotHours: 24.6, tilt: 25.2,
    desc: "표면의 산화철 때문에 붉게 보여요. 태양계에서 가장 높은 화산인 올림푸스 산이 있어요.",
    facts: [["태양과 거리", "약 1.52 AU"], ["공전 주기", "약 687일"], ["자전 주기", "약 24시간 37분"], ["위성", "2개 (포보스, 데이모스)"]] },
  { key: "jupiter", name: "목성", type: "목성형 행성", radius: 4.0, distance: 50, period: 4333, rotHours: 9.9, tilt: 3.1,
    desc: "태양계에서 가장 큰 행성이에요. 거대한 폭풍인 '대적점'이 있어요.",
    facts: [["태양과 거리", "약 5.2 AU"], ["공전 주기", "약 12년"], ["자전 주기", "약 10시간"], ["지름", "지구의 약 11배"]] },
  { key: "saturn", name: "토성", type: "목성형 행성", radius: 3.4, distance: 68, period: 10759, rotHours: 10.7, tilt: 26.7,
    desc: "얼음과 암석 조각으로 된 아름다운 고리가 있어요. 밀도가 물보다 낮아요.",
    facts: [["태양과 거리", "약 9.5 AU"], ["공전 주기", "약 29년"], ["자전 주기", "약 10.7시간"], ["지름", "지구의 약 9.4배"]] },
  { key: "uranus", name: "천왕성", type: "목성형 행성", radius: 2.2, distance: 84, period: 30687, rotHours: -17.2, tilt: 97.8,
    desc: "자전축이 약 98° 기울어져 있어서 옆으로 누운 채 돌아요.",
    facts: [["태양과 거리", "약 19.2 AU"], ["공전 주기", "약 84년"], ["자전축 기울기", "약 98°"], ["지름", "지구의 약 4배"]] },
  { key: "neptune", name: "해왕성", type: "목성형 행성", radius: 2.1, distance: 98, period: 60190, rotHours: 16.1, tilt: 28.3,
    desc: "태양에서 가장 먼 행성이에요. 태양계에서 가장 센 바람이 불어요.",
    facts: [["태양과 거리", "약 30 AU"], ["공전 주기", "약 165년"], ["자전 주기", "약 16시간"], ["지름", "지구의 약 3.9배"]] }
];

const SUN_INFO = {
  key: "sun", name: "태양", type: "별 (항성)", radius: 6,
  desc: "스스로 빛과 열을 내는 별이에요. 태양계 전체 질량의 약 99.8%를 차지해요.",
  facts: [["지름", "지구의 약 109배"], ["표면 온도", "약 5,500°C"], ["나이", "약 46억 살"]]
};

const DEFAULT_CAM = [0, 75, 150];
const INTRO_CAM = [0, 420, 640];

const stage = document.getElementById("space-stage");
const loadingEl = document.getElementById("space-loading");
const loadingText = document.getElementById("space-loading-text");

function nextFrame() {
  return new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
}

function showError() {
  loadingText.textContent = "3D 엔진(Three.js)을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 새로고침(F5) 해 주세요.";
  loadingEl.classList.add("error");
}

// ===== 노이즈 (행성 무늬를 그리는 재료) =====
function makeNoise(seed) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const val = new Float32Array(256);
  for (let i = 0; i < 256; i++) val[i] = rand();

  const fade = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const h = (x, y, z) => val[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];

  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = fade(xf), v = fade(yf), w = fade(zf);
    return lerp(
      lerp(lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
      lerp(lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v),
      w
    );
  }
  function fbm(x, y, z, octaves = 5) {
    let sum = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * noise(x * freq + 31.7 * i, y * freq, z * freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  }
  return { noise, fbm, rand };
}

// ===== 색 도우미 =====
const clamp01 = t => Math.min(1, Math.max(0, t));
const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (c1, c2, t) => [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
function palette(cols, t) {
  t = ((t % 1) + 1) % 1;
  const f = t * cols.length;
  const i = Math.floor(f);
  return mix(cols[i % cols.length], cols[(i + 1) % cols.length], smooth(0, 1, f - i));
}

// ===== 메인 =====
(async function main() {
  let THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass;
  try {
    THREE = await import("three");
    ({ OrbitControls } = await import("three/addons/controls/OrbitControls.js"));
    ({ EffectComposer } = await import("three/addons/postprocessing/EffectComposer.js"));
    ({ RenderPass } = await import("three/addons/postprocessing/RenderPass.js"));
    ({ UnrealBloomPass } = await import("three/addons/postprocessing/UnrealBloomPass.js"));
    ({ OutputPass } = await import("three/addons/postprocessing/OutputPass.js"));
  } catch (e) {
    console.error(e);
    showError();
    return;
  }

  loadingText.textContent = "행성 표면을 그리는 중이에요…";
  await nextFrame();

  // ----- 구 표면 무늬를 캔버스에 그려 텍스처로 -----
  // fn(x, y, z, lat) → [r, g, b] 또는 [r, g, b, a] (0~255)
  function paintSphere(w, h, fn) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    const img = g.createImageData(w, h);
    const d = img.data;
    for (let j = 0; j < h; j++) {
      const lat = (0.5 - (j + 0.5) / h) * Math.PI;
      const cl = Math.cos(lat), y = Math.sin(lat);
      for (let i = 0; i < w; i++) {
        const lon = ((i + 0.5) / w) * Math.PI * 2;
        const c = fn(cl * Math.cos(lon), y, cl * Math.sin(lon), lat, lon);
        const k = (j * w + i) * 4;
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = c.length > 3 ? c[3] : 255;
      }
    }
    g.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  const N = makeNoise(20261203);
  const W = 512, H = 256;

  const painters = {
    sun: () => paintSphere(W, H, (x, y, z) => {
      const n = N.fbm(x * 6, y * 6, z * 6, 5);
      const n2 = N.fbm(x * 18 + 5, y * 18, z * 18, 3);
      return mix([255, 120, 20], [255, 225, 140], smooth(0.3, 0.75, n * 0.7 + n2 * 0.3));
    }),
    mercury: () => paintSphere(W, H, (x, y, z) => {
      const n = N.fbm(x * 4, y * 4, z * 4);
      const crater = N.fbm(x * 14 + 9, y * 14, z * 14, 3);
      let c = mix([95, 90, 86], [175, 168, 160], n);
      if (crater > 0.6) c = mix(c, [60, 57, 55], smooth(0.6, 0.72, crater));
      return c;
    }),
    venus: () => paintSphere(W, H, (x, y, z) => {
      const warp = N.fbm(x * 3, y * 3, z * 3);
      const n = N.fbm(x * 2 + warp * 2, y * 6 + warp, z * 2, 5);
      return mix([205, 150, 80], [245, 220, 165], n);
    }),
    earth: () => paintSphere(W, H, (x, y, z) => {
      const n = N.fbm(x * 2.2 + 11, y * 2.2, z * 2.2, 6);
      let c;
      if (n > 0.53) {
        const t = smooth(0.53, 0.7, n);
        const dry = N.fbm(x * 5, y * 5, z * 5);
        c = mix(mix([55, 115, 45], [135, 120, 70], dry), [110, 95, 70], t * 0.6);
      } else {
        c = mix([12, 40, 110], [30, 95, 170], smooth(0.35, 0.53, n));
      }
      if (Math.abs(y) > 0.88) c = mix(c, [240, 245, 250], smooth(0.88, 0.93, Math.abs(y)));
      return c;
    }),
    earthClouds: () => paintSphere(W, H, (x, y, z) => {
      const n = N.fbm(x * 3 + 40, y * 5, z * 3, 5);
      return [255, 255, 255, Math.round(smooth(0.5, 0.72, n) * 230)];
    }),
    moon: () => paintSphere(256, 128, (x, y, z) => {
      const n = N.fbm(x * 3 + 70, y * 3, z * 3);
      const mare = N.fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 3);
      let c = mix([120, 118, 115], [200, 198, 192], n);
      if (mare > 0.55) c = mix(c, [80, 80, 82], smooth(0.55, 0.65, mare));
      return c;
    }),
    mars: () => paintSphere(W, H, (x, y, z) => {
      const n = N.fbm(x * 3 + 20, y * 3, z * 3, 6);
      let c = mix([110, 45, 25], [205, 110, 60], n);
      if (Math.abs(y) > 0.92) c = mix(c, [240, 235, 230], smooth(0.92, 0.96, Math.abs(y)));
      return c;
    }),
    jupiter: () => paintSphere(W, H, (x, y, z, lat, lon) => {
      const turb = N.fbm(x * 3, y * 3, z * 3);
      let c = palette([[225, 200, 165], [175, 120, 80], [240, 228, 205], [150, 95, 65], [210, 175, 135]], y * 4.5 + turb * 0.35);
      // 대적점
      const dLat = (lat + 0.38) / 0.09, dLon = (Math.atan2(Math.sin(lon - 1.2), Math.cos(lon - 1.2))) / 0.2;
      const spot = dLat * dLat + dLon * dLon;
      if (spot < 1) c = mix(c, [190, 75, 45], smooth(1, 0.2, spot));
      return c;
    }),
    saturn: () => paintSphere(W, H, (x, y, z) => {
      const turb = N.fbm(x * 2 + 50, y * 2, z * 2);
      return palette([[230, 210, 160], [205, 175, 115], [240, 225, 185], [195, 160, 105]], y * 5 + turb * 0.2);
    }),
    uranus: () => paintSphere(W, H, (x, y, z) => {
      const turb = N.fbm(x * 2 + 80, y * 2, z * 2);
      return mix([140, 205, 215], [185, 235, 240], smooth(0.2, 0.8, 0.5 + Math.sin(y * 8 + turb) * 0.15 + turb * 0.3));
    }),
    neptune: () => paintSphere(W, H, (x, y, z, lat, lon) => {
      const turb = N.fbm(x * 3 + 90, y * 3, z * 3);
      let c = mix([35, 65, 180], [85, 130, 230], smooth(0.2, 0.8, 0.5 + Math.sin(y * 10 + turb * 2) * 0.2));
      const dLat = (lat + 0.35) / 0.08, dLon = Math.atan2(Math.sin(lon - 4), Math.cos(lon - 4)) / 0.16;
      if (dLat * dLat + dLon * dLon < 1) c = mix(c, [20, 30, 90], 0.7);
      return c;
    })
  };

  // ----- 렌더러, 장면, 카메라 -----
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 6000);
  camera.position.set(...INTRO_CAM);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3;
  controls.maxDistance = 900;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.9;

  // ----- 빛 -----
  scene.add(new THREE.AmbientLight(0x334466, 0.35));
  const sunLight = new THREE.PointLight(0xfff1dd, 3.2, 0, 0);
  scene.add(sunLight);

  // ----- 배경: 성운 -----
  loadingText.textContent = "성운을 그리는 중이에요…";
  await nextFrame();
  const NB = makeNoise(777);
  const nebulaTex = paintSphere(1024, 512, (x, y, z) => {
    const warp = NB.fbm(x * 1.5, y * 1.5, z * 1.5, 4);
    const n = NB.fbm(x * 2 + warp * 1.8, y * 2 + warp, z * 2, 5);
    const band = Math.exp(-Math.pow((y * 0.9 + x * 0.45) / 0.28, 2)); // 은하수 띠
    let c = [2, 3, 10];
    c = mix(c, [70, 25, 95], smooth(0.45, 0.8, n) * 0.55);            // 보라 성운
    c = mix(c, [200, 85, 20], smooth(0.58, 0.85, n * 0.6 + warp * 0.5) * 0.45); // 주황 성운
    c = mix(c, [25, 45, 110], smooth(0.3, 0.6, warp) * 0.35);          // 푸른 성운
    c = mix(c, [150, 130, 120], band * smooth(0.35, 0.75, n) * 0.35); // 은하수
    return c;
  });
  const nebula = new THREE.Mesh(
    new THREE.SphereGeometry(2500, 64, 32),
    new THREE.MeshBasicMaterial({ map: nebulaTex, side: THREE.BackSide, depthWrite: false })
  );
  scene.add(nebula);

  // ----- 배경: 반짝이는 별 -----
  const starMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = aColor;
        vTwinkle = 0.6 + 0.4 * sin(uTime * (0.8 + fract(aPhase) * 2.0) + aPhase * 6.2831);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vColor * vTwinkle * 1.4, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  function makeStars(count, bandStars) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const tints = [[0.7, 0.8, 1.0], [1.0, 1.0, 1.0], [1.0, 0.92, 0.8], [1.0, 0.75, 0.5], [0.85, 0.85, 1.0]];
    const v = new THREE.Vector3();
    const bandAxis = new THREE.Vector3(0.45, 0.9, 0).normalize();
    for (let i = 0; i < count; i++) {
      if (bandStars) {
        // 은하수 띠 근처에 몰리도록
        const a = N.rand() * Math.PI * 2;
        const spread = (N.rand() + N.rand() + N.rand() - 1.5) * 0.18;
        const tmp = new THREE.Vector3(Math.cos(a), spread, Math.sin(a)).normalize();
        tmp.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bandAxis));
        v.copy(tmp);
      } else {
        const u = N.rand() * 2 - 1, t = N.rand() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        v.set(r * Math.cos(t), u, r * Math.sin(t));
      }
      const R = 1200 + N.rand() * 900;
      pos.set([v.x * R, v.y * R, v.z * R], i * 3);
      const tint = tints[Math.floor(N.rand() * tints.length)];
      const b = 0.5 + N.rand() * 0.5;
      col.set([tint[0] * b, tint[1] * b, tint[2] * b], i * 3);
      size[i] = bandStars ? 1 + N.rand() * 1.6 : 1.2 + Math.pow(N.rand(), 4) * 4.5;
      phase[i] = N.rand() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return new THREE.Points(geo, starMaterial);
  }
  scene.add(makeStars(6000, false));
  scene.add(makeStars(7000, true));

  // ----- 빛나는 둥근 그림 (태양 빛무리용) -----
  function glowTexture(stops) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => grd.addColorStop(o, col));
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // ----- 대기 빛 (가장자리가 빛나는 효과) -----
  function atmosphere(radius, color, intensity = 1, power = 3) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(radius, 48, 24),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity }, uPower: { value: power } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          uniform float uPower;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float f = pow(1.0 - max(dot(vNormal, vView), 0.0), uPower);
            gl_FragColor = vec4(uColor, f * uIntensity);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
  }

  // ----- 태양 -----
  loadingText.textContent = "태양을 밝히는 중이에요…";
  await nextFrame();
  const bodies = [];      // 클릭할 수 있는 천체들
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SUN_INFO.radius, 64, 32),
    new THREE.MeshBasicMaterial({ map: painters.sun(), color: new THREE.Color(2.4, 1.7, 1.1) })
  );
  scene.add(sunMesh);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture([[0, "rgba(255,220,150,1)"], [0.2, "rgba(255,160,60,0.55)"], [0.5, "rgba(255,110,20,0.12)"], [1, "rgba(255,90,0,0)"]]),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
  }));
  sunGlow.scale.set(42, 42, 1);
  scene.add(sunGlow);
  const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture([[0, "rgba(255,150,60,0.35)"], [0.4, "rgba(255,110,30,0.08)"], [1, "rgba(255,90,0,0)"]]),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
  }));
  sunHalo.scale.set(120, 120, 1);
  scene.add(sunHalo);
  bodies.push({ ...SUN_INFO, mesh: sunMesh, group: sunMesh });

  // ----- 행성 -----
  loadingText.textContent = "행성을 궤도에 올리는 중이에요…";
  await nextFrame();
  const orbitLines = [];
  const orbitMaterial = new THREE.LineBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.22 });
  const DEG = Math.PI / 180;

  function makeOrbit(radius) {
    const pts = [];
    for (let i = 0; i <= 256; i++) {
      const a = (i / 256) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMaterial.clone());
    scene.add(line);
    return line;
  }

  function makeRing(inner, outer, painter) {
    const geo = new THREE.RingGeometry(inner, outer, 160, 1);
    // 고리 무늬가 바깥쪽으로 퍼지도록 UV를 반지름 방향으로
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 4;
    const g = c.getContext("2d");
    for (let x = 0; x < 1024; x++) {
      const [r, gg, b, a] = painter(x / 1023);
      g.fillStyle = `rgba(${r},${gg},${b},${a})`;
      g.fillRect(x, 0, 1, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1, metalness: 0
    }));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  let earthClouds = null, moonPivot = null;

  PLANETS.forEach((p, i) => {
    const group = new THREE.Group();          // 공전 위치
    const tiltGroup = new THREE.Group();      // 자전축 기울기
    tiltGroup.rotation.z = p.tilt * DEG;
    group.add(tiltGroup);
    scene.add(group);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(p.radius, 64, 32),
      new THREE.MeshStandardMaterial({ map: painters[p.key](), roughness: 0.9, metalness: 0 })
    );
    tiltGroup.add(mesh);

    if (p.key === "earth") {
      earthClouds = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius * 1.015, 64, 32),
        new THREE.MeshStandardMaterial({ map: painters.earthClouds(), transparent: true, depthWrite: false, roughness: 1 })
      );
      tiltGroup.add(earthClouds);
      tiltGroup.add(atmosphere(p.radius * 1.06, 0x4da6ff, 1.2, 2.5));
      // 달
      moonPivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 32, 16),
        new THREE.MeshStandardMaterial({ map: painters.moon(), roughness: 1 })
      );
      moon.position.x = 3;
      moonPivot.add(moon);
      group.add(moonPivot);
    }
    if (p.key === "venus") tiltGroup.add(atmosphere(p.radius * 1.06, 0xffd27a, 0.9, 2.5));
    if (p.key === "uranus") tiltGroup.add(atmosphere(p.radius * 1.05, 0x9ff3ff, 0.6, 3));
    if (p.key === "neptune") tiltGroup.add(atmosphere(p.radius * 1.05, 0x6f9bff, 0.7, 3));

    if (p.key === "saturn") {
      tiltGroup.add(makeRing(p.radius * 1.25, p.radius * 2.35, t => {
        const n = N.fbm(t * 40, 1.3, 2.7, 3);
        let a = 0.35 + 0.55 * n;
        if (t > 0.58 && t < 0.64) a *= 0.08;          // 카시니 간극
        if (t < 0.08) a *= t / 0.08;
        if (t > 0.95) a *= (1 - t) / 0.05;
        const c = mix([170, 150, 115], [235, 220, 185], n);
        return [Math.round(c[0]), Math.round(c[1]), Math.round(c[2]), a.toFixed(3)];
      }));
    }
    if (p.key === "uranus") {
      tiltGroup.add(makeRing(p.radius * 1.6, p.radius * 1.9, t => {
        const a = (Math.sin(t * 30) > 0.6 ? 0.35 : 0.05);
        return [180, 210, 220, a];
      }));
    }

    const orbit = makeOrbit(p.distance);
    orbitLines.push(orbit);

    bodies.push({
      ...p, mesh, group, orbit,
      angle: i * 0.95 + 0.4,
      spin: Math.sign(p.rotHours) * 0.6 * Math.sqrt(24 / Math.abs(p.rotHours))
    });
  });

  // ----- 소행성대 (화성과 목성 사이) -----
  const ROCKS = 2200;
  const belt = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0x8a7f74, roughness: 1, flatShading: true }),
    ROCKS
  );
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3(), e = new THREE.Euler();
    for (let i = 0; i < ROCKS; i++) {
      const r = 36 + N.rand() * 7 + (N.rand() - 0.5) * 1.5;
      const a = N.rand() * Math.PI * 2;
      pos.set(Math.cos(a) * r, (N.rand() - 0.5) * 1.6, Math.sin(a) * r);
      e.set(N.rand() * 6.28, N.rand() * 6.28, N.rand() * 6.28);
      q.setFromEuler(e);
      const k = 0.05 + Math.pow(N.rand(), 3) * 0.28;
      s.set(k * (0.7 + N.rand() * 0.6), k * (0.7 + N.rand() * 0.6), k);
      m.compose(pos, q, s);
      belt.setMatrixAt(i, m);
    }
  }
  scene.add(belt);

  // ----- 별똥별 -----
  const shooting = [];
  const streakTex = (() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 8;
    const g = c.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, "rgba(255,170,90,0)");
    grd.addColorStop(1, "rgba(255,240,220,1)");
    g.fillStyle = grd;
    g.fillRect(0, 2, 256, 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  function spawnShootingStar() {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 1.2),
      new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    const dir = new THREE.Vector3(N.rand() - 0.5, N.rand() - 0.5, N.rand() - 0.5).normalize();
    const start = new THREE.Vector3(N.rand() - 0.5, N.rand() * 0.6 + 0.1, N.rand() - 0.5).normalize().multiplyScalar(700);
    m.position.copy(start);
    m.lookAt(start.clone().add(dir));
    m.rotateY(Math.PI / 2);
    scene.add(m);
    shooting.push({ mesh: m, dir, life: 0 });
  }

  // ----- 후처리: 빛 번짐(블룸) -----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.55, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloom.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // ===== 화면 위 UI =====
  const labelsEl = document.getElementById("space-labels");
  const barEl = document.getElementById("space-bar");
  const infoEl = document.getElementById("space-info");

  bodies.forEach(b => {
    const label = document.createElement("button");
    label.type = "button";
    label.className = "planet-label";
    label.textContent = b.name;
    label.addEventListener("click", () => focusOn(b));
    labelsEl.appendChild(label);
    b.label = label;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "space-bar-btn";
    btn.textContent = b.name;
    btn.addEventListener("click", () => focusOn(b));
    barEl.appendChild(btn);
    b.barBtn = btn;
  });

  function showInfo(b) {
    document.getElementById("space-info-type").textContent = b.type;
    document.getElementById("space-info-name").textContent = b.name;
    document.getElementById("space-info-desc").textContent = b.desc;
    const ul = document.getElementById("space-info-facts");
    ul.innerHTML = "";
    b.facts.forEach(([k, v]) => {
      const li = document.createElement("li");
      const bold = document.createElement("b");
      bold.textContent = k;
      li.append(bold, " " + v);
      ul.appendChild(li);
    });
    infoEl.hidden = false;
  }

  // ===== 카메라 이동 (행성 따라가기) =====
  let follow = null;
  let fly = null;
  const lastFollowPos = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function worldPos(b, out = new THREE.Vector3()) {
    return b.mesh.getWorldPosition(out);
  }

  function setSelected(b) {
    bodies.forEach(x => {
      const on = x === b;
      x.label.classList.toggle("active", on);
      x.barBtn.classList.toggle("active", on);
      if (x.orbit) x.orbit.material.opacity = on ? 0.75 : 0.22;
    });
  }

  function focusOn(b) {
    follow = b;
    const dist = b.radius * (b.key === "sun" ? 6 : 5.5) + 3;
    let dir;
    if (b.key === "sun") {
      dir = camera.position.clone().sub(controls.target).normalize();
      if (dir.lengthSq() < 0.5) dir.set(0, 0.4, 1).normalize();
    } else {
      // 햇빛을 받는 낮 쪽에서 비스듬히 바라보도록
      dir = worldPos(b).negate().normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.75);
    }
    fly = {
      t: 0, dur: 1.6,
      fromCam: camera.position.clone(),
      fromTarget: controls.target.clone(),
      end: () => {
        const target = worldPos(b);
        return { cam: target.clone().add(dir.clone().multiplyScalar(dist)).add(new THREE.Vector3(0, dist * 0.3, 0)), target };
      }
    };
    setSelected(b);
    showInfo(b);
  }

  function flyHome(dur = 1.8) {
    follow = null;
    fly = {
      t: 0, dur,
      fromCam: camera.position.clone(),
      fromTarget: controls.target.clone(),
      end: () => ({ cam: new THREE.Vector3(...DEFAULT_CAM), target: new THREE.Vector3(0, 0, 0) })
    };
    setSelected(null);
    infoEl.hidden = true;
  }

  document.getElementById("space-info-close").addEventListener("click", () => {
    follow = null;
    setSelected(null);
    infoEl.hidden = true;
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !infoEl.hidden) document.getElementById("space-info-close").click();
  });

  // ----- 클릭으로 행성 고르기 -----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickables = bodies.map(b => b.mesh);
  let downAt = null;

  function pick(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? bodies.find(b => b.mesh === hit.object) : null;
  }
  renderer.domElement.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return;
    const b = pick(e);
    if (b) focusOn(b);
  });
  let hoverTick = 0;
  renderer.domElement.addEventListener("pointermove", e => {
    if (++hoverTick % 3) return;
    renderer.domElement.style.cursor = pick(e) ? "pointer" : "grab";
  });

  // ----- 조작 패널 -----
  let paused = false;
  let speed = 20;   // 하루 = 1초에 몇 일
  const pauseBtn = document.getElementById("btn-pause");
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "▶" : "⏸";
    pauseBtn.setAttribute("aria-label", paused ? "재생" : "일시정지");
  });
  const speedInput = document.getElementById("speed");
  const speedOut = document.getElementById("speed-value");
  speedInput.addEventListener("input", () => {
    speed = Number(speedInput.value);
    speedOut.textContent = `${speed}일/초`;
  });
  document.getElementById("toggle-orbits").addEventListener("change", e => {
    orbitLines.forEach(l => (l.visible = e.target.checked));
  });
  let showLabels = true;
  document.getElementById("toggle-labels").addEventListener("change", e => {
    showLabels = e.target.checked;
    labelsEl.hidden = !showLabels;
  });
  document.getElementById("btn-reset").addEventListener("click", () => flyHome());

  // ===== 움직이기 =====
  const clock = new THREE.Clock();
  let simDays = 0;
  let nextShoot = 4;

  function updateLabels() {
    if (!showLabels) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    bodies.forEach(b => {
      worldPos(b, tmpV);
      const dist = camera.position.distanceTo(tmpV);
      tmpV.y += b.radius * 1.25;
      tmpV.project(camera);
      const visible = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1;
      b.label.style.display = visible ? "" : "none";
      if (visible) {
        b.label.style.transform = `translate(${((tmpV.x + 1) / 2) * w}px, ${((1 - tmpV.y) / 2) * h}px) translate(-50%, -100%)`;
        b.label.style.opacity = dist > 600 ? 0.5 : 1;
      }
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.05);          // 움직임용 (멈췄다 돌아와도 튀지 않게)
    const camDt = Math.min(rawDt, 0.25);       // 카메라 이동용 (느린 컴퓨터에서도 제시간에 도착)
    const t = clock.elapsedTime;
    const rate = paused ? 0 : speed;
    simDays += dt * rate;
    const spinScale = paused ? 0 : Math.min(3, Math.max(0.25, speed / 20));

    // 공전 + 자전
    bodies.forEach(b => {
      if (b.key === "sun") return;
      const a = b.angle + (simDays / b.period) * Math.PI * 2;
      b.group.position.set(Math.cos(a) * b.distance, 0, -Math.sin(a) * b.distance);
      b.mesh.rotation.y += b.spin * dt * spinScale;
    });
    sunMesh.rotation.y += 0.03 * dt * spinScale;
    if (earthClouds) earthClouds.rotation.y += 0.05 * dt * spinScale;
    if (moonPivot) moonPivot.rotation.y = (simDays / 27.3) * Math.PI * 2;
    belt.rotation.y = (simDays / 1680) * Math.PI * 2;
    nebula.rotation.y = t * 0.002;
    starMaterial.uniforms.uTime.value = t;

    // 태양 빛무리가 숨 쉬듯
    const pulse = 1 + Math.sin(t * 1.3) * 0.03;
    sunGlow.scale.set(42 * pulse, 42 * pulse, 1);

    // 별똥별
    nextShoot -= dt;
    if (nextShoot < 0) {
      spawnShootingStar();
      nextShoot = 5 + N.rand() * 8;
    }
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.life += dt;
      s.mesh.position.addScaledVector(s.dir, dt * 420);
      s.mesh.material.opacity = Math.sin(Math.min(s.life / 1.2, 1) * Math.PI);
      if (s.life > 1.2) {
        scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        shooting.splice(i, 1);
      }
    }

    // 카메라
    if (fly) {
      fly.t += camDt / fly.dur;
      const k = ease(Math.min(fly.t, 1));
      const end = fly.end();
      camera.position.lerpVectors(fly.fromCam, end.cam, k);
      controls.target.lerpVectors(fly.fromTarget, end.target, k);
      controls.enabled = false;
      if (fly.t >= 1) {
        fly = null;
        controls.enabled = true;
        if (follow) worldPos(follow, lastFollowPos);
      }
    } else if (follow) {
      worldPos(follow, tmpV);
      const d = tmpV.clone().sub(lastFollowPos);
      camera.position.add(d);
      controls.target.add(d);
      lastFollowPos.copy(tmpV);
    }

    controls.update();
    updateLabels();
    composer.render();
  }

  // 시작: 멀리서 날아 들어오는 연출
  animate();
  flyHome(3.2);
  loadingEl.classList.add("done");
  setTimeout(() => (loadingEl.hidden = true), 800);
  document.body.dataset.space3d = "ready";
})();
