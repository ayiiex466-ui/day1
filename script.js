/* ====== PENGATURAN: ganti sesukamu ====== */
const CONFIG = {
  words: ["3", "2", "1", "YOU", "ARE", "LOVE"], // urutan kata/angka sebelum hati
  finalText: "I LOVE YOU SAYANG ♥",             // teks di tengah hati
  credit: "by ayiik",                          // tulisan kecil pojok kanan bawah
  rainChars: "ILOVEYUSAYANG",                   // huruf yang jatuh (Matrix)
  rainColor: "rgba(255,255,255,",               // warna hujan huruf
  heartHue: [320, 345],                         // rentang warna hati (HSL hue)
  particles: 2200,                              // jumlah partikel
  song: "love-yu.mp3",                      // file lagu (taruh di folder assets)
  songStart: 0,                                 // mulai dari detik ke berapa
  volume: 0.8,                                  // 0 sampai 1
  formTime: 1500, holdTime: 1100, sweepTime: 750 // ms
};
/* ======================================== */

const rain = document.getElementById("rain"), rc = rain.getContext("2d");
const fx = document.getElementById("fx"), c = fx.getContext("2d");
let W, H, cols, drops, FS = 16;
const dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  W = innerWidth; H = innerHeight;
  [rain, fx].forEach(cv => { cv.width = W * dpr; cv.height = H * dpr; });
  rc.setTransform(dpr, 0, 0, dpr, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.floor(W / FS);
  drops = Array.from({ length: cols }, () => Math.random() * -50);
}
addEventListener("resize", () => { resize(); if (state !== "FINAL_HEART") setTargets(currentWord); else setHeart(); });

/* ---------- Hujan Matrix ---------- */
function drawMatrix() {
  rc.fillStyle = "rgba(0,0,0,0.08)"; rc.fillRect(0, 0, W, H);
  rc.font = FS - 2 + "px monospace"; rc.textAlign = "center";
  for (let i = 0; i < cols; i++) {
    const ch = CONFIG.rainChars[Math.floor(Math.random() * CONFIG.rainChars.length)];
    rc.fillStyle = CONFIG.rainColor + "0.55)";
    rc.fillText(ch, i * FS + FS / 2, drops[i] * FS);
    if (drops[i] * FS > H && Math.random() > 0.975) drops[i] = 0;
    drops[i] += 0.6;
  }
}

/* ---------- Partikel ---------- */
const P = [];
let state = "IDLE", currentWord = "", textOpacity = 0, ripples = [], frames = 0;

function makeParticles() {
  P.length = 0;
  for (let i = 0; i < CONFIG.particles; i++) {
    P.push({ x: Math.random() * W, y: Math.random() * H, tx: W / 2, ty: H / 2, vx: 0, vy: 0,
      s: 1 + Math.random() * 1.4, hue: 0, light: 100, mode: "form" });
  }
}

function textPoints(str) {
  const o = document.createElement("canvas"); o.width = W; o.height = H;
  const x = o.getContext("2d");
  const size = Math.min(H * 0.42, (W * 0.8) / Math.max(1, str.length * 0.62));
  x.font = `900 ${size}px Arial Black, Arial, sans-serif`;
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
  x.fillText(str, W / 2, H / 2);
  const d = x.getImageData(0, 0, W, H).data, pts = [], step = Math.max(4, Math.round(size / 40));
  for (let y = 0; y < H; y += step) for (let xx = 0; xx < W; xx += step)
    if (d[(y * W + xx) * 4 + 3] > 128) pts.push([xx, y]);
  return pts;
}

function setTargets(word) {
  const pts = textPoints(word);
  if (!pts.length) return;
  P.forEach((p, i) => {
    const t = pts[i % pts.length];
    p.tx = t[0] + (Math.random() - 0.5) * 2; p.ty = t[1] + (Math.random() - 0.5) * 2;
    p.hue = 0; p.light = 80 + Math.random() * 20; p.sat = 0; p.mode = "form";
  });
}

function setHeart() {
  const s = Math.min(W, H) / 38;
  P.forEach((p, i) => {
    const t = Math.random() * Math.PI * 2, k = 1 - Math.pow(Math.random(), 4) * 0.12;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    p.tx = W / 2 + hx * s * k + (Math.random() - 0.5) * 6;
    p.ty = H / 2 - hy * s * k - s * 1.2 + (Math.random() - 0.5) * 6;
    p.hue = CONFIG.heartHue[0] + Math.random() * (CONFIG.heartHue[1] - CONFIG.heartHue[0]);
    p.light = 70 + Math.random() * 25; p.sat = 80; p.mode = "form";
  });
}

