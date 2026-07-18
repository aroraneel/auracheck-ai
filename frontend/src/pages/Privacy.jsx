import "./PageStyles.css"

const SECTIONS = [
  {
    icon: "📸",
    title: "Photos & Images",
    content: "Photos you upload or capture are sent to our local server solely for AI analysis. They are processed immediately and permanently deleted after results are generated. We do not store, log or retain any images."
  },
  {
    icon: "📊",
    title: "Analysis Results",
    content: "Your analysis results (scores, breakdowns) are displayed to you in the browser only. If you use the History feature, results are stored locally in your browser's storage and never sent to any server."
  },
  {
    icon: "🍪",
    title: "Cookies & Tracking",
    content: "AuraCheck does not use cookies, tracking pixels, analytics tools or any third-party tracking services. We do not monitor your usage, collect behavioral data or build user profiles."
  },
  {
    icon: "🤝",
    title: "Third Parties",
    content: "We do not sell, share or transfer any data to third parties. AuraCheck runs locally on your device — your photos never leave your network to any external cloud service."
  },
  {
    icon: "👤",
    title: "No Account Required",
    content: "AuraCheck requires no account, registration, email or personal information to use. You are completely anonymous when using our service."
  },
  {
    icon: "🔒",
    title: "Data Security",
    content: "All communication between your browser and the AuraCheck server happens locally on your network. No data is transmitted over the public internet to external servers."
  },
  {
    icon: "👶",
    title: "Children's Privacy",
    content: "AuraCheck is not intended for users under 18. We do not knowingly collect data from minors. If you believe a minor has used our service, please contact us immediately."
  },
  {
  icon: "🤖",
  title: "Chatbot & Third Party AI",
  content: "AuraBot uses Groq AI (third party) to process your messages. Your chat messages are sent to Groq's servers for processing and are subject to Groq's privacy policy at groq.com/privacy. We do not log, store or review any chatbot conversations on our end."
  },
]

export default function Privacy() {
  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-badge">🔒 Privacy</div>
        <h1 className="page-hero-title">Privacy Policy</h1>
        <p className="page-hero-sub">Your privacy matters. AuraCheck is designed with a privacy-first approach — no accounts, no tracking, no data storage.</p>
        <div className="page-hero-date">Last updated: July 2026</div>
      </div>

      <div className="page-container">
        <div className="privacy-highlight">
          <div className="privacy-highlight-items">
            <div className="privacy-item">✅ No photos stored</div>
            <div className="privacy-item">✅ No accounts needed</div>
            <div className="privacy-item">✅ No tracking</div>
            <div className="privacy-item">✅ No third parties</div>
            <div className="privacy-item">✅ Runs locally</div>
          </div>
        </div>

        <div className="legal-sections">
          {SECTIONS.map((s, i) => (
            <div key={i} className="legal-section">
              <div className="legal-section-header">
                <span className="legal-icon">{s.icon}</span>
                <h3>{s.title}</h3>
              </div>
              <p>{s.content}</p>
            </div>
          ))}
        </div>

        <div className="legal-contact">
          <p>Privacy concerns or questions?</p>
          <a href="mailto:aroraneel604@gmail.com" className="legal-contact-link">
            aroraneel604@gmail.com
          </a>
        </div>
      </div>
    </div>
  )
}