import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./PageStyles.css"
import "./Leaderboard.css"

export default function Leaderboard() {
  const navigate = useNavigate()
  const [board, setBoard]   = useState([])
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("auracheck_leaderboard") || "[]")
    setBoard(data)
  }, [])

  const getMedal = (i) => {
    if (i === 0) return "🥇"
    if (i === 1) return "🥈"
    if (i === 2) return "🥉"
    return `#${i + 1}`
  }

  const getColor = (score) => {
    if (score >= 8) return "#22c55e"
    if (score >= 6) return "#a855f7"
    if (score >= 4) return "#f59e0b"
    return "#ef4444"
  }

  const filtered = filter === "all"
    ? board
    : board.filter(b => b.gender?.toLowerCase() === filter)

  const sorted = [...filtered].sort((a, b) => b.score - a.score).slice(0, 20)

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">🏆 Leaderboard</div>
        <h1 className="page-hero-title">Top Aura Scores</h1>
        <p className="page-hero-sub">Anonymous rankings of the highest aura scores. All data stored locally.</p>
      </div>

      <div className="page-container">
        {/* Filter */}
        <div className="lb-filters">
          {["all","male","female"].map(f => (
            <button
              key={f}
              className={`lb-filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "🌍 All" : f === "male" ? "👨 Male" : "👩 Female"}
            </button>
          ))}
        </div>

        {sorted.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">🏆</div>
            <h3>No scores yet</h3>
            <p>Check your aura to appear on the leaderboard!</p>
            <button className="history-cta" onClick={() => navigate('/app')}>
              ✨ Check Your Aura
            </button>
          </div>
        ) : (
          <div className="lb-list">
            {sorted.map((entry, i) => (
              <div key={i} className={`lb-card ${i < 3 ? "top3" : ""}`}>
                <div className="lb-rank">{getMedal(i)}</div>
                <div className="lb-info">
                  <div className="lb-name">{entry.name || "Anonymous"}</div>
                  <div className="lb-meta">
                    {entry.gender && <span className="lb-gender">{entry.gender}</span>}
                    <span className="lb-date">{entry.date}</span>
                  </div>
                  <div className="lb-features">
                    {entry.features && Object.entries(entry.features).slice(0, 3).map(([k, v]) => (
                      <span key={k} className="lb-feat">{k}: {v}/10</span>
                    ))}
                  </div>
                </div>
                <div className="lb-score" style={{ color: getColor(entry.score) }}>
                  {entry.score}
                  <span className="lb-score-unit">/10</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="lb-privacy">
          🔒 All scores are stored locally on your device only — completely anonymous.
        </div>
      </div>
    </div>
  )
}