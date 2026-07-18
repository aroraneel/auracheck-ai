from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
import uuid
import httpx
import urllib.request
from dotenv import load_dotenv
from src.app.predictor import FacePredictor

load_dotenv()

def download_model():
    path = "models/saved/facecheck_model.keras"
    if not os.path.exists(path):
        os.makedirs("models/saved", exist_ok=True)
        url = os.getenv("MODEL_URL", "")
        if url:
            print("Downloading model from cloud...")
            try:
                import gdown
                gdown.download(url, path, quiet=False, fuzzy=True)
            except Exception as e:
                print(f"gdown failed: {e}, trying urllib...")
                urllib.request.urlretrieve(url, path)
            print("Model ready!")
        else:
            print("WARNING: MODEL_URL not set!")

download_model()

app = FastAPI(title="AuraCheck AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://*.vercel.app",
        "https://auracheck-ai.vercel.app"
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
predictor  = FacePredictor()
UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
def root():
    return {"message": "AuraCheck AI API is running!"}

@app.post("/analyze")
async def analyze_face(
    file:   UploadFile = File(...),
    gender: str        = Form(""),
):
    ext       = file.filename.split(".")[-1]
    temp_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.{ext}")

    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        result = predictor.predict(temp_path)
        if "error" in result:
            return {"error": result["error"]}

        compliment = predictor.generate_summary(result, mode='compliment')
        roast      = predictor.generate_summary(result, mode='roast')
        grooming   = predictor.generate_summary(result, mode='grooming')
        is_male    = gender.lower() == "male" if gender else result['attributes'].get('Male', 0) > 0.5
        celebs     = predictor.get_celebrity_lookalike(result['attributes'], is_male=is_male)

        return {
            "success":        True,
            "overall_score":  result["overall_score"],
            "attractiveness": result["attractiveness"],
            "symmetry":       result["symmetry"],
            "age_group":      result["age_group"],
            "features":       result["features"],
            "compliment":     compliment,
            "roast":          roast,
            "grooming":       grooming,
            "celebrities":    celebs,
        }
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

@app.post("/chat")
async def chat(request: dict):
    try:
        groq_key = os.getenv("GROQ_API_KEY")
        if not groq_key:
            return {"reply": "Groq API key not found in .env file! 🔧"}

        messages = request.get("messages", [])
        context  = request.get("context", "")

        valid_messages = [
            {"role": m["role"], "content": m["content"]}
            for m in messages
            if m.get("role") in ["user", "assistant"]
            and str(m.get("content", "")).strip()
        ]

        if not valid_messages:
            return {"reply": "Please ask me something! 😊"}

        system = f"""You are AuraBot, the friendly AI assistant for AuraCheck — an AI face analysis app.
Give practical beauty and grooming advice in 3-5 sentences. Use emojis occasionally.
Never be harsh about appearance. Be encouraging and helpful.{context}"""

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {groq_key}",
                    "Content-Type":  "application/json"
                },
                json={
                    "model":       "llama-3.1-8b-instant",
                    "messages":    [{"role": "system", "content": system}] + valid_messages,
                    "max_tokens":  300,
                    "temperature": 0.7
                }
            )

        if response.status_code != 200:
            return {"reply": f"Groq API error: {response.status_code} — {response.text[:100]}"}

        data  = response.json()
        reply = data["choices"][0]["message"]["content"]
        return {"reply": reply}

    except httpx.TimeoutException:
        return {"reply": "Request timed out. Please try again! ⏱️"}
    except KeyError as e:
        return {"reply": f"Response format error: {str(e)}. Please try again! 🔧"}
    except Exception as e:
        return {"reply": f"Error: {str(e)[:100]}. Please try again! 🔧"}