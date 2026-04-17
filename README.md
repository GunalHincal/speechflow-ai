# 🎧 TranscribeAI

Ses ve video dosyalarını yapay zeka ile metne dönüştüren web uygulaması.  
Transkripsiyon beklenirken oyun oynayarak vakit geçirilebilir (Snake, XOX, BattleStar, T-Rex).

---

## Özellikler

- MP3, WAV, MP4, M4A, OGG, AAC, FLAC formatlarını destekler (maks 500 MB)
- TXT, SRT ve JSON çıktı formatları
- Sürükle-bırak dosya yükleme
- 4 inline oyun: Snake, XOX, BattleStar, T-Rex
- CPU üzerinde çalışır — GPU gerekmez

---

## Gereksinimler

- Python 3.10 veya üstü
- [Git](https://git-scm.com/downloads)
- [FFmpeg](https://ffmpeg.org/download.html) — ses/video işleme için gerekli

### FFmpeg kurulumu (Windows)

**Yöntem 1 — winget ile (önerilir):**
```bash
winget install ffmpeg
```

**Yöntem 2 — Manuel:**
1. https://ffmpeg.org/download.html adresinden Windows build indir
2. `ffmpeg.exe` dosyasını `C:\ffmpeg\bin\` altına koy
3. Sistem PATH'ine `C:\ffmpeg\bin` ekle (Ortam Değişkenleri → Path → Yeni)

Kurulumu doğrula:
```bash
ffmpeg -version
```

---

## Kurulum

### 1. Repoyu klonla

```bash
git clone https://github.com/KULLANICI_ADI/whisper-transcription-app.git
cd whisper-transcription-app
```

### 2. Python sanal ortam oluştur

```bash
python -m venv venv
```

### 3. Sanal ortamı aktive et

**Windows:**
```bash
.\venv\Scripts\activate
```

**macOS / Linux:**
```bash
source venv/bin/activate
```

Aktive olduğunda terminalde `(venv)` görünür.

### 4. Pip ve setuptools'u güncelle (önemli)

```bash
pip install --upgrade pip setuptools wheel
```

### 5. Bağımlılıkları yükle

```bash
pip install -r requirements.txt --default-timeout=100
```

> İlk kurulumda torch (~800 MB) ve whisper modeli indirilir. İnternet hızına göre 10–20 dakika sürebilir.

---

## Çalıştırma

```bash
uvicorn main:app --reload
```

Tarayıcıda aç: **http://localhost:8000**

Sunucuyu durdurmak için: `Ctrl + C`

---

## Hızlı Test (opsiyonel)

Whisper `large` modeli CPU'da yavaş çalışır (dosya uzunluğuna göre dakikalar).  
Test sırasında hızlandırmak için `main.py` satır 40'ı değiştir:

```python
# main.py satır 40
model = whisper.load_model("base")   # large → base ile test yap
```

| Model | Hız (CPU) | Doğruluk |
|-------|-----------|----------|
| tiny  | ~saniyeler | Düşük |
| base  | ~saniyeler | Orta |
| small | ~1-2 dk | İyi |
| medium | ~3-5 dk | Çok iyi |
| large | ~5-10 dk | En yüksek |

---

## Deployment (Render.com)

`render.yaml` dosyası zaten hazır. Render.com'a bağla ve:

- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn main:app --host 0.0.0.0 --port 10000`

> Free tier RAM kısıtı nedeniyle `large` yerine `small` veya `medium` model kullan.

---

## Proje Yapısı

```
whisper-transcription-app/
├── main.py                 # FastAPI backend
├── requirements.txt        # Python bağımlılıkları
├── render.yaml             # Render.com deploy ayarları
├── templates/
│   └── index.html          # Ana sayfa
├── static/
│   ├── style.css           # Stiller
│   ├── script.js           # Transkripsiyon + oyun tab yönetimi
│   └── games/
│       ├── snake/          # Snake oyunu
│       ├── xox/            # XOX oyunu
│       ├── battlestar/     # BattleStar uzay nişancı oyunu
│       └── trex/           # T-Rex koşu oyunu
└── temp/                   # Transkripsiyon çıktıları (otomatik oluşur)
```

---

## Sorun Giderme

**`Cannot import 'setuptools.build_meta'` hatası:**
```bash
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt --default-timeout=100
```

**`torch` versiyonu bulunamadı hatası:**
```bash
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt --default-timeout=100
```

**`ffmpeg not found` hatası:**  
FFmpeg kurulumu yapılmamış veya PATH'e eklenmemiş. Yukarıdaki FFmpeg kurulum adımlarını tekrar kontrol et.

**Whisper modeli her seferinde indiriliyor:**  
Model ilk çalıştırmada `~/.cache/whisper/` klasörüne indirilir, sonraki çalıştırmalarda cache'den yüklenir.

---

## Lisans

MIT
