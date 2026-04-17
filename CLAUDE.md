# Whisper Transcription App — CLAUDE.md

## Proje Amacı

Ses/video dosyalarını OpenAI Whisper ile transkript eden, kullanıcıyı bekleme süresinde oyunlarla meşgul eden web uygulaması.  
**Uzun vadeli hedef:** Ücretli SaaS — toplantı transkripsiyon servisi. Domain + VPS alınacak, mobil app planlanıyor.  
**Şu an:** Temel fonksiyonlar çalışır hale getirildi, local test aşaması.

**Stack kısıtı:** Yalnızca `main.py` + `templates/index.html` + `static/style.css` + `static/script.js` + oyun scriptleri. Fazladan framework yok.

---

## Klasör Yapısı

```
whisper-transcription-app/
├── main.py                          # FastAPI backend — tek backend dosyası
├── requirements.txt                 # Temizlendi: python-multipart eklendi, pygame/moviepy kaldırıldı
├── render.yaml                      # Render.com deploy (port 10000)
├── policy_p1, policy_p2             # XOX RL policy (pickle) — web'de kullanılmıyor, silinebilir
├── ffmpeg_bin/                      # FFmpeg binary
├── templates/
│   └── index.html                   # Ana HTML — oyunlar inline, iframe yok
├── static/
│   ├── style.css                    # Birleşik CSS — dark theme, tüm oyun stilleri burada
│   ├── script.js                    # Transkripsiyon + tab yönetimi (window.activeGame)
│   └── games/
│       ├── snake/script.js          # IIFE, _snakeStop() expose ediyor
│       ├── battlestar/script.js     # IIFE, sabit img path, _battlestarStop() expose ediyor
│       │   └── images/              # arkaplan.png, player.png, enemy.png, player_mermi.png
│       ├── xox/script.js            # DOMContentLoaded wrapper, klavye yok
│       └── trex/script.js           # IIFE, canvas-only (görsel yok), _trexStop() expose ediyor
└── temp/                            # Geçici transkripsiyon çıktıları — şimdilik kalsın
```

---

## Backend (main.py)

- **Framework:** FastAPI + Uvicorn (port 8000 veya `PORT` env var)
- **`GET /`** → `templates/index.html`
- **`POST /transcribe/`** → Whisper "large", fp16=False (CPU), TXT+SRT+JSON çıktısı
  - Desteklenen: `.mp3 .wav .mp4 .m4a .ogg .caf .aac .flac` — Max 500 MB
- **`GET /download`** → temp/ den dosya indirir
- CORS: tüm origin'lere açık

### CPU vs GPU Kararı:
- **Şu an: CPU** — `torch==2.1.0+cpu`
- Render.com free tier: CPU only — deploy için uyumlu
- GPU geçişi için: `torch==2.1.0` (CUDA) + requirements'ta `--extra-index-url` güncelle
- GPU ile Whisper large: ~4-8x hızlı. Uygun hosting: RunPod, Modal, Lambda Labs (~$0.5-2/saat)
- **MVP için CPU yeterli.** Servis büyüyünce GPU'ya geç.

### Test için hız önerisi:
`main.py` satır 40'ta `"large"` → `"base"` değiştir. Base: saniyeler, Large: dakikalar (CPU'da).

---

## Frontend Mimarisi

### Oyun Entegrasyon Sistemi (iframe → inline):
- Her oyun `index.html` içinde `<div class="game-panel" id="panel-{oyun}">` olarak inline
- Tab butonları `window.activeGame` değişkenini günceller
- Her oyun IIFE içinde izole (`script.js` içinde global değişken kirliliği yok)
- Klavye olayları: her oyunun handler'ı `if (window.activeGame !== "oyun") return;` kontrolü yapıyor
- Tab geçişinde `window._snakeStop()` / `_battlestarStop()` / `_trexStop()` çağrılıyor

### Transkripsiyon (script.js):
- Sürükle-bırak desteği var
- Upload butonu dosya seçilmeden disabled
- Timer saniye sayar, bitince download linkleri gösterir
- Hata mesajları yeşil/kırmızı (CSS class: success/error)

---

## Oyun Durumları

| Oyun | Durum | Notlar |
|------|-------|--------|
| XOX | Çalışıyor | DOMContentLoaded wrapper, confetti.js CDN |
| Snake | Çalışıyor | IIFE, Başla butonu ile başlıyor |
| BattleStar | Çalışıyor | Görsel path sabitlendi: `/static/games/battlestar/images/` |
| T-Rex | Çalışıyor | Canvas-only, görsel yok, çift kaktüs, hız artışı |

---

## Kurulum (Local Test)

### 1. Venv oluştur ve aktive et (Windows):
```bash
python -m venv venv
.\venv\Scripts\activate
```

### 2. Paketleri yükle (CPU modu — CUDA gerekmez):
```bash
pip install -r requirements.txt --default-timeout=100
```
> Whisper ve torch büyük paketler, internet hızına göre 5-15 dk sürebilir.

### 3. FFmpeg'i ayarla (Windows'ta gerekli):
Proje klasöründeki `ffmpeg_bin/` varsa kullanılır. Yoksa sistem PATH'ine ekle veya:
```bash
pip install imageio-ffmpeg
```

### 4. Sunucuyu başlat:
```bash
uvicorn main:app --reload
```
→ http://localhost:8000 adresini aç

### Hızlı test için model değiştir (main.py satır 40):
```python
model = whisper.load_model("base")  # "large" yerine — çok daha hızlı
```

---

## Deployment (Render.com)

- **Start command:** `uvicorn main:app --host 0.0.0.0 --port 10000`
- **Build command:** `pip install -r requirements.txt`
- `render.yaml` zaten hazır
- Free tier: 512MB RAM — Whisper large model için yetersiz olabilir, `"small"` veya `"base"` kullan

---

## Sonraki Adımlar

1. Local test: tüm oyunlar açılıyor mu, transkripsiyon çalışıyor mu
2. Render.com deploy testi (model boyutunu küçült)
3. Mobil responsive kontrol (T-Rex touch, BattleStar touch kontrol)
4. Kullanıcı tutma metrikleri (ne kadar oyun oynandı vs transkripsiyon bitti)
5. Ücretli servis altyapısı: kullanıcı kaydı, ödeme (Stripe), API key sistemi
6. Domain + VPS geçişi (Hetzner / DigitalOcean önerilir GPU için değil CPU için)

---

## Bilinen Kısıtlar

- `policy_p1`, `policy_p2`, `xox/xox.py`, `snake/snake.py`, `battlestar/battlestar.py` — ölü kod, silinebilir
- XOX Hard AI zayıf (ilk boş hücre) — minimax eklenebilir ilerleyen aşamada
- BattleStar touch (mobil ateş/hareket) — henüz yok
- temp/ klasörü temizleme mekanizması yok — production'da periyodik temizlik gerekir
