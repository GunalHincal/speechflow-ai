// ===== Çeviriler =====
const TRANSLATIONS = {
  tr: {
    appTitle:        "🎧 TranscribeAI",
    appSubtitle:     "Ses ve video dosyalarını yapay zeka ile metne dönüştür",
    uploadPlaceholder: "Dosya seçin veya sürükleyin",
    uploadHint:      "MP3, WAV, MP4, M4A, OGG, AAC, FLAC — Maks 500 MB",
    startBtn:        "Transkripsiyona Başla",
    gamesTitle:      "🎮 Beklerken Eğlen",
    gamesSubtitle:   "Transkripsiyon tamamlanırken vakit geçir — oyun oyna!",
    tabXox:          "⭕ XOX",
    tabSnake:        "🐍 Snake",
    tabBattlestar:   "🚀 BattleStar",
    tabTrex:         "🦕 T-Rex",
    scoreLabel:      "Skor:",
    highLabel:       "Rekor:",
    startGame:       "▶ Başla",
    restartGame:     "↺ Yeniden",
    snakeHint:       "← → ↑ ↓ tuşlarıyla yönet",
    battlestarHint:  "← → hareket \u00a0|\u00a0 SPACE ateş et",
    trexStartHint:   "SPACE veya ↑ — başlamak için \u00a0|\u00a0 Mobil: ekrana dokun",
    trexRunHint:     "SPACE veya ↑ zıpla \u00a0|\u00a0 Mobil: dokun",
    trexRestartHint: "SPACE veya ekrana dokun — yeniden başla",
    easy:   "Kolay",
    medium: "Orta",
    hard:   "Zor",
    uploading:   "⏳ Yükleniyor...",
    processing:  (s) => `⏳ Transkripsiyon sürüyor — ${s} saniye`,
    done:        (s) => `✅ Transkripsiyon tamamlandı — ${s} saniye`,
    errorSize:   "❌ Dosya 500 MB'den büyük olamaz.",
    errorServer: (e) => `❌ ${e}`,
    errorConn:   "❌ Bağlantı hatası. Sunucu çalışıyor mu?",
    dlTxt:  "📄 TXT İndir",
    dlSrt:  "🎬 SRT İndir",
    dlJson: "🧠 JSON İndir",
    selectModel:  "Model Seçin:",
    tinySpeed:    "~10 sn",   tinyDesc:   "En hızlı, temel doğruluk",
    baseSpeed:    "~30 sn",   baseDesc:   "Hızlı, iyi doğruluk",
    smallSpeed:   "~1 dk",    smallDesc:  "Dengeli hız & doğruluk ✓",
    mediumSpeed:  "~3 dk",    mediumDesc: "Yüksek doğruluk",
    largeSpeed:   "~8 dk",    largeDesc:  "En yüksek doğruluk",
    xoxWin:  "Kazandınız!! 🎉",
    xoxLose: "Kaybettiniz.. 😢",
    xoxDraw: "Berabere 😐",
  },
  en: {
    appTitle:        "🎧 TranscribeAI",
    appSubtitle:     "Convert audio and video files with AI",
    uploadPlaceholder: "Select a file or drag & drop",
    uploadHint:      "MP3, WAV, MP4, M4A, OGG, AAC, FLAC — Max 500 MB",
    startBtn:        "Start Transcription",
    gamesTitle:      "🎮 Play While You Wait",
    gamesSubtitle:   "Have fun while your file is being transcribed!",
    tabXox:          "⭕ XOX",
    tabSnake:        "🐍 Snake",
    tabBattlestar:   "🚀 BattleStar",
    tabTrex:         "🦕 T-Rex",
    scoreLabel:      "Score:",
    highLabel:       "Best:",
    startGame:       "▶ Start",
    restartGame:     "↺ Restart",
    snakeHint:       "Use ← → ↑ ↓ arrow keys",
    battlestarHint:  "← → move \u00a0|\u00a0 SPACE to shoot",
    trexStartHint:   "Press SPACE or ↑ to start \u00a0|\u00a0 Mobile: tap screen",
    trexRunHint:     "SPACE or ↑ to jump \u00a0|\u00a0 Mobile: tap",
    trexRestartHint: "Press SPACE or tap — restart",
    easy:   "Easy",
    medium: "Medium",
    hard:   "Hard",
    uploading:   "⏳ Uploading...",
    processing:  (s) => `⏳ Transcribing... — ${s} seconds`,
    done:        (s) => `✅ Transcription complete — ${s} seconds`,
    errorSize:   "❌ File must be under 500 MB.",
    errorServer: (e) => `❌ ${e}`,
    errorConn:   "❌ Connection error. Is the server running?",
    dlTxt:  "📄 Download TXT",
    dlSrt:  "🎬 Download SRT",
    dlJson: "🧠 Download JSON",
    selectModel:  "Select Model:",
    tinySpeed:    "~10s",    tinyDesc:   "Fastest, basic accuracy",
    baseSpeed:    "~30s",    baseDesc:   "Fast, good accuracy",
    smallSpeed:   "~1 min",  smallDesc:  "Balanced speed & accuracy ✓",
    mediumSpeed:  "~3 min",  mediumDesc: "High accuracy",
    largeSpeed:   "~8 min",  largeDesc:  "Highest accuracy",
    xoxWin:  "You Win!! 🎉",
    xoxLose: "You Lose.. 😢",
    xoxDraw: "Draw 😐",
  }
};

