import { useState, useRef, useEffect } from "react"
import "./Chatbot.css"
import API_URL from "../config"

const QUICK_QUESTIONS = [
  "How to improve my jawline?",
  "Best skincare routine?",
  "What does my score mean?",
  "How to look more attractive?",
  "Beard grooming tips?",
  "How to get better skin?",
]

const SYSTEM_CONTEXT = (results) => {
  if (!results) return ""
  return `\n\nUser's current AuraCheck results: Overall Score: ${results.overall_score}/10, Attractiveness: ${results.attractiveness}/10, Symmetry: ${results.symmetry}/10, Age Group: ${results.age_group}. Best feature: ${Object.entries(results.features).sort((a,b)=>b[1]-a[1])[0][0]}. Worst feature: ${Object.entries(results.features).sort((a,b)=>a[1]-b[1])[0][0]}. Use these to give personalized advice when relevant.`
}

export default function Chatbot({ results }) {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([
    {
      role:    "assistant",
      content: "Hey! 👋 I'm AuraBot — your personal AI beauty & grooming advisor! Ask me anything about skincare, grooming, hair, or what your AuraCheck scores mean. I'm powered by Claude AI! ✨"
    }
  ])
  const [input, setInput]   = useState("")
  const [loading, setLoading] = useState(false)
  const [showQuick, setShowQuick] = useState(true)
  const [error, setError]   = useState("")
  const bottomRef           = useRef()

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
      }, 100)
    }
  }, [messages, open])

  const sendMessage = async (text) => {
    const userText = text || input.trim()
    if (!userText || loading) return

    setError("")
    setShowQuick(false)
    setInput("")

    const userMsg    = { role: "user", content: userText }
    const newHistory = [...messages, userMsg]
    setMessages(newHistory)
    setLoading(true)

    try {
      // Only send user/assistant messages (not system)
      const apiMessages = newHistory
        .filter(m => m.role === "user" || m.role === "assistant")
        .map(m => ({ role: m.role, content: m.content }))

      const response = await fetch(`${API_URL}/chat`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          messages: apiMessages,
          context:  SYSTEM_CONTEXT(results)
        })
      })

      if (!response.ok) throw new Error(`Server error: ${response.status}`)

      const data  = await response.json()
      const reply = data.reply || "Sorry, I couldn't process that. Try again!"

      setMessages(prev => [...prev, { role: "assistant", content: reply }])
    } catch (err) {
      if (err.message.includes("fetch")) {
        setError("Backend not running! Start it with: python -m uvicorn backend.main:app --reload")
      } else {
        setError(err.message || "Something went wrong. Try again!")
      }
      // Remove the user message if failed
      setMessages(prev => prev.slice(0, -1))
      setShowQuick(messages.length <= 1)
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      role:    "assistant",
      content: "Chat cleared! Ask me anything about skincare, grooming or your AuraCheck results! 😊"
    }])
    setShowQuick(true)
    setError("")
  }

  return (
    <>
      {/* FAB Button */}
      <button
        className={`chat-fab ${open ? "open" : ""}`}
        onClick={() => setOpen(!open)}
        title="AuraBot — AI Beauty Advisor"
      >
        {open ? (
          <span style={{fontSize:"1.1rem"}}>✕</span>
        ) : (
          <>
            <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
              <circle cx="50" cy="50" r="22" fill="#4c0d8f"/>
              <circle cx="50" cy="50" r="9" fill="#04000f"/>
              <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50" fill="none" stroke="#2d1060" strokeWidth="3" strokeLinecap="round"/>
              <path d="M8,50 Q29,82 50,85 Q71,82 92,50" fill="none" stroke="#3b1875" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="chat-fab-label">AuraBot</span>
          </>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="chatbot-window">

          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-avatar">
              <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
                <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
                <circle cx="50" cy="50" r="22" fill="#4c0d8f"/>
                <circle cx="50" cy="50" r="9" fill="#04000f"/>
                <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
                <path d="M8,50 Q29,18 50,15 Q71,18 92,50" fill="none" stroke="#2d1060" strokeWidth="3" strokeLinecap="round"/>
                <path d="M8,50 Q29,82 50,85 Q71,82 92,50" fill="none" stroke="#3b1875" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="chatbot-header-info">
              <div className="chatbot-name">AuraBot</div>
              <div className="chatbot-status">● AI Beauty Advisor</div>
            </div>
            <button className="chatbot-clear" onClick={clearChat} title="Clear chat">🗑️</button>
            <button className="chatbot-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Results context bar */}
          {results && (
            <div className="chatbot-context">
              📊 Score: {results.overall_score}/10 • Best: {Object.entries(results.features).sort((a,b)=>b[1]-a[1])[0][0]}
            </div>
          )}

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-message ${m.role}`}>
                {m.role === "assistant" && (
                  <div className="chat-avatar">
                    <svg width="14" height="14" viewBox="0 0 100 100" fill="none">
                      <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
                      <circle cx="50" cy="50" r="22" fill="#4c0d8f"/>
                      <circle cx="50" cy="50" r="9" fill="#04000f"/>
                      <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
                    </svg>
                  </div>
                )}
                <div className="chat-bubble">{m.content}</div>
              </div>
            ))}

            {/* Quick questions */}
            {showQuick && (
              <div className="quick-questions">
                <div className="quick-label">Try asking:</div>
                {QUICK_QUESTIONS.map((q, i) => (
                  <button
                    key={i}
                    className="quick-q"
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="chat-message assistant">
                <div className="chat-avatar">
                  <svg width="14" height="14" viewBox="0 0 100 100" fill="none">
                    <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
                    <circle cx="50" cy="50" r="22" fill="#4c0d8f"/>
                    <circle cx="50" cy="50" r="9" fill="#04000f"/>
                  </svg>
                </div>
                <div className="chat-bubble typing">
                  <span/><span/><span/>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="chat-error">⚠️ {error}</div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="chatbot-input-row">
            <textarea
              className="chatbot-input"
              placeholder="Ask AuraBot anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
              disabled={loading}
            />
            <button
              className="chatbot-send"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              ➤
            </button>
          </div>
          <div className="chatbot-footer">Powered by Groq AI • Beauty & Grooming Advisor</div>
        </div>
      )}
    </>
  )
}