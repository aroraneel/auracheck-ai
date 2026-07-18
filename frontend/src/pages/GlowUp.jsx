import { useState, useEffect } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import "./PageStyles.css"
import "./GlowUp.css"

export default function GlowUp() {
  const [data, setData] = useState([])

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("auracheck_history") || "[]")
    // Reverse so oldest first for chart
    const chartData = [...history].reverse().map((h, i) => ({
      session:      `Session ${i + 1}`,
      date:         h.date,
      overall:      h.score,
      ...h.features
    }))
    setData(chartData)
  }, [])

  const improvement = data.length >= 2
    ? (data[data.length - 1].overall - data[0].overall).toFixed(2)
    : null

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">📈 Glow-up Tracker</div>
        <h1 className="page-hero-title">Your Aura Journey</h1>
        <p className="page-hero-sub">Track your score improvements over time. Analyze regularly to see your glow-up!</p>
      </div>

      <div className="page-container">

        {data.length < 2 ? (
          <div className="history-empty">
            <div className="history-empty-icon">📈</div>
            <h3>Need at least 2 sessions</h3>
            <p>Analyze your face multiple times to track your improvement over time!</p>
          </div>
        ) : (
          <>
            {/* Improvement badge */}
            {improvement !== null && (
              <div className={`glowup-badge ${improvement > 0 ? "positive" : improvement < 0 ? "negative" : "neutral"}`}>
                {improvement > 0
                  ? `🔥 You've improved by +${improvement} points since your first session!`
                  : improvement < 0
                  ? `💪 Your score changed by ${improvement}. Keep working on those tips!`
                  : `🎯 Your score is consistent across sessions!`
                }
              </div>
            )}

            {/* Overall score chart */}
            <div className="section-title">📊 Overall Score Over Time</div>
            <div className="glowup-chart-card">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                  <XAxis dataKey="session" stroke="rgba(255,255,255,0.3)" fontSize={11}/>
                  <YAxis domain={[0,10]} stroke="rgba(255,255,255,0.3)" fontSize={11}/>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(15,8,40,0.95)",
                      border: "1px solid rgba(168,85,247,0.3)",
                      borderRadius: "12px",
                      color: "white"
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="overall"
                    stroke="#a855f7"
                    strokeWidth={3}
                    dot={{ fill: "#a855f7", r: 5 }}
                    activeDot={{ r: 7 }}
                    name="Overall Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Feature scores chart */}
            <div className="section-title">🔍 Feature Trends</div>
            <div className="glowup-chart-card">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                  <XAxis dataKey="session" stroke="rgba(255,255,255,0.3)" fontSize={11}/>
                  <YAxis domain={[0,10]} stroke="rgba(255,255,255,0.3)" fontSize={11}/>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(15,8,40,0.95)",
                      border: "1px solid rgba(168,85,247,0.3)",
                      borderRadius: "12px",
                      color: "white"
                    }}
                  />
                  <Legend wrapperStyle={{ color: "rgba(255,255,255,0.6)", fontSize: "11px" }}/>
                  <Line type="monotone" dataKey="Eyes"       stroke="#60a5fa" strokeWidth={2} dot={false} name="Eyes"/>
                  <Line type="monotone" dataKey="Jawline"    stroke="#ec4899" strokeWidth={2} dot={false} name="Jawline"/>
                  <Line type="monotone" dataKey="Skin"       stroke="#34d399" strokeWidth={2} dot={false} name="Skin"/>
                  <Line type="monotone" dataKey="Symmetry"   stroke="#ffd700" strokeWidth={2} dot={false} name="Symmetry"/>
                  <Line type="monotone" dataKey="Smile"      stroke="#f472b6" strokeWidth={2} dot={false} name="Smile"/>
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Sessions table */}
            <div className="section-title">📋 Session History</div>
            <div className="glowup-table">
              <div className="glowup-table-header">
                <span>Session</span>
                <span>Date</span>
                <span>Score</span>
                <span>Change</span>
              </div>
              {data.map((d, i) => {
                const change = i > 0 ? (d.overall - data[i-1].overall).toFixed(1) : null
                return (
                  <div key={i} className="glowup-table-row">
                    <span className="glowup-session">{d.session}</span>
                    <span className="glowup-date">{d.date}</span>
                    <span className="glowup-score" style={{
                      color: d.overall >= 8 ? "#22c55e" : d.overall >= 6 ? "#a855f7" : "#f59e0b"
                    }}>
                      {d.overall}/10
                    </span>
                    <span className={`glowup-change ${change > 0 ? "up" : change < 0 ? "down" : ""}`}>
                      {change === null ? "—" : change > 0 ? `↑ +${change}` : change < 0 ? `↓ ${change}` : "→ 0"}
                    </span>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}