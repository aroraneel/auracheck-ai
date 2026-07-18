import "./PageStyles.css"

const STACK = [
  { name: "Python 3.11",        icon: "🐍", desc: "Core language"                    },
  { name: "TensorFlow/Keras",   icon: "🧠", desc: "Deep learning framework"          },
  { name: "VGG16",              icon: "🔬", desc: "Transfer learning model"          },
  { name: "OpenCV + MTCNN",     icon: "👁️", desc: "Face detection pipeline"          },
  { name: "CelebA + LFW + UTK", icon: "📦", desc: "240,000+ training images"        },
  { name: "FastAPI",            icon: "⚡", desc: "Backend REST API"                  },
  { name: "React + Vite",       icon: "⚛️", desc: "Frontend framework"               },
  { name: "Groq AI (Llama 3)",  icon: "🤖", desc: "AuraBot chatbot"                  },
  { name: "TiDB Serverless",    icon: "🗄️", desc: "Cloud database"                   },
  { name: "Docker",             icon: "🐳", desc: "Containerization"                 },
  { name: "jsPDF",              icon: "📄", desc: "PDF report generation"            },
  { name: "Recharts",           icon: "📊", desc: "Glow-up tracker charts"           },
]

const TIMELINE = [
  { phase: "Phase 1", title: "Dataset + Face Detection",     desc: "Downloaded CelebA dataset (202,599 images), built MTCNN face detection pipeline with symmetry scoring." },
  { phase: "Phase 2", title: "Model Training",               desc: "Built VGG16 transfer learning model with custom output heads for attractiveness, attributes and age estimation." },
  { phase: "Phase 3", title: "Predictor + Rating System",    desc: "Built full prediction pipeline with calibrated scores, 3 analysis modes and celebrity lookalike matching." },
  { phase: "Phase 4", title: "Full Stack App",               desc: "Built FastAPI backend + React frontend with glassmorphism UI, animated splash screen and complete routing." },
  { phase: "Phase 5", title: "Features + Chatbot",           desc: "Added AuraBot (Groq AI), history tracking, leaderboard, glow-up tracker, before/after comparison and PDF reports." },
  { phase: "Phase 6", title: "Polish + Deploy",              desc: "Aura card design, score calibration, celebrity lookalike, PWA support and Docker containerization." },
]

export default function About() {
  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">👨‍💻 About</div>
        <h1 className="page-hero-title">Built from code.<br/>Driven by curiosity.</h1>
        <p className="page-hero-sub">AuraCheck is an end-to-end AI project built from scratch — from training the model to shipping the product.</p>
      </div>

      <div className="page-container">

        {/* Developer card */}
        <div className="about-dev-card">
          <div className="about-avatar">NA</div>
          <div className="about-dev-info">
            <h2>Neel Arora</h2>
            <p className="about-dev-role">BCA Student • AI Developer • Building Real-World AI</p>
              <p className="about-dev-bio">
                I believe the best way to learn AI is by building real products. 
                AuraCheck represents my complete development journey — from collecting 
                datasets and training deep learning models, to designing an intuitive 
                user interface and deploying a production-ready application.
              </p>
            <div className="about-links">
              <a href="https://github.com/aroraneel604" className="about-link" target="_blank" rel="noreferrer">
                <span>🐙</span> GitHub
              </a>
              <a href="https://linkedin.com/in/neel-arora" className="about-link" target="_blank" rel="noreferrer">
                <span>💼</span> LinkedIn
              </a>
              <a href="mailto:aroraneel604@gmail.com" className="about-link" target="_blank" rel="noreferrer">
                <span>📧</span> Email
              </a>
            </div>
          </div>
        </div>

        {/* What is AuraCheck */}
        <div className="section-title">🔍 What is AuraCheck?</div>
        <div className="about-what-card">
          <p>
            AuraCheck is an end-to-end AI-powered face analysis application built 
            completely from scratch — from collecting 240,000+ face images across 
            multiple datasets (CelebA, LFW, UTKFace, Human Faces) and training deep 
            learning models, to designing an intuitive user interface and deploying 
            a production-ready application with AI chatbot, comparison mode, 
            glow-up tracking and premium PDF reports.
          </p>
          <div className="about-stats-row">
            <div className="about-stat">
              <div className="about-stat-value">240,000+</div>
              <div className="about-stat-label">Training Images</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-value">40+</div>
              <div className="about-stat-label">Facial Attributes</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-value">VGG16</div>
              <div className="about-stat-label">Base Model</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-value">3</div>
              <div className="about-stat-label">Analysis Modes</div>
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="section-title">🛠️ Tech Stack</div>
        <div className="stack-grid">
          {STACK.map((s, i) => (
            <div key={i} className="stack-card">
              <div className="stack-icon">{s.icon}</div>
              <div className="stack-name">{s.name}</div>
              <div className="stack-desc">{s.desc}</div>
            </div>
          ))}
        </div>

        {/* Build Timeline */}
        <div className="section-title">📅 Build Journey</div>
        <div className="timeline">
          {TIMELINE.map((t, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-left">
                <div className="timeline-dot" />
                {i < TIMELINE.length - 1 && <div className="timeline-line" />}
              </div>
              <div className="timeline-content">
                <div className="timeline-phase">{t.phase}</div>
                <div className="timeline-title">{t.title}</div>
                <div className="timeline-desc">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}