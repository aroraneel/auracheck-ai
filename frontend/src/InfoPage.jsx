import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./InfoPage.css"

const DEFAULT_TESTIMONIALS = [
  { text: "Got a 9.4 — finally the validation I deserved 😭", user: "@neel_a", score: "9.4" },
  { text: "The roast mode destroyed me but it was accurate 💀", user: "@rahul_k", score: "5.1" },
  { text: "Symmetry score 9.8?! I'm framing this.", user: "@priya_s", score: "8.7" },
  { text: "The grooming tips actually changed my routine 🔥", user: "@arjun_m", score: "6.3" },
  { text: "My friends all tried it, we're obsessed 😍", user: "@sara_j", score: "7.9" },
]

const FACTS = [
  "🧠 Facial symmetry is scientifically linked to genetic health",
  "👁️ Eyes are the most analyzed feature in attractiveness research",
  "📐 The golden ratio appears in most conventionally attractive faces",
  "💆 A genuine smile adds up to 2 full points to attractiveness",
  "⚡ Our AI analyzes 40+ facial attributes in under 3 seconds",
  "🌟 High cheekbones are universally considered attractive across cultures",
  "💡 Confidence in expression adds significantly to perceived attractiveness",
]

const FEATURES = [
  { icon: "⭐", label: "Attractiveness Score", desc: "Overall 1-10 rating"      },
  { icon: "📐", label: "Facial Symmetry",      desc: "Left-right balance"        },
  { icon: "👁️", label: "Eyes & Eyebrows",      desc: "Shape and definition"      },
  { icon: "💎", label: "Jawline",              desc: "Definition and sharpness"  },
  { icon: "✨", label: "Skin Quality",         desc: "Tone and clarity"          },
  { icon: "💇", label: "Hair",                 desc: "Style and texture"         },
  { icon: "😊", label: "Smile",                desc: "Expression scoring"        },
  { icon: "🎂", label: "Age Group",            desc: "Estimated age range"       },
]

const STEPS = [
  { icon: "📸", title: "Upload or Snap",  desc: "Upload a photo or take one with your camera"          },
  { icon: "🤖", title: "AI Analyzes",     desc: "Our VGG16 model scans 40+ facial features"            },
  { icon: "✨", title: "Get Your Score",  desc: "Receive ratings, breakdown and personalized tips"     },
]

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  size: Math.random() * 10 + 4,
  left: Math.random() * 100,
  duration: Math.random() * 10 + 8,
  delay: Math.random() * 8,
  color: ["#a855f7","#ec4899","#ffd700","#34d399","#60a5fa"][Math.floor(Math.random() * 5)]
}))

const STARS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  top:      Math.random() * 80 + 5,
  left:     Math.random() * 85 + 5,
  delay:    Math.random() * 5,
  duration: Math.random() * 3 + 2,
  emoji:    ["⭐","✨","💫","🌟","⚡"][Math.floor(Math.random() * 5)],
  size:     Math.random() * 0.7 + 0.5,
}))

