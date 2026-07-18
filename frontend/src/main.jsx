import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import About from './pages/About.jsx'
import Terms from './pages/Terms.jsx'
import Privacy from './pages/Privacy.jsx'
import Navbar from './components/Navbar.jsx'
import Splash from './Splash.jsx'
import InfoPage from './InfoPage.jsx'
import History from './pages/History.jsx'
import Leaderboard from './pages/Leaderboard.jsx'
import Compare     from './pages/Compare.jsx'
import GlowUp      from './pages/GlowUp.jsx'

function Root() {
  const [screen, setScreen] = useState('splash')

  if (screen === 'splash') {
    return <Splash onEnter={() => setScreen('main')} />
  }

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"        element={<InfoPage onEnter={() => {}} />} />
        <Route path="/app"     element={<App />}                          />
        <Route path="/about"   element={<About />}                        />
        <Route path="/terms"   element={<Terms />}                        />
        <Route path="/privacy" element={<Privacy />}                      />
        <Route path="/history" element={<History />}                      />
        <Route path="/leaderboard" element={<Leaderboard />}              />
        <Route path="/compare"     element={<Compare />}                  />
        <Route path="/glowup"      element={<GlowUp />}                   />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
)