# AuraCheck AI ✨

AI-powered face & aura analysis app. Upload a photo and get an AI-generated attractiveness score, facial feature breakdown, symmetry analysis, and personalized grooming tips — powered by a custom-trained VGG16 model and a Groq-powered AI chatbot.

**Live demo:** [auracheck-ai-eta.vercel.app](https://auracheck-ai-eta.vercel.app)

---

## Features

- 📸 **Face Analysis** — upload or snap a photo, get scored across 40+ facial attributes
- 📊 **Feature Breakdown** — eyes, skin, jawline, lips, hair, symmetry, smile, cheekbones
- 🤖 **AuraBot** — AI chatbot (powered by Groq / Llama 3.1) for personalized beauty & grooming advice
- 😂 **Multiple Modes** — compliment, roast, and grooming-tip summaries
- ⭐ **Celebrity Lookalike** — matches your features to celebrity profiles
- 📈 **Compare Mode** — analyze two photos side-by-side
- 🏆 **Leaderboard & History** — track and compare past results (stored locally in-browser)

---

## Tech Stack

**Frontend**
- React (Vite)
- Axios for API calls
- Deployed on [Vercel](https://vercel.com)

**Backend**
- FastAPI (Python)
- TensorFlow / Keras (custom VGG16-based model) for facial attribute prediction
- MTCNN for face detection
- OpenCV for image processing
- Deployed on [Render](https://render.com)

**Database**
- [TiDB Serverless](https://tidbcloud.com) (MySQL-compatible)

**AI Chat**
- [Groq API](https://groq.com) (Llama 3.1 8B Instant)

**Model Hosting**
- Trained `.keras` model file hosted on Google Drive, downloaded at server startup

---

## Project Structure

```
facecheck-ai/
├── backend/
│   ├── main.py              # FastAPI app, API routes, CORS config
│   └── routes/
├── src/
│   ├── app/
│   │   └── predictor.py     # Model loading, prediction, scoring logic
│   ├── detection/
│   │   └── face_detector.py # MTCNN face detection + landmarks
│   └── training/             # Model training scripts (data_loader, model, train)
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main app + face analysis flow
│   │   ├── InfoPage.jsx       # Home/landing page
│   │   ├── components/        # Navbar, Chatbot, ResultCard
│   │   └── pages/             # Compare, Glow-up, Leaderboard, History, About, Terms, Privacy
│   └── public/
├── requirements.txt
├── runtime.txt                # Pins Python version for Render
├── Procfile                   # Render start command
└── .gitignore
```

---

## Local Development Setup

### Prerequisites
- Python 3.11
- Node.js 18+
- A trained `.keras` model file (or download link)
- API keys: Groq, TiDB credentials

### Backend

```bash
# Clone the repo
git clone https://github.com/aroraneel/auracheck-ai.git
cd auracheck-ai

# Install dependencies
pip install -r requirements.txt

# Set up environment variables (see below)
# Place your model at models/saved/facecheck_model.keras
# or set MODEL_URL to auto-download it

# Run the backend
uvicorn backend.main:app --reload
```
Backend runs at `http://127.0.0.1:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://127.0.0.1:5173`

---

## Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
TIDB_HOST=your_tidb_host
TIDB_PORT=4000
TIDB_USER=your_tidb_user
TIDB_PASSWORD=your_tidb_password
TIDB_DATABASE=auracheck
MODEL_URL=https://drive.google.com/uc?id=YOUR_FILE_ID
```

Create a `frontend/.env` for local frontend development:
```env
VITE_API_URL=http://127.0.0.1:8000
```

> ⚠️ Never commit `.env` files — they're already excluded via `.gitignore`.

---

## Deployment

This project is deployed as two separate services:

| Service | Platform | Notes |
|---|---|---|
| Frontend | [Vercel](https://vercel.com) | Root directory: `frontend`, framework: Vite |
| Backend | [Render](https://render.com) | Free tier — sleeps after 15 min inactivity |
| Database | [TiDB Serverless](https://tidbcloud.com) | Free tier, 5GB storage |

**Render environment variables required:** `GROQ_API_KEY`, `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`, `MODEL_URL`, `PYTHON_VERSION=3.11.9`

**Vercel environment variables required:** `VITE_API_URL` (your Render backend URL)

**On deploy, the backend:**
1. Downloads the trained model from `MODEL_URL` (Google Drive) if not already present
2. Loads it into TensorFlow/Keras
3. Starts serving `/analyze` and `/chat` endpoints

---

## Known Limitations

- **Free-tier cold starts:** the backend sleeps after 15 minutes of inactivity; the first request afterward can take 30–50 seconds.
- **Low concurrency:** the free Render instance runs a single worker process — it comfortably handles one user at a time, but concurrent requests from multiple users will queue and may be slow.
- **Leaderboard & History** currently store data in browser `localStorage`, not the TiDB database — results are per-device, not shared across users.

---

## License

This project is for educational/personal use.

---

## Acknowledgments

- Model architecture based on VGG16, fine-tuned on facial attribute datasets (CelebA-style attributes, UTKFace, LFW)
- Face detection via [MTCNN](https://github.com/ipazc/mtcnn)
- Chat powered by [Groq](https://groq.com)