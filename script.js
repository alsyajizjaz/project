/**
 * Script kecil untuk halaman ulang tahun.
 * - Reveal animasi saat scroll
 * - Musik latar autoplay + loop (opsional tombol play/pause)
 * - Placeholder fungsi personalisasi
 */

// ===== Personalisasi cepat =====
// Ganti nilai-nilai ini biar cepat, atau edit langsung di index.html.
const CONFIG = {
  namaPacar: "Kesyafira Novarini", // dipanggil Key / Enca
  namaKamu: "Mochamad Alif Al Fajar", // dipanggil Alif / Kapoy
  tanggalUltah: "13 Desember 2026",
  // Tanggal lahir (untuk hitung umur) & tanggal ultah tahun ini (untuk hitung mundur)
  tanggalLahir: "2006-12-13",
  tanggalUltahTarget: "2026-12-13T00:00:00+07:00",
  // Taruh file musik (misal "musik.mp3") di folder yang sama,
  // lalu isi path di bawah ini. Kosongkan kalau belum ada.
  musikSrc: "musik.mp3",        // contoh: "musik.mp3"
  musikVolume: 0.55
};

function applyConfig() {
  const namaPacarEl = document.getElementById("namaPacar");
  const namaKamuEl = document.getElementById("namaKamu");
  const tanggalEl = document.getElementById("tanggalUltah");

  if (namaPacarEl && CONFIG.namaPacar) namaPacarEl.textContent = CONFIG.namaPacar;
  if (namaKamuEl && CONFIG.namaKamu) namaKamuEl.textContent = CONFIG.namaKamu;
  if (tanggalEl && CONFIG.tanggalUltah) {
    const tLahir = CONFIG.tanggalLahir ? new Date(CONFIG.tanggalLahir + "T00:00:00") : null;
    const tTarget = CONFIG.tanggalUltahTarget ? new Date(CONFIG.tanggalUltahTarget) : null;
    const umur = (tLahir && tTarget) ? (tTarget.getFullYear() - tLahir.getFullYear()) : null;
    tanggalEl.textContent = umur ? `${CONFIG.tanggalUltah} · Ulang tahun ke-${umur}` : CONFIG.tanggalUltah;
  }

  // Pasang sumber musik kalau ada.
  // Utamakan audio dari shell cover supaya musik sudah jalan sejak klik "Masuk".
  const audio = window.__bgMusic || document.getElementById("bgMusic");
  if (audio && CONFIG.musikSrc && !audio.src) {
    audio.src = CONFIG.musikSrc;
  }
}

// ===== Reveal on scroll =====
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    // fallback: tampilkan semua
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}

// ===== Musik =====
function initMusic() {
  const audio = window.__bgMusic || document.getElementById("bgMusic");
  if (!audio) return;

  const btn = document.getElementById("musicBtn");
  const icon = document.getElementById("musicIcon");
  const text = document.getElementById("musicText");

  audio.loop = true;
  audio.volume = CONFIG.musikVolume;

  function setPlaying(playing) {
    if (btn) {
      btn.classList.toggle("playing", playing);
      btn.setAttribute("aria-label", playing ? "Jeda musik" : "Putar musik");
    }
    if (icon) icon.textContent = playing ? "❚❚" : "♪";
    if (text) text.textContent = playing ? "Jeda musik" : "Putar musik";
  }

  function playMusic() {
    if (!audio.paused) return;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }

  // Coba autoplay setelah kode akses benar (masih dalam rangkaian klik user).
  playMusic();

  // Fallback: kalau browser masih blokir, musik mulai saat interaksi pertama.
  const unlockAudio = () => playMusic();
  document.addEventListener("pointerdown", unlockAudio);
  document.addEventListener("keydown", unlockAudio);

  if (btn) {
    btn.addEventListener("click", () => {
      if (audio.paused) playMusic();
      else {
        audio.pause();
        setPlaying(false);
      }
    });
  }

  // Jaga-jaga kalau atribut loop diabaikan browser.
  audio.addEventListener("ended", () => {
    audio.currentTime = 0;
    playMusic();
  });
}

// ===== Lightbox (zoom foto) =====
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const captionEl = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const photos = document.querySelectorAll(".zoomable");
  if (!lightbox || !lightboxImg) return;

  function openLightbox(img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    const fig = img.closest("figure");
    const cap = fig ? fig.querySelector("figcaption") : null;
    if (captionEl) captionEl.textContent = cap ? cap.textContent.trim() : "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    lightboxImg.src = "";
  }

  photos.forEach((img) => {
    img.addEventListener("click", () => openLightbox(img));
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });
}

