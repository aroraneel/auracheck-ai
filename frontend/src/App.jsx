import { useState, useRef, useEffect } from "react"
import axios from "axios"
import "./App.css"
import { generatePremiumPDF } from "./utils/generatePDF"
import Chatbot from "./components/Chatbot"
import API_URL from "./config"

export default function App() {
  const [step, setStep]         = useState(1)
  const [tab, setTab]           = useState("upload")
  const [image, setImage]       = useState(null)
  const [preview, setPreview]   = useState(null)
  const [loading, setLoading]   = useState(false)
  const [results, setResults]   = useState(null)
  const [error, setError]       = useState(null)
  const [dragging, setDragging] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)
  const [activeMode, setActiveMode] = useState("compliment")

  // Age gate + user info
  const [ageConfirmed, setAgeConfirmed]   = useState(false)
  const [showAgeGate, setShowAgeGate]     = useState(true)
  const [showUserForm, setShowUserForm]   = useState(false)
  const [userName, setUserName]           = useState("")
  const [userGender, setUserGender]       = useState("")

  // Review
  const [showReview, setShowReview]       = useState(false)
  const [reviewRating, setReviewRating]   = useState(0)
  const [reviewText, setReviewText]       = useState("")
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  const fileRef   = useRef()
  const videoRef  = useRef()
  const streamRef = useRef()
  const canvasRef = useRef()

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      streamRef.current = stream
      videoRef.current.srcObject = stream
      setCameraOn(true)
    } catch {
      alert("Could not access camera.")
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCameraOn(false)
  }

  const capturePhoto = () => {
    const canvas = canvasRef.current
    const video  = videoRef.current
    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext("2d").drawImage(video, 0, 0)
    canvas.toBlob((blob) => {
      const file = new File([blob], "capture.jpg", { type: "image/jpeg" })
      setImage(file)
      setPreview(URL.createObjectURL(blob))
      stopCamera()
      setStep(2)
    }, "image/jpeg")
  }

  const handleFile = (file) => {
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResults(null)
    setError(null)
    setStep(2)
  }

  const handleAnalyze = async () => {
    if (!image) return
    setLoading(true)
    setError(null)  
    const formData = new FormData()
    formData.append("file", image)
    formData.append("gender", userGender) // ← add this line
    try {
      const res = await axios.post(
        `${API_URL}/analyze`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      )
      // rest stays same
      setResults(res.data)
      setStep(3)


      // Save to history
      const history = JSON.parse(localStorage.getItem("auracheck_history") || "[]")
      history.unshift({
        date: new Date().toLocaleDateString(),
        score: res.data.overall_score,
        name: userName,
        gender: userGender,
        features: res.data.features,
      })

      // Save to leaderboard
      const board = JSON.parse(localStorage.getItem("auracheck_leaderboard") || "[]")
      board.push({
        name:     userName || "Anonymous",
        gender:   userGender,
        score:    res.data.overall_score,
        features: res.data.features,
        date:     new Date().toLocaleDateString()
      })
      localStorage.setItem("auracheck_leaderboard", JSON.stringify(board))

      localStorage.setItem("auracheck_history", JSON.stringify(history.slice(0, 5)))
    } catch {
      setError("Analysis failed! Make sure the backend is running.")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setImage(null)
    setPreview(null)
    setResults(null)
    setError(null)
    setStep(1)
    setShowReview(false)
    setReviewSubmitted(false)
    setReviewRating(0)
    setReviewText("")
    stopCamera()
  }

  const handleReviewSubmit = () => {
    const reviews = JSON.parse(localStorage.getItem("auracheck_reviews") || "[]")
    reviews.unshift({
      name: userName || "Anonymous",
      score: results.overall_score,
      rating: reviewRating,
      text: reviewText,
      date: new Date().toLocaleDateString()
    })
    localStorage.setItem("auracheck_reviews", JSON.stringify(reviews.slice(0, 20)))
    setReviewSubmitted(true)
  }

  const getTagline = (score) => {
    const s = parseFloat(score)
    if (s >= 10.0) return { line: "Perfect. The Algorithm Bows.", sub: "A score that defies statistics." }
    if (s >= 9.9) return { line: "Virtually Flawless.", sub: "The AI ran out of things to analyze." }
    if (s >= 9.8) return { line: "Statistically Exceptional.", sub: "99th percentile. No debate." }
    if (s >= 9.7) return { line: "Rare. Genuinely Rare.", sub: "Features like this don't come easy." }
    if (s >= 9.6) return { line: "The AI Is Impressed.", sub: "And the AI is hard to impress." }
    if (s >= 9.5) return { line: "Dangerously Attractive.", sub: "Should come with a warning label." }
    if (s >= 9.4) return { line: "Top 1%. You Know It.", sub: "The mirror doesn't lie. Neither does the AI." }
    if (s >= 9.3) return { line: "Objectively Stunning.", sub: "Science confirms what everyone already noticed." }
    if (s >= 9.2) return { line: "Elite Features. Elite Aura.", sub: "Genetic lottery winner." }
    if (s >= 9.1) return { line: "Almost Perfect. Almost.", sub: "The 0.9 gap just makes you interesting." }
    if (s >= 9.0) return { line: "Elite Tier. Undeniable.", sub: "Attraction level: unfair to others." }
    if (s >= 8.9) return { line: "Exceptional. Full Stop.", sub: "Not many people score this high." }
    if (s >= 8.8) return { line: "Genuinely Striking.", sub: "The kind of face people remember." }
    if (s >= 8.7) return { line: "Premium Tier Features.", sub: "Everything is working in your favor." }
    if (s >= 8.6) return { line: "Hard To Ignore.", sub: "Your presence commands attention." }
    if (s >= 8.5) return { line: "The AI Is A Fan.", sub: "Rare features, rarer confidence." }
    if (s >= 8.4) return { line: "Above And Beyond.", sub: "You set the standard, not follow it." }
    if (s >= 8.3) return { line: "Strong In Every Category.", sub: "Consistent excellence across the board." }
    if (s >= 8.2) return { line: "Legitimately Attractive.", sub: "No filter needed. Ever." }
    if (s >= 8.1) return { line: "Top Shelf.", sub: "The kind of score people screenshot." }
    if (s >= 8.0) return { line: "Top Tier. No Debate.", sub: "Rare features. Rarer energy." }
    if (s >= 7.9) return { line: "You Have It.", sub: "Whatever 'it' is — you have it." }
    if (s >= 7.8) return { line: "Very Good Looking.", sub: "Don't undersell yourself." }
    if (s >= 7.7) return { line: "Strong Presence.", sub: "Your features speak before you do." }
    if (s >= 7.6) return { line: "Built Different.", sub: "Above average in all the right ways." }
    if (s >= 7.5) return { line: "Genuinely Stunning. Own It.", sub: "Above average in every way that matters." }
    if (s >= 7.4) return { line: "High Value Aura.", sub: "The numbers back up the confidence." }
    if (s >= 7.3) return { line: "Main Character Energy.", sub: "You belong at the center of the frame." }
    if (s >= 7.2) return { line: "Turning Heads.", sub: "The AI noticed. So does everyone else." }
    if (s >= 7.1) return { line: "Solid. Really Solid.", sub: "Way more going for you than you think." }
    if (s >= 7.0) return { line: "Strong Aura. Strong Features.", sub: "You've got what most people are working toward." }
    if (s >= 6.9) return { line: "Better Than Most.", sub: "Top third of all scores analyzed." }
    if (s >= 6.8) return { line: "Notable Features.", sub: "More than one thing standing out here." }
    if (s >= 6.7) return { line: "Good Looking. Genuinely.", sub: "Not average. Don't settle for average." }
    if (s >= 6.6) return { line: "Above The Curve.", sub: "Most people would trade scores with you." }
    if (s >= 6.5) return { line: "Naturally Strong. Consistently You.", sub: "Great foundation — small habits make it exceptional." }
    if (s >= 6.4) return { line: "Real Potential Here.", sub: "The bones are great. Build on them." }
    if (s >= 6.3) return { line: "Quietly Attractive.", sub: "The kind of face that grows on you." }
    if (s >= 6.2) return { line: "More Than Meets The Eye.", sub: "The full picture is better than the score." }
    if (s >= 6.1) return { line: "Good Foundation.", sub: "Everything to build on, nothing to tear down." }
    if (s >= 6.0) return { line: "Above Average. Keep Going.", sub: "You're already ahead of most. Big results incoming." }
    if (s >= 5.9) return { line: "Solid Ground.", sub: "Above average and climbing." }
    if (s >= 5.8) return { line: "Underrated.", sub: "The score doesn't fully capture the energy." }
    if (s >= 5.7) return { line: "Hidden Potential.", sub: "A few tweaks away from great." }
    if (s >= 5.6) return { line: "Working With Good Material.", sub: "The glow-up is closer than you think." }
    if (s >= 5.5) return { line: "Good Bones. Great Potential.", sub: "The glow-up is real — you're halfway there." }
    if (s >= 5.4) return { line: "More To Unlock.", sub: "The surface is just the beginning." }
    if (s >= 5.3) return { line: "Consistency Is Key.", sub: "Small daily habits will transform this score." }
    if (s >= 5.2) return { line: "Right In The Middle.", sub: "Exactly where growth begins." }
    if (s >= 5.1) return { line: "Building Momentum.", sub: "The trajectory matters more than the number." }
    if (s >= 5.0) return { line: "Solid. More Than You Think.", sub: "Consistency will take you further than genetics." }
    if (s >= 4.9) return { line: "Halfway There.", sub: "The second half is easier than the first." }
    if (s >= 4.8) return { line: "The Work Starts Here.", sub: "Every transformation has a starting line." }
    if (s >= 4.7) return { line: "Room To Grow.", sub: "Which means room to surprise everyone." }
    if (s >= 4.6) return { line: "Average Is A Launchpad.", sub: "Not a destination." }
    if (s >= 4.5) return { line: "Work In Progress. That's Okay.", sub: "Every legend started somewhere." }
    if (s >= 4.4) return { line: "The Glow-Up Begins.", sub: "Check the grooming tips. They're your cheat code." }
    if (s >= 4.3) return { line: "Potential: High.", sub: "Score: improving. You: evolving." }
    if (s >= 4.2) return { line: "The Foundation Is There.", sub: "Time to build on it." }
    if (s >= 4.1) return { line: "Invest In Yourself.", sub: "The returns compound daily." }
    if (s >= 4.0) return { line: "Average Today. Exceptional Tomorrow.", sub: "The grooming tips are your cheat code." }
    if (s >= 3.9) return { line: "Unfinished Business.", sub: "The best version of you is ahead." }
    if (s >= 3.8) return { line: "Raw Material.", sub: "Good things take time. Start now." }
    if (s >= 3.7) return { line: "The Comeback Story Starts Here.", sub: "Every great one has a humble chapter." }
    if (s >= 3.6) return { line: "Below Average. Above Giving Up.", sub: "Mindset beats genetics every time." }
    if (s >= 3.5) return { line: "Rough Diamond. Needs Polishing.", sub: "The potential is there — unlock it." }
    if (s >= 3.4) return { line: "Needs Work. Worth It.", sub: "You showed up. That's the first step." }
    if (s >= 3.3) return { line: "The Underdog Story.", sub: "Everyone loves a comeback." }
    if (s >= 3.2) return { line: "Starting From Real.", sub: "Honesty is the first step to growth." }
    if (s >= 3.1) return { line: "Low Score. High Ceiling.", sub: "The gap between now and your best is your opportunity." }
    if (s >= 3.0) return { line: "Building Phase. Stay Consistent.", sub: "Character beats cheekbones. But let's work on both." }
    if (s >= 2.9) return { line: "The Long Game.", sub: "Those who start low often go the highest." }
    if (s >= 2.8) return { line: "Grit Over Genetics.", sub: "Discipline transforms everything." }
    if (s >= 2.7) return { line: "Motivation Level: Unlocked.", sub: "Use this score as fuel." }
    if (s >= 2.6) return { line: "Everyone Starts Somewhere.", sub: "Yours starts here." }
    if (s >= 2.5) return { line: "The Underdog Arc Begins.", sub: "Low score, high ceiling. Let's go." }
    if (s >= 2.4) return { line: "Rock Bottom Has WiFi.", sub: "You can still access the grooming tips." }
    if (s >= 2.3) return { line: "Only Way Is Up.", sub: "Statistically and aesthetically." }
    if (s >= 2.2) return { line: "The Journey Of A Thousand Miles.", sub: "Starts with one skincare routine." }
    if (s >= 2.1) return { line: "Historic Glow-Up Loading.", sub: "ETA: 90 days of consistency." }
    if (s >= 2.0) return { line: "Humble Beginnings. Historic Endings.", sub: "The glow-up story starts here." }
    if (s >= 1.9) return { line: "Chapter One.", sub: "Every story has one. This is yours." }
    if (s >= 1.8) return { line: "Plot Twist Incoming.", sub: "The protagonist always starts rough." }
    if (s >= 1.7) return { line: "Transformation Pending.", sub: "The algorithm believes in second chances." }
    if (s >= 1.6) return { line: "The Potential Is Real.", sub: "The score just hasn't caught up yet." }
    if (s >= 1.5) return { line: "Rock Bottom Has Good Lighting.", sub: "Nowhere to go but up from here." }
    if (s >= 1.4) return { line: "The AI Is Rooting For You.", sub: "Genuinely. Check those grooming tips." }
    if (s >= 1.3) return { line: "Rare Starter Energy.", sub: "The lowest scores have the biggest glow-ups." }
    if (s >= 1.2) return { line: "The Origin Story.", sub: "Every legend has one." }
    if (s >= 1.1) return { line: "Day One.", sub: "The most important day of any journey." }
    if (s >= 1.0) return { line: "The Journey Starts Now.", sub: "Every great transformation needs a starting point." }
    return { line: "Unique. One Of A Kind.", sub: "Beauty is subjective. Confidence is not." }
  }

  const getCleanLines = (text, max) => {
    return text
      .replace(/[^\x20-\x7E\n]/g, "")  // remove non-ASCII
      .replace(/\*+/g, "")              // remove asterisks
      .replace(/#+/g, "")               // remove hashes
      .split(/[\n]/)
      .map(l => l.trim())
      .filter(l => l.length > 8)
      .slice(0, max)
  }

const handleDownload = async () => {
  const W = 1400, H = 800
  const canvas = document.createElement("canvas")
  canvas.width  = W * 2
  canvas.height = H * 2
  const ctx = canvas.getContext("2d")
  ctx.scale(2, 2)

  const tagline = getTagline(results.overall_score)

  // Clean text helper — removes ALL non-printable chars
  const clean = (s) => String(s || "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim()

  // Get 2-3 clean summary lines
  const getSummaryLines = (text, maxLines) => {
    const cleaned = clean(text)
    const sentences = cleaned
      .split(/[.!?]/)
      .map(s => s.trim())
      .filter(s => s.length > 10 && !s.includes("Score:") && !s.includes("/10") && s.length < 80)
    return sentences.slice(0, maxLines)
  }

  // Helpers
  const fillRR = (x,y,w,h,r,color) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill()
  }
  const strokeRR = (x,y,w,h,r,color,lw=1) => {
    ctx.strokeStyle = color; ctx.lineWidth = lw
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.stroke()
  }

  // ── BACKGROUND ──
  ctx.fillStyle = "#070314"
  ctx.fillRect(0, 0, W, H)

  // Dot grid
  ctx.fillStyle = "rgba(168,85,247,0.05)"
  for(let x=0; x<W; x+=28)
    for(let y=0; y<H; y+=28) {
      ctx.beginPath(); ctx.arc(x,y,1,0,Math.PI*2); ctx.fill()
    }

  // Glow blobs
  ;[
    [160,300,280,"rgba(168,85,247,0.18)"],
    [1240,480,220,"rgba(236,72,153,0.13)"],
    [700,80,180,"rgba(99,102,241,0.1)"]
  ].forEach(([x,y,r,c]) => {
    const g = ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c); g.addColorStop(1,"transparent")
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H)
  })

  // Border
  ctx.strokeStyle = "rgba(168,85,247,0.55)"; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.roundRect(10,10,W-20,H-20,22); ctx.stroke()

  // ══════════════════════════════
  // COLUMN 1 — LEFT (x:28, w:304)
  // ══════════════════════════════
  const L=28

  // AURA SCORE title
  ctx.font = "600 13px Arial"
  ctx.fillStyle = "rgba(255,255,255,0.4)"
  ctx.textAlign = "left"
  ctx.fillText("AURA SCORE", L, 52)

  // Gradient underline
  const ul = ctx.createLinearGradient(L,0,L+160,0)
  ul.addColorStop(0,"#a855f7"); ul.addColorStop(1,"transparent")
  ctx.strokeStyle = ul; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(L,58); ctx.lineTo(L+160,58); ctx.stroke()

  // Big score
  const sg = ctx.createLinearGradient(L,65,L+200,195)
  sg.addColorStop(0,"#f472b6"); sg.addColorStop(0.5,"#a855f7"); sg.addColorStop(1,"#818cf8")
  ctx.font = "bold 118px Arial"
  ctx.fillStyle = sg
  ctx.textAlign = "left"
  ctx.fillText(String(results.overall_score), L, 190)

  ctx.font = "bold 24px Arial"
  ctx.fillStyle = "rgba(255,255,255,0.35)"
  ctx.fillText("/10", L+10, 222)

  ctx.font = "16px Arial"
  ctx.fillStyle = "rgba(255,255,255,0.4)"
  ctx.fillText("Overall", L, 246)

  // Badge
  const bl = results.overall_score>=8?"Top Tier":results.overall_score>=6?"Above Average":results.overall_score>=4?"Average":"Needs Work"
  const bc = results.overall_score>=8?"#22c55e":results.overall_score>=6?"#a855f7":results.overall_score>=4?"#f59e0b":"#ef4444"
  const bbg = results.overall_score>=8?"rgba(34,197,94,0.14)":results.overall_score>=6?"rgba(168,85,247,0.14)":results.overall_score>=4?"rgba(245,158,11,0.14)":"rgba(239,68,68,0.14)"
  const bbd = results.overall_score>=8?"rgba(34,197,94,0.35)":results.overall_score>=6?"rgba(168,85,247,0.35)":results.overall_score>=4?"rgba(245,158,11,0.35)":"rgba(239,68,68,0.35)"
  fillRR(L,258,150,28,14,bbg); strokeRR(L,258,150,28,14,bbd,1)
  ctx.font = "bold 13px Arial"; ctx.fillStyle = bc; ctx.textAlign = "center"
  ctx.fillText(bl, L+75, 276)

  // Divider
  ctx.strokeStyle="rgba(255,255,255,0.07)"; ctx.lineWidth=1
  ctx.beginPath(); ctx.moveTo(L,300); ctx.lineTo(320,300); ctx.stroke()

  // Attraction + Symmetry boxes
  fillRR(L,310,128,82,10,"rgba(255,255,255,0.04)")
  strokeRR(L,310,128,82,10,"rgba(255,255,255,0.09)",1)
  ctx.font="bold 34px Arial"; ctx.fillStyle="#ec4899"; ctx.textAlign="center"
  ctx.fillText(String(results.attractiveness), L+64, 356)
  ctx.font="12px Arial"; ctx.fillStyle="rgba(255,255,255,0.35)"
  ctx.fillText("Attraction", L+64, 376)

  fillRR(L+138,310,164,82,10,"rgba(255,255,255,0.04)")
  strokeRR(L+138,310,164,82,10,"rgba(255,255,255,0.09)",1)
  ctx.font="bold 34px Arial"; ctx.fillStyle="#a855f7"; ctx.textAlign="center"
  ctx.fillText(String(results.symmetry), L+220, 347)
  ctx.font="12px Arial"; ctx.fillStyle="rgba(255,255,255,0.35)"
  ctx.fillText("Symmetry", L+220, 362)
  fillRR(L+148,374,140,20,10,"rgba(168,85,247,0.22)")
  ctx.font="bold 10px Arial"; ctx.fillStyle="rgba(255,255,255,0.65)"
  ctx.fillText(clean(results.age_group||"Adult"), L+220, 388)

  // TOP STRENGTHS
  ctx.font="600 12px Arial"; ctx.fillStyle="rgba(255,255,255,0.38)"
  ctx.textAlign="left"; ctx.fillText("TOP STRENGTHS", L, 430)

  const topF = Object.entries(results.features).sort((a,b)=>b[1]-a[1]).slice(0,3)
  const icons = ["Jaw","Sym","Eye"]

  topF.forEach(([name,score],i) => {
    const fy=446+i*56, bw=188, fill=(score/10)*bw

    // Icon circle
    fillRR(L,fy,32,32,16,"rgba(168,85,247,0.18)")
    strokeRR(L,fy,32,32,16,"rgba(168,85,247,0.3)",1)
    ctx.font="bold 8px Arial"; ctx.fillStyle="rgba(255,255,255,0.6)"
    ctx.textAlign="center"; ctx.fillText(icons[i], L+16, fy+19)

    ctx.font="bold 14px Arial"; ctx.fillStyle="white"; ctx.textAlign="left"
    ctx.fillText(name, L+40, fy+15)

    // Bar
    fillRR(L+40,fy+22,bw,9,5,"rgba(255,255,255,0.08)")
    if(fill>0){
      const bg=ctx.createLinearGradient(L+40,0,L+40+fill,0)
      bg.addColorStop(0,"#a855f7"); bg.addColorStop(1,"#ec4899")
      ctx.fillStyle=bg; ctx.beginPath()
      ctx.roundRect(L+40,fy+22,fill,9,5); ctx.fill()
    }
    ctx.font="bold 13px Arial"; ctx.fillStyle="rgba(255,255,255,0.7)"
    ctx.textAlign="right"; ctx.fillText(score+"/10", L+40+bw+44, fy+32)
  })

  // ══════════════════════
  // DIVIDER 1
  // ══════════════════════
  ctx.strokeStyle="rgba(255,255,255,0.07)"; ctx.lineWidth=1
  ctx.beginPath(); ctx.moveTo(340,28); ctx.lineTo(340,H-28); ctx.stroke()

  // ══════════════════════════════════════
  // COLUMN 2 — CENTER (x:356, w:496)
  // ══════════════════════════════════════
  const CX=356, CW=496

  // Tagline box
  fillRR(CX,22,CW,90,14,"rgba(168,85,247,0.07)")
  strokeRR(CX,22,CW,90,14,"rgba(168,85,247,0.22)",1)

  ctx.font="italic bold 21px Georgia"
  const tg=ctx.createLinearGradient(CX,0,CX+CW,0)
  tg.addColorStop(0,"#f472b6"); tg.addColorStop(1,"#a855f7")
  ctx.fillStyle=tg; ctx.textAlign="center"
  ctx.fillText(clean(tagline.line), CX+CW/2, 60)

  // Underline
  const tul=ctx.createLinearGradient(CX+80,0,CX+CW-80,0)
  tul.addColorStop(0,"transparent"); tul.addColorStop(0.5,"#ec4899"); tul.addColorStop(1,"transparent")
  ctx.strokeStyle=tul; ctx.lineWidth=1.5
  ctx.beginPath(); ctx.moveTo(CX+80,68); ctx.lineTo(CX+CW-80,68); ctx.stroke()

  ctx.font="13px Arial"; ctx.fillStyle="rgba(255,255,255,0.38)"
  ctx.textAlign="center"
  ctx.fillText(clean(tagline.sub), CX+CW/2, 85)

  // Summary sections
  const sectionData = [
    {
      label: "COMPLIMENT",
      lines: getSummaryLines(results.compliment, 2),
      color: "#a855f7",
      bg:    "rgba(168,85,247,0.09)",
      border:"rgba(168,85,247,0.22)",
      prefix: "+"
    },
    {
      label: "ROAST (REAL TALK)",
      lines: getSummaryLines(results.roast, 2),
      color: "#ec4899",
      bg:    "rgba(236,72,153,0.08)",
      border:"rgba(236,72,153,0.22)",
      prefix: "-"
    },
    {
      label: "GROOMING ROADMAP",
      lines: getSummaryLines(results.grooming, 3),
      color: "#fbbf24",
      bg:    "rgba(251,191,36,0.07)",
      border:"rgba(251,191,36,0.22)",
      prefix: ">"
    },
  ]

  // Calculate heights to fill space perfectly
  const totalAvail = H - 90 - 22 - 66 - 24  // bottom bar + tagline + gaps
  const perSection = Math.floor((totalAvail - 24) / 3)

  let secY = 124
  sectionData.forEach((s, si) => {
    const secH = si === 2 ? perSection + 4 : perSection

    fillRR(CX, secY, CW, secH, 12, s.bg)
    strokeRR(CX, secY, CW, secH, 12, s.border, 1)

    // Label
    ctx.font = "bold 12px Arial"
    ctx.fillStyle = s.color
    ctx.textAlign = "left"
    ctx.fillText(s.label, CX+16, secY+22)

    // Label underline
    const ll = ctx.createLinearGradient(CX+16,0,CX+16+s.label.length*8,0)
    ll.addColorStop(0,s.color); ll.addColorStop(1,"transparent")
    ctx.strokeStyle=ll; ctx.lineWidth=0.8
    ctx.beginPath(); ctx.moveTo(CX+16,secY+27); ctx.lineTo(CX+16+s.label.length*8,secY+27); ctx.stroke()

    // Lines — spaced to fill section
    const lineSpacing = (secH - 38) / Math.max(s.lines.length, 1)

    s.lines.forEach((line, li) => {
      const ly = secY + 40 + li * lineSpacing

      // Bullet circle (no symbol — just colored dot)
      fillRR(CX+14, ly-8, 12, 12, 6, s.bg)
      strokeRR(CX+14, ly-8, 12, 12, 6, s.color, 1)
      ctx.fillStyle = s.color
      ctx.font = "bold 9px Arial"
      ctx.textAlign = "center"
      ctx.fillText(s.prefix, CX+20, ly+1)

      // Line text — sized to fill
      const fontSize = si === 2 ? 13 : 14
      ctx.font = `${fontSize}px Arial`
      ctx.fillStyle = "rgba(255,255,255,0.85)"
      ctx.textAlign = "left"

      // Wrap long lines
      const maxW = CW - 60
      const words = line.split(" ")
      let row = "", rowY = ly
      words.forEach(word => {
        const test = row + word + " "
        if (ctx.measureText(test).width > maxW && row !== "") {
          ctx.fillText(row.trim(), CX+34, rowY)
          rowY += fontSize + 4
          row = word + " "
        } else row = test
      })
      if (row.trim()) ctx.fillText(row.trim(), CX+34, rowY)
    })

    secY += secH + 8
  })

  // Bottom motivation strip in center
  const motY = H - 60
  fillRR(CX, motY, CW, 42, 12, "rgba(168,85,247,0.07)")
  strokeRR(CX, motY, CW, 42, 12, "rgba(168,85,247,0.18)", 1)

  fillRR(CX+12, motY+8, 28, 28, 8, "rgba(251,191,36,0.15)")
  ctx.font="bold 15px Arial"; ctx.fillStyle="#fbbf24"
  ctx.textAlign="center"; ctx.fillText("*", CX+26, motY+26)

  ctx.font="italic 13px Georgia"; ctx.fillStyle="rgba(255,255,255,0.75)"
  ctx.textAlign="left"
  ctx.fillText("Your potential is high - consistency will make it exceptional.", CX+48, motY+26)

  // ══════════════════════
  // DIVIDER 2
  // ══════════════════════
  ctx.strokeStyle="rgba(255,255,255,0.07)"; ctx.lineWidth=1
  ctx.beginPath(); ctx.moveTo(868,28); ctx.lineTo(868,H-28); ctx.stroke()

  // ══════════════════════════════════════
  // COLUMN 3 — RIGHT (x:884, w:488)
  // ══════════════════════════════════════
  const RX=884, RW=480

  // FEATURE BREAKDOWN
  ctx.font="600 12px Arial"; ctx.fillStyle="rgba(255,255,255,0.42)"
  ctx.textAlign="left"; ctx.fillText("FEATURE BREAKDOWN", RX, 46)
  const ful=ctx.createLinearGradient(RX,0,RX+200,0)
  ful.addColorStop(0,"#a855f7"); ful.addColorStop(1,"transparent")
  ctx.strokeStyle=ful; ctx.lineWidth=0.8
  ctx.beginPath(); ctx.moveTo(RX,52); ctx.lineTo(RX+200,52); ctx.stroke()

  const feats = Object.entries(results.features)
  const featSpacing = 44
  feats.forEach(([name,score],i) => {
    const fy=62+i*featSpacing, BW=198, fill=(score/10)*BW

    ctx.font="13px Arial"; ctx.fillStyle="rgba(255,255,255,0.72)"
    ctx.textAlign="left"; ctx.fillText(name, RX, fy+13)

    fillRR(RX+94,fy+3,BW,10,5,"rgba(255,255,255,0.07)")
    if(fill>0){
      const bg=ctx.createLinearGradient(RX+94,0,RX+94+fill,0)
      bg.addColorStop(0,"#a855f7"); bg.addColorStop(0.5,"#ec4899"); bg.addColorStop(1,"#f59e0b")
      ctx.fillStyle=bg; ctx.beginPath()
      ctx.roundRect(RX+94,fy+3,fill,10,5); ctx.fill()
    }
    ctx.font="bold 12px Arial"; ctx.fillStyle="rgba(255,255,255,0.75)"
    ctx.textAlign="right"; ctx.fillText(score+"/10", RX+94+BW+42, fy+13)
  })

  // CELEBRITY LOOKALIKE
  const celebY = 62 + feats.length*featSpacing + 14
  const celebH = H - celebY - 28

  fillRR(RX-4,celebY,RW+4,celebH,14,"rgba(255,255,255,0.03)")
  strokeRR(RX-4,celebY,RW+4,celebH,14,"rgba(255,255,255,0.07)",1)

  ctx.font="600 12px Arial"; ctx.fillStyle="rgba(255,255,255,0.42)"
  ctx.textAlign="left"; ctx.fillText("CELEBRITY LOOKALIKE", RX+8, celebY+20)

  const cul=ctx.createLinearGradient(RX+8,0,RX+8+190,0)
  cul.addColorStop(0,"#fbbf24"); cul.addColorStop(1,"transparent")
  ctx.strokeStyle=cul; ctx.lineWidth=0.8
  ctx.beginPath(); ctx.moveTo(RX+8,celebY+26); ctx.lineTo(RX+8+190,celebY+26); ctx.stroke()

  if(results.celebrities?.length>0){
    const cardH = (celebH - 40) / results.celebrities.length - 8

    results.celebrities.forEach((c,i) => {
      const name   = clean(Array.isArray(c)?c[0]:c)
      const reason = clean(Array.isArray(c)?(c[1]||"").split(".")[0].split("Known")[0]:"")
        .substring(0,50)
      const cy     = celebY + 34 + i*(cardH+8)

      fillRR(RX+8,cy,RW-12,cardH,10,"rgba(255,255,255,0.05)")
      strokeRR(RX+8,cy,RW-12,cardH,10,"rgba(255,255,255,0.09)",1)

      // Star badge
      fillRR(RX+16,cy+cardH/2-18,36,36,8,"rgba(251,191,36,0.14)")
      strokeRR(RX+16,cy+cardH/2-18,36,36,8,"rgba(251,191,36,0.28)",1)
      ctx.font="bold 19px Arial"; ctx.fillStyle="#fbbf24"
      ctx.textAlign="center"; ctx.fillText("*", RX+34, cy+cardH/2+6)

      ctx.font="bold 16px Arial"; ctx.fillStyle="white"
      ctx.textAlign="left"; ctx.fillText(name, RX+60, cy+cardH/2-4)
      ctx.font="12px Arial"; ctx.fillStyle="rgba(255,255,255,0.42)"
      ctx.fillText(reason, RX+60, cy+cardH/2+14)
    })
  }

  // ══════════════════════
  // BOTTOM BAR
  // ══════════════════════
  fillRR(20,H-52,W-40,40,18,"rgba(168,85,247,0.07)")
  strokeRR(20,H-52,W-40,40,18,"rgba(168,85,247,0.18)",1)

  ctx.font="15px Arial"; ctx.fillStyle="rgba(255,255,255,0.4)"
  ctx.textAlign="left"; ctx.fillText("^", 40, H-25)
  ctx.font="13px Arial"; ctx.fillStyle="rgba(255,255,255,0.55)"
  ctx.fillText("You're already ahead of most. Small habits.", 60, H-34)

  const bigG=ctx.createLinearGradient(60,0,400,0)
  bigG.addColorStop(0,"#ec4899"); bigG.addColorStop(1,"#a855f7")
  ctx.font="bold 14px Arial"; ctx.fillStyle=bigG
  ctx.fillText("Big results.", 60, H-20)

  ctx.font="bold 11px Arial"; ctx.fillStyle="rgba(255,255,255,0.2)"
  ctx.textAlign="center"; ctx.fillText("AURACHECK AI  -  auracheck.ai", W/2, H-28)

  ctx.font="13px Arial"; ctx.fillStyle="rgba(255,255,255,0.45)"
  ctx.textAlign="right"; ctx.fillText("Keep Improving. Keep Evolving.", W-56, H-32)
  ctx.fillText(">>", W-36, H-20)

  // Output at 1x
  const out=document.createElement("canvas")
  out.width=W; out.height=H
  out.getContext("2d").drawImage(canvas,0,0,W*2,H*2,0,0,W,H)
  const link=document.createElement("a")
  link.download=`aura-card-${clean(userName||"me")}-${results.overall_score}.png`
  link.href=out.toDataURL("image/png",1.0); link.click()
}

  useEffect(() => {
    if (tab !== "camera") stopCamera()
  }, [tab])

  // AGE GATE
  if (showAgeGate) return (
    <div className="gate-overlay">
      <div className="gate-card">
        <div className="gate-icon">🔞</div>
        <h2>Age Verification</h2>
        <p>AuraCheck is intended for users aged <strong>18 and above</strong>. By continuing you confirm you are at least 18 years old.</p>
        <div className="gate-buttons">
          <button className="gate-yes" onClick={() => { setShowAgeGate(false); setShowUserForm(true) }}>
            ✅ I am 18 or older
          </button>
          <button className="gate-no" onClick={() => alert("Sorry, you must be 18+ to use AuraCheck.")}>
            ❌ I am under 18
          </button>
        </div>
        <p className="gate-note">By proceeding you agree to our <a href="/terms">Terms & Conditions</a></p>
      </div>
    </div>
  )

  // USER FORM
  if (showUserForm) return (
    <div className="gate-overlay">
      <div className="gate-card">
        <div className="gate-icon">👤</div>
        <h2>Quick Setup</h2>
        <p>Help us personalize your experience</p>
        <div className="user-form">
          <input
            className="user-input"
            type="text"
            placeholder="Your name (optional)"
            value={userName}
            onChange={e => setUserName(e.target.value)}
          />
          <div className="gender-options">
            {["Male", "Female", "Non-binary", "Prefer not to say"].map(g => (
              <button
                key={g}
                className={`gender-btn ${userGender === g ? "active" : ""}`}
                onClick={() => setUserGender(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <button
            className="gate-yes"
            onClick={() => setShowUserForm(false)}
          >
            ✨ Let's Go!
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="app">
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />

      {/* Header */}
      <div className="header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="26" height="26" viewBox="0 0 100 100" fill="none">
              <defs>
                <radialGradient id="irisApp" cx="45%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#7c3aed"/>
                  <stop offset="100%" stopColor="#0d0025"/>
                </radialGradient>
                <clipPath id="scApp">
                  <circle cx="50" cy="50" r="22"/>
                </clipPath>
              </defs>
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50 Q71,82 50,85 Q29,82 8,50 Z" fill="#ddd5f0"/>
              <circle cx="50" cy="50" r="22" fill="url(#irisApp)"/>
              <circle cx="50" cy="50" r="22" fill="none" stroke="#a855f7" strokeWidth="1.5"/>
              <circle cx="43" cy="45" r="10" fill="#6d28d9" opacity="0.5" clipPath="url(#scApp)"/>
              <circle cx="50" cy="50" r="9" fill="#04000f"/>
              <ellipse cx="55" cy="44" rx="4" ry="3" fill="white" opacity="0.9" transform="rotate(-20 55 44)"/>
              <path d="M8,50 Q29,18 50,15 Q71,18 92,50" fill="none" stroke="#2d1060" strokeWidth="3" strokeLinecap="round"/>
              <line x1="50" y1="16" x2="50" y2="5" stroke="#2d1060" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M8,50 Q29,82 50,85 Q71,82 92,50" fill="none" stroke="#3b1875" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <h1>Aura<span>Check</span></h1>
        </div>
        {userName && <p className="welcome-text">Welcome, {userName} 👋</p>}
        <p>AI-powered face & aura analysis</p>
      </div>

      {/* Steps */}
      <div className="steps">
        {["Upload", "Analyze", "Results"].map((s, i) => (
          <div key={s} style={{display:"flex",alignItems:"center"}}>
            <div className={`step ${step === i+1 ? "active" : step > i+1 ? "done" : ""}`}>
              <div className="step-circle">{step > i+1 ? "✓" : i+1}</div>
              <span className="step-label">{s}</span>
            </div>
            {i < 2 && <div className={`step-line ${step > i+1 ? "filled" : ""}`} />}
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="card">

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <div className="tabs">
              <button className={`tab ${tab==="upload"?"active":""}`} onClick={() => setTab("upload")}>📁 Upload Photo</button>
              <button className={`tab ${tab==="camera"?"active":""}`} onClick={() => setTab("camera")}>📷 Take Photo</button>
            </div>
            {tab === "upload" && (
              <div
                className={`upload-zone ${dragging?"dragging":""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
                onClick={() => fileRef.current.click()}
              >
                <span className="upload-icon">🖼️</span>
                <h3>Drop your photo here</h3>
                <p>JPG, PNG, WEBP supported — max 10MB</p>
                <button className="upload-btn" onClick={(e) => { e.stopPropagation(); fileRef.current.click() }}>Browse Files</button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={(e) => handleFile(e.target.files[0])} />
              </div>
            )}
            {tab === "camera" && (
              <div className="camera-container">
                <video ref={videoRef} autoPlay playsInline className="camera-feed" style={{ display: cameraOn ? "block" : "none" }} />
                <canvas ref={canvasRef} style={{ display: "none" }} />
                {!cameraOn ? (
                  <div className="upload-zone" style={{ cursor:"default" }}>
                    <span className="upload-icon">📷</span>
                    <h3>Camera Access Required</h3>
                    <p>Click below to activate your camera</p>
                    <button className="start-camera-btn" onClick={startCamera}>Start Camera</button>
                  </div>
                ) : (
                  <div className="camera-controls">
                    <button className="capture-btn" onClick={capturePhoto}>📸 Capture Photo</button>
                    <button className="stop-btn" onClick={stopCamera}>✕</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && !loading && (
          <div className="preview-container">
            <img src={preview} alt="preview" className="preview-img" />
            <p className="preview-label">Photo ready! Click below to analyze 👇</p>
            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading}
            >
              ✨ Check My Aura
            </button>
            <button className="retake-btn" onClick={handleReset}>↩ Choose Different Photo</button>
            {error && <div className="error-card">❌ {error}</div>}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading">
            <div className="spinner-wrap">
              <div className="spinner-outer" />
              <div className="spinner-inner" />
            </div>
            <div className="loading-title">Reading your aura...</div>
            <div className="loading-sub">AI is analyzing your face ✨</div>
            <div className="loading-dots"><span/><span/><span/></div>
          </div>
        )}

        {/* STEP 3 - Results */}
        {step === 3 && results && !showReview && (
          <div>
            <div className="results-header">
              <h2>🎉 {userName ? `${userName}'s` : "Your"} Aura Score!</h2>
              <p>Here's what our AI discovered</p>
            </div>

            {/* Scores */}
            <div className="scores-grid">
              <div className="score-card">
                <div className="score-value">{results.overall_score}</div>
                <div className="score-label">Overall</div>
              </div>
              <div className="score-card">
                <div className="score-value">{results.attractiveness}</div>
                <div className="score-label">Attraction</div>
              </div>
              <div className="score-card">
                <div className="score-value">{results.symmetry}</div>
                <div className="score-label">Symmetry</div>
                <div className="age-tag">{results.age_group}</div>
              </div>
            </div>

            {/* Feature breakdown */}
            <div className="features-card">
              <h3>🔍 Feature Breakdown</h3>
              {Object.entries(results.features).map(([name, score]) => (
                <div key={name} className="feature-row">
                  <span className="feature-name">{name}</span>
                  <div className="bar-bg">
                    <div className="bar-fill" style={{ width: `${score * 10}%` }} />
                  </div>
                  <span className="feature-score">{score}/10</span>
                </div>
              ))}
            </div>

            {/* All 3 modes at once */}
            <div className="all-modes">
              {[
                { key: "compliment", label: "✨ Compliment", color: "#a855f7" },
                { key: "roast",      label: "😂 Roast",      color: "#ec4899" },
                { key: "grooming",   label: "💆 Grooming",   color: "#22c55e" },
              ].map(m => (
                <div
                  key={m.key}
                  className={`mode-result-card ${activeMode === m.key ? "active" : ""}`}
                  onClick={() => setActiveMode(m.key)}
                  style={{ "--mode-color": m.color }}
                >
                  <div className="mode-result-header">{m.label}</div>
                  {activeMode === m.key && (
                    <div className="mode-result-text">{results[m.key]}</div>
                  )}
                  {activeMode !== m.key && (
                    <div className="mode-result-preview">Click to expand</div>
                  )}
                </div>
              ))}
            </div>

            {/* Celebrity Lookalike */}
            {results.celebrities && results.celebrities.length > 0 && (
              <div className="celeb-card">
                <h3>🌟 Celebrity Lookalike</h3>
                <div className="celeb-list">
                  {results.celebrities.map((c, i) => (
                    <div key={i} className="celeb-item">
                      <div className="celeb-icon">⭐</div>
                      <div>
                        <div className="celeb-name">{c[0]}</div>
                        <div className="celeb-reason">{c[1]}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="result-actions">
              <button className="download-btn" onClick={handleDownload}>
                📥 Download My Aura Card
              </button>
              <button className="download-btn" onClick={() => generatePremiumPDF(results, userName, userGender, preview)}>
                📄 Download Premium PDF Report
              </button>
              <button className="review-btn" onClick={() => setShowReview(true)}>
                ⭐ Rate Your Experience
              </button>
              <button className="try-again-btn" onClick={handleReset}>
                🔄 Check Another Aura
              </button>
            </div>
          </div>
        )}

        {/* Review Form */}
        {step === 3 && showReview && !reviewSubmitted && (
          <div className="review-container">
            <h2>⭐ Rate AuraCheck</h2>
            <p>How was your experience?</p>
            <div className="star-rating">
              {[1,2,3,4,5].map(s => (
                <button
                  key={s}
                  className={`star-btn ${reviewRating >= s ? "active" : ""}`}
                  onClick={() => setReviewRating(s)}
                >★</button>
              ))}
            </div>
            <textarea
              className="review-textarea"
              placeholder="Share your thoughts... (optional)"
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              rows={3}
            />
            <button className="analyze-btn" onClick={handleReviewSubmit} disabled={reviewRating === 0}>
              Submit Review
            </button>
            <button className="retake-btn" onClick={() => setShowReview(false)}>← Back to Results</button>
          </div>
        )}

        {/* Review Success */}
        {step === 3 && showReview && reviewSubmitted && (
          <div className="review-success">
            <div style={{fontSize:"3rem"}}>🎉</div>
            <h2>Thank you, {userName || "friend"}!</h2>
            <p>Your review has been saved and will appear in "People Are Saying"</p>
            <button className="try-again-btn" onClick={handleReset}>
              🔄 Check Another Aura
            </button>
          </div>
        )}

      </div>

      <Chatbot results={results} />
    </div>
  )
}