import { Link, useLocation } from "react-router-dom"
import "./Navbar.css"

export default function Navbar() {
  const location = useLocation()
  

  const links = [
    { path: "/",           label: "Home"       },
    { path: "/app",        label: "Check Aura" },
    { path: "/compare",    label: "Compare"    },
    { path: "/glowup",     label: "Glow-up"    },
    { path: "/leaderboard",label: "Leaderboard"},
    { path: "/history",    label: "History"    },
    { path: "/about",      label: "About"      },
    { path: "/terms",      label: "Terms"      },
    { path: "/privacy",    label: "Privacy"    },
  ]

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <div className="nav-logo">
          <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
            <defs>
              <radialGradient id="irisNB" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#0d0025" />
              </radialGradient>

              <clipPath id="scNB">
                <circle cx="50" cy="50" r="22" />
              </clipPath>
            </defs>

            <path
              d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z"
              fill="#ddd5f0"
            />

            <circle cx="50" cy="50" r="22" fill="url(#irisNB)" />
            <circle
              cx="50"
              cy="50"
              r="22"
              fill="none"
              stroke="#a855f7"
              strokeWidth="1.5"
            />

            <circle
              cx="43"
              cy="45"
              r="10"
              fill="#6d28d9"
              opacity="0.5"
              clipPath="url(#scNB)"
            />

            <circle cx="50" cy="50" r="9" fill="#04000f" />

            <ellipse
              cx="55"
              cy="44"
              rx="4"
              ry="3"
              fill="white"
              opacity="0.9"
              transform="rotate(-20 55 44)"
            />

            <path
              d="M8,50 Q29,18 50,15 Q71,18 92,50"
              fill="none"
              stroke="#2d1060"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <line
              x1="50"
              y1="16"
              x2="50"
              y2="5"
              stroke="#2d1060"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M8,50 Q29,82 50,85 Q71,82 92,50"
              fill="none"
              stroke="#3b1875"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <span>
          Aura<span className="nav-accent">Check</span>
        </span>
      </Link>

      <div className="nav-links">
        {links.map((l) => (
          <Link
            key={l.path}
            to={l.path}
            className={`nav-link ${
              location.pathname === l.path ? "active" : ""
            }`}
          >
            {l.label}
          </Link>
        ))}
        
      </div>
    </nav>
  )
}