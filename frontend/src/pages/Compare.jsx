import { useState } from "react"
import axios from "axios"
import "./PageStyles.css"
import "./Compare.css"
import API_URL from "../config"

export default function Compare() {
  const [photo1, setPhoto1]   = useState(null)
  const [photo2, setPhoto2]   = useState(null)
  const [prev1,  setPrev1]    = useState(null)
  const [prev2,  setPrev2]    = useState(null)
  const [res1,   setRes1]     = useState(null)
  const [res2,   setRes2]     = useState(null)
  const [loading, setLoading] = useState(false)

  const handleFile = (file, slot) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    if (slot === 1) { setPhoto1(file); setPrev1(url) }
    else            { setPhoto2(file); setPrev2(url) }
  }

  const analyze = async () => {
    if (!photo1 || !photo2) return
    setLoading(true)
    try {
      const [r1, r2] = await Promise.all([
        axios.post(`${API_URL}/analyze`,
          (() => { const f = new FormData(); f.append("file", photo1); return f })(),
          { headers: { "Content-Type": "multipart/form-data" } }
        ),
        axios.post(`${API_URL}/analyze`,
          (() => { const f = new FormData(); f.append("file", photo2); return f })(),
          { headers: { "Content-Type": "multipart/form-data" } }
        )
      ])
      setRes1(r1.data)
      setRes2(r2.data)
    } catch {
      alert("Analysis failed! Make sure backend is running.")
    } finally {
      setLoading(false)
    }
  }

  const getColor = (score) => {
    if (score >= 8) return "#22c55e"
    if (score >= 6) return "#a855f7"
    if (score >= 4) return "#f59e0b"
    return "#ef4444"
  }

  const winner = res1 && res2
    ? res1.overall_score > res2.overall_score ? 1
    : res2.overall_score > res1.overall_score ? 2
    : 0
    : null

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">📸 Compare</div>
        <h1 className="page-hero-title">Before & After</h1>
        <p className="page-hero-sub">Upload two photos to compare aura scores side by side.</p>
      </div>

      <div className="page-container">
        <div className="compare-grid">
          {[1, 2].map(slot => (
            <div key={slot} className={`compare-slot ${winner === slot ? "winner" : ""}`}>
              <div className="compare-slot-label">
                {winner === slot ? "👑 Winner" : slot === 1 ? "📸 Photo 1" : "📸 Photo 2"}
              </div>
              {(slot === 1 ? prev1 : prev2) ? (
                <img
                  src={slot === 1 ? prev1 : prev2}
                  className="compare-preview"
                  alt={`photo ${slot}`}
                />
              ) : (
                <label className="compare-upload">
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={e => handleFile(e.target.files[0], slot)}
                  />
                  <div className="compare-upload-icon">📁</div>
                  <div className="compare-upload-text">Click to upload</div>
                </label>
              )}

              {(slot === 1 ? res1 : res2) && (
                <div className="compare-results">
                  <div
                    className="compare-score"
                    style={{ color: getColor((slot === 1 ? res1 : res2).overall_score) }}
                  >
                    {(slot === 1 ? res1 : res2).overall_score}/10
                  </div>
                  {Object.entries((slot === 1 ? res1 : res2).features).map(([name, score]) => (
                    <div key={name} className="compare-feature-row">
                      <span className="compare-feature-name">{name}</span>
                      <div className="compare-bar-bg">
                        <div
                          className="compare-bar-fill"
                          style={{ width: `${score * 10}%` }}
                        />
                      </div>
                      <span className="compare-feature-score">{score}</span>
                    </div>
                  ))}
                </div>
              )}

              {(slot === 1 ? prev1 : prev2) && !(slot === 1 ? res1 : res2) && (
                <button
                  className="compare-change"
                  onClick={() => {
                    if (slot === 1) { setPhoto1(null); setPrev1(null) }
                    else            { setPhoto2(null); setPrev2(null) }
                  }}
                >
                  Change Photo
                </button>
              )}
            </div>
          ))}
        </div>

        {photo1 && photo2 && !res1 && (
          <button
            className="compare-analyze-btn"
            onClick={analyze}
            disabled={loading}
          >
            {loading ? "Analyzing both photos..." : "⚡ Compare Both Photos"}
          </button>
        )}

        {winner !== null && (
          <div className="compare-verdict">
            {winner === 0
              ? "🤝 It's a tie! Both photos scored equally!"
              : `🏆 Photo ${winner} wins with a higher aura score!`
            }
          </div>
        )}

        {(res1 || res2) && (
          <button
            className="compare-reset"
            onClick={() => {
              setPhoto1(null); setPhoto2(null)
              setPrev1(null);  setPrev2(null)
              setRes1(null);   setRes2(null)
            }}
          >
            🔄 Compare Again
          </button>
        )}
      </div>
    </div>
  )
}