export default function InfoPage() {
  const navigate = useNavigate()
  const [testimonials, setTestimonials]   = useState(DEFAULT_TESTIMONIALS)
  const [testimonialIdx, setIdx]          = useState(0)
  const [factIdx, setFactIdx]             = useState(0)
  const [testimonialAnim, setTAnim]       = useState(true)
  const [visible, setVisible]             = useState(false)

  // Load real reviews from localStorage
  useEffect(() => {
    setTimeout(() => setVisible(true), 100)
    const saved = JSON.parse(localStorage.getItem("auracheck_reviews") || "[]")
    if (saved.length > 0) {
      const formatted = saved.map(r => ({
        text:  r.text && r.text.trim() !== "" ? r.text : "Amazing experience! Highly recommend 🔥",
        user:  r.name ? `@${r.name.toLowerCase().replace(/\s+/g, "_")}` : "@user",
        score: r.score?.toString() || "?"
      }))
      setTestimonials([...formatted, ...DEFAULT_TESTIMONIALS])
    }
  }, [])

  // Rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setTAnim(false)
      setTimeout(() => {
        setIdx(i => (i + 1) % testimonials.length)
        setTAnim(true)
      }, 400)
    }, 3500)
    return () => clearInterval(interval)
  }, [testimonials])

  // Rotate facts
  useEffect(() => {
    const interval = setInterval(() => {
      setFactIdx(i => (i + 1) % FACTS.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const t = testimonials[testimonialIdx % testimonials.length]

  return (
    <div className={`info-page ${visible ? "visible" : ""}`}>

      {/* Particles */}
      {PARTICLES.map(p => (
        <div key={p.id} className="info-particle" style={{
          width: p.size, height: p.size,
          left: `${p.left}%`,
          background: p.color,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }} />
      ))}

      {/* Stars */}
      {STARS.map(s => (
        <div key={s.id} className="info-star" style={{
          top: `${s.top}%`, left: `${s.left}%`,
          animationDelay: `${s.delay}s`,
          animationDuration: `${s.duration}s`,
          fontSize: `${s.size}rem`,
        }}>{s.emoji}</div>
      ))}

      {/* Orbs */}
      <div className="info-orb info-orb1" />
      <div className="info-orb info-orb2" />

      {/* Rings */}
      <div className="info-rings">
        {[1,2,3,4,5].map(n => (
          <div key={n} className={`info-ring info-ring${n}`} />
        ))}
      </div>

      {/* Main Layout */}
      <div className="info-layout">

        {/* LEFT */}
        <div className="info-left">
          <div className="info-card">
            <div className="info-card-title">⚡ How It Works</div>
            <div className="info-steps">
              {STEPS.map((s, i) => (
                <div key={i} className="info-step-item">
                  <div className="info-step-num">{i + 1}</div>
                  <div className="info-step-icon">{s.icon}</div>
                  <div>
                    <div className="info-step-name">{s.title}</div>
                    <div className="info-step-desc">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="info-fact-card">
            <div className="info-fact-label">🧠 Did You Know?</div>
            <div key={factIdx} className="info-fact-text">{FACTS[factIdx]}</div>
          </div>
        </div>

        {/* CENTER */}
        <div className="info-center">

          {/* Eye Logo */}
          <div className="info-eye-logo">
            <svg width="90" height="90" viewBox="0 0 100 100" fill="none">
              <defs>
                <radialGradient id="irisInfo" cx="45%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#7c3aed"/>
                  <stop offset="100%" stopColor="#0d0025"/>
                </radialGradient>
                <clipPath id="scInfo">
                  <circle cx="50" cy="50" r="22"/>
                </clipPath>
              </defs>
              <ellipse cx="50" cy="50" rx="46" ry="26" fill="none" stroke="#a855f7" strokeWidth="0.5" opacity="0.4"/>
              <ellipse cx="50" cy="50" rx="38" ry="20" fill="none" stroke="#ec4899" strokeWidth="0.5" opacity="0.3"/>
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
              <circle cx="50" cy="50" r="22" fill="url(#irisInfo)"/>
              <circle cx="50" cy="50" r="22" fill="none" stroke="#a855f7" strokeWidth="1.5"/>
              <circle cx="50" cy="50" r="16" fill="none" stroke="#7c3aed" strokeWidth="0.8" opacity="0.6"/>
              <circle cx="43" cy="45" r="10" fill="#6d28d9" opacity="0.5" clipPath="url(#scInfo)"/>
              <circle cx="57" cy="55" r="8"  fill="#ec4899" opacity="0.3" clipPath="url(#scInfo)"/>
              <circle cx="50" cy="50" r="9"  fill="#04000f"/>
              <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
              <circle cx="44" cy="55" r="1.5" fill="white" opacity="0.4"/>
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50" fill="none" stroke="#2d1060" strokeWidth="3" strokeLinecap="round"/>
              <line x1="20" y1="38" x2="15" y2="28" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
              <line x1="35" y1="22" x2="32" y2="11" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
              <line x1="50" y1="16" x2="50" y2="5"  stroke="#2d1060" strokeWidth="2.5" strokeLinecap="round"/>
              <line x1="65" y1="22" x2="68" y2="11" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
              <line x1="80" y1="38" x2="85" y2="28" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
              <path d="M8,50 Q29,82 50,85 Q71,82 92,50" fill="none" stroke="#3b1875" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>

          <div className="info-title">
            Aura<span className="info-title-accent">Check</span>
          </div>
          <div className="info-subtitle">AI-powered face & aura analysis</div>

          <div className="info-badge">
            <div className="info-badge-dot" />
            Powered by Deep Learning • VGG16
          </div>

          <div className="info-stats">
            <div className="info-stat">
              <div className="info-stat-val">40+</div>
              <div className="info-stat-label">Attributes</div>
            </div>
            <div className="info-stat-div" />
            <div className="info-stat">
              <div className="info-stat-val">3s</div>
              <div className="info-stat-label">Analysis</div>
            </div>
            <div className="info-stat-div" />
            <div className="info-stat">
              <div className="info-stat-val">3</div>
              <div className="info-stat-label">Modes</div>
            </div>
          </div>

          <button className="info-cta" onClick={() => navigate('/app')}>
            ✨ Check Your Aura
          </button>

          <div className="info-tag">AURACHECK AI v1.0 • VGG16</div>
        </div>

        {/* RIGHT */}
        <div className="info-right">
          <div className="info-card">
            <div className="info-card-title">🔍 What We Analyze</div>
            <div className="info-features">
              {FEATURES.map((f, i) => (
                <div key={i} className="info-feature-chip">
                  <span className="info-chip-icon">{f.icon}</span>
                  <div>
                    <div className="info-chip-label">{f.label}</div>
                    <div className="info-chip-desc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="info-testimonial-card">
            <div className="info-t-label">
              💬 People Are Saying
              {testimonials.length > DEFAULT_TESTIMONIALS.length && (
                <span className="info-t-live"> • Live Reviews</span>
              )}
            </div>
            <div className={`info-t-body ${testimonialAnim ? "t-in" : "t-out"}`}>
              <div className="info-t-score">⭐ {t.score}/10</div>
              <div className="info-t-text">"{t.text}"</div>
              <div className="info-t-user">{t.user}</div>
            </div>
            <div className="info-t-dots">
              {testimonials.map((_, i) => (
                <div
                  key={i}
                  className={`info-t-dot ${i === testimonialIdx ? "active" : ""}`}
                  onClick={() => setIdx(i)}
                />
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}