// ===== Hitung mundur =====
function initCountdown() {
  const targetStr = CONFIG.tanggalUltahTarget;
  const note = document.getElementById("countdownNote");
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMins");
  const secsEl = document.getElementById("cdSecs");
  if (!targetStr || !daysEl) return;

  const target = new Date(targetStr);

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function tick() {
    const now = new Date();
    let diff = target - now;

    if (diff <= 0) {
      daysEl.textContent = "0";
      hoursEl.textContent = "00";
      minsEl.textContent = "00";
      secsEl.textContent = "00";
      if (note) note.textContent = "Hari ini hari spesialmu. Selamat ulang tahun, Key! 🎂";
      return true;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
    const umur = CONFIG.tanggalLahir ? (target.getFullYear() - new Date(CONFIG.tanggalLahir + "T00:00:00").getFullYear()) : null;
    if (note) note.textContent = umur ? `menuju ulang tahun ke-${umur}-mu, Key` : "menuju hari spesialmu, Key";
    return false;
  }

  const done = tick();
  if (!done) setInterval(tick, 1000);
}

// ===== Cover (layar pembuka) =====
// Catatan: proteksi utama sekarang pakai enkripsi di index.html (shell).
// Fungsi ini jadi fallback kalau page.html dibuka langsung.
function initCover() {
  const cover = document.getElementById("cover");
  const btn = document.getElementById("openBtn");
  const audio = document.getElementById("bgMusic");
  if (!cover) return;

  document.body.classList.add("cover-active");

  function openGift() {
    cover.classList.add("hide");
    document.body.classList.remove("cover-active");
    if (audio && audio.src && audio.src !== window.location.href && audio.paused) {
      audio.play().then(() => {
        const musicBtn = document.getElementById("musicBtn");
        const icon = document.getElementById("musicIcon");
        const text = document.getElementById("musicText");
        if (musicBtn) musicBtn.classList.add("playing");
        if (icon) icon.textContent = "❚❚";
        if (text) text.textContent = "Jeda musik";
      }).catch(() => {});
    }
  }

  if (btn) btn.addEventListener("click", openGift);
}

// ===== Confetti (sekali saat halaman dibuka) =====
function initConfetti() {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#f0a8bf", "#f7d6e2", "#f2c4d5", "#fbe3ec", "#f5d0dc", "#ecb8cc"];
  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * w,
    y: -20 - Math.random() * h * 0.6,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 10,
    color: colors[Math.floor(Math.random() * colors.length)],
    speed: 1.2 + Math.random() * 2.2,
    drift: (Math.random() - 0.5) * 1.2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.12,
    alpha: 0.85
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.y += p.speed;
      p.x += p.drift + Math.sin(frame * 0.01 + p.rot) * 0.4;
      p.rot += p.rotSpeed;
      p.speed *= 0.995;
      if (p.y > h - 40) p.alpha -= 0.02;
      if (p.y < h + 30 && p.alpha > 0) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }
    frame++;
    if (alive && frame < 420) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }
  tick();
}

// ===== Floating hearts background =====
function initHearts() {
  const canvas = document.getElementById("heartsCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let hearts = [];
  const colors = ["#f0b8ca", "#f5d0dc", "#ecc2d2", "#f9deea", "#f2c6d6"];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function makeHeart(randomY) {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 20,
      size: 6 + Math.random() * 10,
      speed: 0.25 + Math.random() * 0.55,
      drift: (Math.random() - 0.5) * 0.4,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      alpha: 0.25 + Math.random() * 0.35,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function drawHeart(x, y, size, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(size / 10, size / 10);
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.bezierCurveTo(-5, -8, -10, -2, 0, 6);
    ctx.bezierCurveTo(10, -2, 5, -8, 0, -3);
    ctx.closePath();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function init() {
    resize();
    const count = Math.min(28, Math.floor(w / 45));
    hearts = Array.from({ length: count }, () => makeHeart(true));
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < hearts.length; i++) {
      const p = hearts[i];
      p.y -= p.speed;
      p.x += p.drift + Math.sin(p.y * 0.01) * 0.15;
      p.rot += p.rotSpeed;
      if (p.y < -30) hearts[i] = makeHeart(false);
      if (p.x < -30) p.x = w + 20;
      if (p.x > w + 30) p.x = -20;
      drawHeart(p.x, p.y, p.size, p.rot, p.color, p.alpha);
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  init();
  tick();
}

// ===== Init =====
function init() {
  applyConfig();
  initReveal();
  initMusic();
  initLightbox();
  initCountdown();
  initCover();
  initHearts();
  // confetti saat halaman utama terbuka (halaman terdekripsi tidak punya cover)
  if (!document.getElementById("cover") || document.getElementById("heartsCanvas")) {
    setTimeout(initConfetti, 400);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
