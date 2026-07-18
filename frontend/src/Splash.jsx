import { useState, useEffect } from "react"
import "./Splash.css"

export default function Splash({ onEnter }) {
  const [phase, setPhase] = useState(0)
  const [exploding, setExploding] = useState(false)

  useEffect(() => {
    setTimeout(() => setPhase(1), 300)
  }, [])

  const handleClick = () => {
    if (phase < 1 || exploding) return
    setExploding(true)
    setTimeout(() => onEnter(), 800)
  }

  return (
    <div className={`splash-intro ${exploding ? "exploding" : ""}`} onClick={handleClick}>
      
      {/* Pure black background */}
      <div className="intro-bg" />
      
      {/* Center logo */}
      <div className={`intro-logo ${phase >= 1 ? "visible" : ""} ${exploding ? "logo-explode" : ""}`}>
        <svg width="120" height="120" viewBox="0 0 100 100" fill="none">
          <defs>
            <radialGradient id="irisG2" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#7c3aed"/>
              <stop offset="100%" stopColor="#0d0025"/>
            </radialGradient>
            <clipPath id="sc2">
              <circle cx="50" cy="50" r="22"/>
            </clipPath>
          </defs>
          {/* Aura rings - animated */}
          <ellipse cx="50" cy="50" rx="46" ry="26" fill="none" stroke="#a855f7" strokeWidth="0.5" opacity="0.4">
            <animate attributeName="rx" values="46;50;46" dur="3s" repeatCount="indefinite"/>
            <animate attributeName="ry" values="26;30;26" dur="3s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="3s" repeatCount="indefinite"/>
          </ellipse>
          <ellipse cx="50" cy="50" rx="38" ry="20" fill="none" stroke="#ec4899" strokeWidth="0.5" opacity="0.3">
            <animate attributeName="rx" values="38;42;38" dur="4s" repeatCount="indefinite"/>
            <animate attributeName="ry" values="20;24;20" dur="4s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.3;0.08;0.3" dur="4s" repeatCount="indefinite"/>
          </ellipse>
          {/* Sclera */}
          <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
          {/* Iris */}
          <circle cx="50" cy="50" r="22" fill="url(#irisG2)"/>
          <circle cx="50" cy="50" r="22" fill="none" stroke="#a855f7" strokeWidth="1.5"/>
          <circle cx="50" cy="50" r="16" fill="none" stroke="#7c3aed" strokeWidth="0.8" opacity="0.6"/>
          {/* Galaxy */}
          <circle cx="43" cy="45" r="10" fill="#6d28d9" opacity="0.5" clipPath="url(#sc2)"/>
          <circle cx="57" cy="55" r="8" fill="#ec4899" opacity="0.3" clipPath="url(#sc2)"/>
          {/* Pupil */}
          <circle cx="50" cy="50" r="9" fill="#04000f">
            <animate attributeName="r" values="9;7;9" dur="5s" repeatCount="indefinite"/>
          </circle>
          {/* Shine */}
          <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
          <circle cx="44" cy="55" r="1.5" fill="white" opacity="0.4"/>
          {/* Upper lid */}
          <path d="M8,50 Q29,18 50,15 Q71,18 92,50" fill="none" stroke="#2d1060" strokeWidth="3" strokeLinecap="round"/>
          {/* Lashes */}
          <line x1="20" y1="38" x2="15" y2="28" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
          <line x1="35" y1="22" x2="32" y2="11" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
          <line x1="50" y1="16" x2="50" y2="5" stroke="#2d1060" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="65" y1="22" x2="68" y2="11" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
          <line x1="80" y1="38" x2="85" y2="28" stroke="#2d1060" strokeWidth="2" strokeLinecap="round"/>
          {/* Lower lid */}
          <path d="M8,50 Q29,82 50,85 Q71,82 92,50" fill="none" stroke="#3b1875" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>

      {/* Tap hint */}
      <div className={`intro-hint ${phase >= 1 ? "visible" : ""}`}>
        tap anywhere to begin
      </div>

    </div>
  )
}