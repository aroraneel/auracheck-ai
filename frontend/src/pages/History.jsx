import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./PageStyles.css"
import "./History.css"

export default function History() {
  const navigate  = useNavigate()
  const [history, setHistory]   = useState([])
  const [reviews, setReviews]   = useState([])

  useEffect(() => {
    const h = JSON.parse(localStorage.getItem("auracheck_history") || "[]")
    const r = JSON.parse(localStorage.getItem("auracheck_reviews") || "[]")
    setHistory(h)
    setReviews(r)
  }, [])

  const clearHistory = () => {
    localStorage.removeItem("auracheck_history")
    setHistory([])
  }

  const clearReviews = () => {
    localStorage.removeItem("auracheck_reviews")
    setReviews([])
  }

  const getScoreColor = (score) => {
    if (score >= 8) return "#22c55e"
    if (score >= 6) return "#a855f7"
    if (score >= 4) return "#f59e0b"
    return "#ef4444"
  }

  const getScoreLabel = (score) => {
    if (score >= 8) return "Excellent 🔥"
    if (score >= 6) return "Good ✨"
    if (score >= 4) return "Average 😊"
    return "Needs work 💪"
  }

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">📊 History</div>
        <h1 className="page-hero-title">Your Aura Journey</h1>
        <p className="page-hero-sub">Track your analysis history and reviews. All data is stored locally on your device only.</p>
      </div>

      <div className="page-container">

        {/* Analysis History */}
        <div className="history-section-header">
          <div className="section-title">📸 Analysis History</div>
          {history.length > 0 && (
            <button className="clear-btn" onClick={clearHistory}>Clear All</button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">📸</div>
            <h3>No analysis yet</h3>
            <p>Your face analysis results will appear here after you check your aura</p>
            <button className="history-cta" onClick={() => navigate('/app')}>
              ✨ Check Your Aura Now
            </button>
          </div>
        ) : (
          <div className="history-grid">
            {history.map((h, i) => (
              <div key={i} className="history-card">
                <div className="history-card-header">
                  <div className="history-rank">#{i + 1}</div>
                  <div className="history-date">{h.date}</div>
                </div>
                <div className="history-score" style={{ color: getScoreColor(h.score) }}>
                  {h.score}
                  <span className="history-score-unit">/10</span>
                </div>
                <div className="history-score-label" style={{ color: getScoreColor(h.score) }}>
                  {getScoreLabel(h.score)}
                </div>
                {h.name && <div className="history-name">👤 {h.name}</div>}
                {h.gender && <div className="history-gender">{h.gender}</div>}
                {h.features && (
                  <div className="history-features">
                    {Object.entries(h.features).slice(0, 3).map(([name, score]) => (
                      <div key={name} className="history-feature-row">
                        <span className="history-feature-name">{name}</span>
                        <div className="history-bar-bg">
                          <div className="history-bar-fill" style={{ width: `${score * 10}%` }} />
                        </div>
                        <span className="history-feature-score">{score}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Best Score */}
        {history.length > 1 && (
          <div className="history-best">
            <div className="history-best-label">🏆 Your Best Score</div>
            <div className="history-best-score">
              {Math.max(...history.map(h => h.score))}/10
            </div>
            <div className="history-best-sub">Keep going — your aura is evolving!</div>
          </div>
        )}

        {/* Reviews */}
        <div className="history-section-header" style={{ marginTop: 36 }}>
          <div className="section-title">⭐ Your Reviews</div>
          {reviews.length > 0 && (
            <button className="clear-btn" onClick={clearReviews}>Clear All</button>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">⭐</div>
            <h3>No reviews yet</h3>
            <p>After analyzing your face, you can leave a review that appears in "People Are Saying"</p>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map((r, i) => (
              <div key={i} className="review-card">
                <div className="review-card-header">
                  <div className="review-stars">
                    {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                  </div>
                  <div className="review-date">{r.date}</div>
                </div>
                <div className="review-score-badge">Aura Score: {r.score}/10</div>
                {r.text && <p className="review-card-text">"{r.text}"</p>}
                <div className="review-card-user">— {r.name || "Anonymous"}</div>
              </div>
            ))}
          </div>
        )}

        {/* Privacy note */}
        <div className="history-privacy">
          🔒 All data is stored locally in your browser only. Nothing is sent to any server.
          <button className="privacy-clear-all" onClick={() => {
            clearHistory()
            clearReviews()
          }}>
            Clear Everything
          </button>
        </div>

      </div>
    </div>
  )
}