let currentLang  = localStorage.getItem("lang")  || "tr";
let currentTheme = localStorage.getItem("theme") || "dark";
window.T = TRANSLATIONS[currentLang];

// Dil uygula
function applyLang(lang) {
  currentLang = lang;
  window.T = TRANSLATIONS[lang];
  localStorage.setItem("lang", lang);

  document.documentElement.lang = lang;
  document.getElementById("langBtn").textContent = lang.toUpperCase();

  // Tüm data-i18n elementleri güncelle
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const val = window.T[key];
    if (typeof val === "string") {
      if (el.tagName === "INPUT" || el.tagName === "BUTTON") {
        el.value = val;
      } else {
        el.textContent = val;
      }
    }
  });

  // Yükle butonu metnini güncelle (disabled hale bakılmaksızın)
  const uploadBtn = document.getElementById("uploadBtn");
  if (uploadBtn) uploadBtn.textContent = window.T.startBtn;
}

// Tema uygula
function applyTheme(theme) {
  currentTheme = theme;
  localStorage.setItem("theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeBtn").textContent = theme === "dark" ? "🌙" : "☀️";
}

// Başlangıçta uygula
applyTheme(currentTheme);
applyLang(currentLang);

document.getElementById("themeBtn").addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});
document.getElementById("langBtn").addEventListener("click", () => {
  applyLang(currentLang === "tr" ? "en" : "tr");
});

// ===== Transkripsiyon =====
let timerInterval;
let secondsPassed = 0;

const uploadBtn     = document.getElementById("uploadBtn");
const fileInput     = document.getElementById("fileInput");
const messageBox    = document.getElementById("messageBox");
const downloadLinks = document.getElementById("downloadLinks");

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  const fileNameEl = document.getElementById("fileName");
  if (file) {
    fileNameEl.textContent = file.name;
    uploadBtn.disabled = false;
  } else {
    fileNameEl.textContent = window.T.uploadPlaceholder;
    uploadBtn.disabled = true;
  }
});

// Sürükle-bırak
const uploadArea = document.getElementById("uploadArea");
uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = "var(--accent)";
});
uploadArea.addEventListener("dragleave", () => { uploadArea.style.borderColor = ""; });
uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = "";
  const file = e.dataTransfer.files[0];
  if (file) {
    const dt = new DataTransfer();
    dt.items.add(file);
    fileInput.files = dt.files;
    fileInput.dispatchEvent(new Event("change"));
  }
});

uploadBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  if (file.size > 500 * 1024 * 1024) {
    messageBox.className = "message error";
    messageBox.innerHTML = window.T.errorSize;
    return;
  }

  uploadBtn.disabled = true;
  secondsPassed = 0;
  messageBox.className = "message";
  messageBox.innerHTML = window.T.uploading;
  downloadLinks.innerHTML = "";

  timerInterval = setInterval(() => {
    secondsPassed++;
    messageBox.innerHTML = window.T.processing(secondsPassed);
  }, 1000);

  const selectedModel = document.querySelector('input[name="whisper-model"]:checked')?.value || "small";
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model_name", selectedModel);

  try {
    const response = await fetch("/transcribe/", { method: "POST", body: formData });
    const result   = await response.json();
    clearInterval(timerInterval);

    if (!response.ok) {
      messageBox.className = "message error";
      messageBox.innerHTML = window.T.errorServer(result.error || "Hata");
      uploadBtn.disabled = false;
      return;
    }

    messageBox.className = "message success";
    messageBox.innerHTML = window.T.done(secondsPassed);
    downloadLinks.innerHTML = `
      <a href="${result.txt_url}"  target="_blank">${window.T.dlTxt}</a>
      <a href="${result.srt_url}"  target="_blank">${window.T.dlSrt}</a>
      <a href="${result.json_url}" target="_blank">${window.T.dlJson}</a>
    `;
  } catch (err) {
    clearInterval(timerInterval);
    messageBox.className = "message error";
    messageBox.innerHTML = window.T.errorConn;
  }

  uploadBtn.disabled = false;
});

// ===== Oyun Tab Yönetimi =====
window.activeGame = "xox";

const tabBtns = document.querySelectorAll(".tab-btn");
const panels  = document.querySelectorAll(".game-panel");

const gameStoppers = {
  snake:      () => { if (typeof window._snakeStop === "function")      window._snakeStop(); },
  battlestar: () => { if (typeof window._battlestarStop === "function") window._battlestarStop(); },
  trex:       () => { if (typeof window._trexStop === "function")       window._trexStop(); },
  xox:        () => {}
};

tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const game = btn.dataset.game;
    if (game === window.activeGame) return;
    gameStoppers[window.activeGame]?.();
    tabBtns.forEach(b => b.classList.remove("active"));
    panels.forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`panel-${game}`).classList.add("active");
    window.activeGame = game;
  });
});