function sweep() {
  state = "SWEEP";
  P.forEach(p => {
    const a = Math.atan2(p.y - H / 2, p.x - W / 2) + (Math.random() - 0.5) * 1.2, v = 2 + Math.random() * 10;
    p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.mode = "sweep";
  });
}

function heartRipple() {
  if (frames % 70 === 0) ripples.push({ r: 1, a: 0.6 });
  ripples.forEach(r => { r.r += 0.012; r.a -= 0.007; });
  ripples = ripples.filter(r => r.a > 0);
  const s = Math.min(W, H) / 38;
  ripples.forEach(r => {
    c.beginPath();
    for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.05) {
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const X = W / 2 + hx * s * r.r, Y = H / 2 - hy * s * r.r - s * 1.2;
      t === 0 ? c.moveTo(X, Y) : c.lineTo(X, Y);
    }
    c.strokeStyle = `hsla(335,90%,80%,${r.a})`; c.lineWidth = 1.2; c.stroke();
  });
}

function drawParticles() {
  for (const p of P) {
    if (p.mode === "form") {
      p.x += (p.tx - p.x) * 0.09; p.y += (p.ty - p.y) * 0.09;
      c.fillStyle = state === "FINAL_HEART"
        ? `hsl(${p.hue},${p.sat}%,${p.light}%)` : `rgba(255,255,255,${0.7 + Math.random() * 0.3})`;
      c.fillRect(p.x, p.y, p.s, p.s);
    } else {
      p.x += p.vx; p.y += p.vy; p.vx *= 1.02; p.vy *= 1.02;
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); c.stroke();
    }
  }
}

function drawFinalText() {
  if (state !== "FINAL_HEART") return;
  if (textOpacity < 1) textOpacity += 0.01;
  c.font = `bold ${Math.min(W / 24, 26)}px Arial`;
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = `rgba(255,255,255,${textOpacity})`;
  c.fillText(CONFIG.finalText, W / 2, H / 2);
}

function draw() {
  drawMatrix();
  c.clearRect(0, 0, W, H);
  if (state === "FINAL_HEART") heartRipple();
  drawParticles();
  drawFinalText();
  c.font = "12px Arial"; c.textAlign = "right"; c.textBaseline = "alphabetic";
  c.fillStyle = "rgba(255,255,255,0.3)"; c.fillText(CONFIG.credit, W - 20, H - 18);
  frames++;
  requestAnimationFrame(draw);
}

/* ---------- Alur animasi ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
let runId = 0;

async function play() {
  const id = ++runId;
  state = "IDLE"; textOpacity = 0; ripples = []; makeParticles();
  P.forEach(p => { p.x = W / 2; p.y = H / 2; });
  await sleep(1200);
  for (const w of CONFIG.words) {
    if (id !== runId) return;
    state = "WORD"; currentWord = w; setTargets(w);
    await sleep(CONFIG.formTime + CONFIG.holdTime);
    if (id !== runId) return;
    sweep(); await sleep(CONFIG.sweepTime);
    P.forEach(p => { p.x = W / 2 + (Math.random() - 0.5) * W; p.y = H / 2 + (Math.random() - 0.5) * H; });
  }
  if (id !== runId) return;
  state = "FINAL_HEART"; setHeart();
}

/* ---------- Musik ---------- */
const bgm = document.getElementById("bgm"), startEl = document.getElementById("start"), muteBtn = document.getElementById("mute");
bgm.src = CONFIG.song; bgm.volume = CONFIG.volume;
bgm.addEventListener("error", () => console.warn("Lagu tidak ditemukan: " + CONFIG.song));
bgm.addEventListener("loadedmetadata", () => { muteBtn.style.display = "block"; });
function playSong() { bgm.currentTime = CONFIG.songStart; bgm.play().catch(() => {}); }
muteBtn.addEventListener("click", e => {
  e.stopPropagation(); bgm.muted = !bgm.muted; muteBtn.textContent = bgm.muted ? "🔇" : "🔊";
});

resize(); makeParticles(); draw();
let started = false;
addEventListener("click", e => {
  if (e.target === muteBtn) return;
  if (!started) { started = true; startEl.classList.add("off"); }
  playSong(); play();
});
