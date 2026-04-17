import os
import whisper
import json

from whisper.utils import get_writer
from fastapi import FastAPI, UploadFile, File, Request, Form
from fastapi.responses import JSONResponse, FileResponse, HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates


app = FastAPI()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static"), html=True), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

VALID_EXTENSIONS = [".mp3", ".wav", ".mp4", ".m4a", ".ogg", ".caf", ".aac", ".flac"]
VALID_MODELS     = {"tiny", "base", "small", "medium", "large"}
MAX_FILE_SIZE_MB = 500

# Yüklü modelleri önbellekte tut — her istek için yeniden yükleme yok
_model_cache: dict = {}

def get_model(name: str):
    if name not in VALID_MODELS:
        name = "small"
    if name not in _model_cache:
        print(f"⏳ Whisper '{name}' modeli yükleniyor...")
        _model_cache[name] = whisper.load_model(name)
        print(f"✅ '{name}' modeli hazır.")
    return _model_cache[name]

# Başlangıçta small modeli ön yükle
print("⏳ Whisper 'small' modeli yükleniyor...")
_model_cache["small"] = whisper.load_model("small")
print("✅ Model yüklendi.")


@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    return templates.TemplateResponse(request, "index.html")


@app.post("/transcribe/")
async def transcribe_file(
    file:       UploadFile = File(...),
    model_name: str        = Form("small")
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in VALID_EXTENSIONS:
        return JSONResponse(status_code=400, content={"error": "Geçersiz dosya formatı."})

    os.makedirs("temp", exist_ok=True)
    temp_path = f"temp/{file.filename}"

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE_MB * 1024 * 1024:
        return JSONResponse(status_code=413, content={"error": "Dosya 500MB sınırını aşıyor."})

    with open(temp_path, "wb") as f:
        f.write(contents)

    try:
        model  = get_model(model_name)
        result = model.transcribe(temp_path, fp16=False)
        base   = os.path.splitext(temp_path)[0]

        txt_path = base + ".txt"
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(result["text"])

        srt_path   = base + ".srt"
        srt_writer = get_writer("srt", "temp")
        srt_writer(result, srt_path)

        json_path = base + ".json"
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(result["segments"], f, ensure_ascii=False, indent=2)

        return JSONResponse({
            "message":   "Transkripsiyon tamamlandı.",
            "filename":  file.filename,
            "txt_url":   f"/download?file={os.path.basename(txt_path)}",
            "srt_url":   f"/download?file={os.path.basename(srt_path)}",
            "json_url":  f"/download?file={os.path.basename(json_path)}"
        })
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/download")
async def download_file(file: str):
    file_path = os.path.join("temp", file)
    if os.path.exists(file_path):
        return FileResponse(file_path, filename=file)
    return JSONResponse(status_code=404, content={"error": "Dosya bulunamadı."})


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)


# uvicorn main:app --reload
# uvicorn main:app --host 0.0.0.0 --port 10000 --reload
