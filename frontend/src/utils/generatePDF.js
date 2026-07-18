import jsPDF from "jspdf"

function cleanText(text) {
  // Remove emojis and special characters that cause spacing issues
  return text
    .replace(/[\u{1F300}-\u{1FFFF}]/gu, "")
    .replace(/[\u{2600}-\u{26FF}]/gu, "")
    .replace(/[\u{2700}-\u{27BF}]/gu, "")
    .replace(/[★☆✨💆😂🔥💪🌟⭐]/g, "")
    .replace(/[^\x00-\x7F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function drawRoundRect(doc, x, y, w, h, r, style) {
  doc.roundedRect(x, y, w, h, r, r, style)
}

export function generatePremiumPDF(results, userName, userGender, preview) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const W = 210, H = 297
  let y = 0

  // ── PAGE 1 ──────────────────────────────────────────────

  // Background
  doc.setFillColor(12, 8, 32)
  doc.rect(0, 0, W, H, "F")

  // Top gradient bar
  doc.setFillColor(168, 85, 247)
  doc.rect(0, 0, W, 1.5, "F")

  // Header section
  doc.setFillColor(20, 12, 45)
  doc.rect(0, 0, W, 42, "F")

  // App name
  doc.setFont("helvetica", "bold")
  doc.setFontSize(24)
  doc.setTextColor(255, 255, 255)
  doc.text("AuraCheck AI", W / 2, 16, { align: "center" })

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(168, 85, 247)
  doc.text("AI-POWERED FACE ANALYSIS REPORT", W / 2, 24, { align: "center" })

  // User name and date
  if (userName) {
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.setTextColor(220, 200, 255)
    doc.text(`Report for: ${userName}`, W / 2, 33, { align: "center" })
  }

  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.setTextColor(120, 100, 150)
  doc.text(`Generated: ${new Date().toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}  |  For entertainment purposes only`, W / 2, 39, { align: "center" })

  // Divider
  doc.setDrawColor(168, 85, 247)
  doc.setLineWidth(0.3)
  doc.line(15, 42, W - 15, 42)

  y = 52

  // ── OVERALL SCORE BOX ──
  doc.setFillColor(25, 15, 55)
  drawRoundRect(doc, 15, y - 6, W - 30, 32, 4, "F")
  doc.setDrawColor(168, 85, 247)
  doc.setLineWidth(0.5)
  drawRoundRect(doc, 15, y - 6, W - 30, 32, 4, "S")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(44)
  doc.setTextColor(168, 85, 247)
  doc.text(String(results.overall_score), W / 2 - 8, y + 16, { align: "center" })

  doc.setFontSize(16)
  doc.setTextColor(200, 160, 240)
  doc.text("/10", W / 2 + 14, y + 16)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.setTextColor(150, 120, 180)
  doc.text("OVERALL AURA SCORE", W / 2, y + 23, { align: "center" })

  y += 34

  // ── SUB SCORES ──
  const subScores = [
    { label: "ATTRACTIVENESS", value: String(results.attractiveness), color: [236, 72, 153] },
    { label: "SYMMETRY",       value: String(results.symmetry),       color: [168, 85, 247] },
    { label: "AGE GROUP",      value: results.age_group?.split("(")[0]?.trim() || "Adult", color: [96, 165, 250] },
  ]

  const boxW = (W - 40) / 3
  subScores.forEach((s, i) => {
    const bx = 15 + i * (boxW + 5)
    doc.setFillColor(20, 12, 45)
    drawRoundRect(doc, bx, y, boxW, 22, 3, "F")

    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    doc.setTextColor(...s.color)
    doc.text(s.value, bx + boxW / 2, y + 12, { align: "center" })

    doc.setFont("helvetica", "normal")
    doc.setFontSize(7)
    doc.setTextColor(130, 110, 160)
    doc.text(s.label, bx + boxW / 2, y + 19, { align: "center" })
  })

  y += 28

  // ── FEATURE BREAKDOWN ──
  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  doc.setTextColor(200, 170, 240)
  doc.text("FEATURE BREAKDOWN", 15, y)

  doc.setDrawColor(168, 85, 247)
  doc.setLineWidth(0.2)
  doc.line(15, y + 2, W - 15, y + 2)

  y += 7

  const features = Object.entries(results.features)
  const col1 = features.slice(0, 4)
  const col2 = features.slice(4)
  const colW  = (W - 40) / 2

  const drawFeatureBar = (name, score, startX, startY) => {
    const barW   = colW - 28
    const fillW  = (score / 10) * barW

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(180, 160, 210)
    doc.text(name, startX, startY)

    // Bar background
    doc.setFillColor(30, 20, 55)
    drawRoundRect(doc, startX, startY + 2, barW, 4, 1, "F")

    // Bar fill
    if (fillW > 0) {
      doc.setFillColor(168, 85, 247)
      drawRoundRect(doc, startX, startY + 2, fillW, 4, 1, "F")
    }

    // Score
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    doc.setTextColor(220, 200, 255)
    doc.text(`${score}/10`, startX + barW + 3, startY + 5)
  }

  col1.forEach(([name, score], i) => {
    drawFeatureBar(name, score, 15, y + i * 12)
  })

  col2.forEach(([name, score], i) => {
    drawFeatureBar(name, score, 15 + colW + 10, y + i * 12)
  })

  y += Math.max(col1.length, col2.length) * 12 + 6

  // ── CELEBRITY LOOKALIKE ──
  if (results.celebrities?.length > 0) {
    doc.setDrawColor(255, 200, 0)
    doc.setLineWidth(0.2)
    doc.line(15, y, W - 15, y)
    y += 6

    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.setTextColor(255, 200, 0)
    doc.text("CELEBRITY LOOKALIKE", 15, y)
    y += 6

    results.celebrities.forEach(([name, reason]) => {
      const cleanName   = cleanText(name)
      const cleanReason = cleanText(reason)

      doc.setFillColor(25, 18, 50)
      drawRoundRect(doc, 15, y - 1, W - 30, 14, 2, "F")

      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(255, 255, 255)
      doc.text(cleanName, 20, y + 5)

      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      doc.setTextColor(160, 140, 190)
      const reasonLines = doc.splitTextToSize(cleanReason, W - 50)
      doc.text(reasonLines[0] || cleanReason, 20, y + 11)

      y += 17
    })
  }

  // ── SUMMARIES ──
  doc.setDrawColor(168, 85, 247)
  doc.setLineWidth(0.2)
  doc.line(15, y, W - 15, y)
  y += 6

  const summaries = [
    { label: "COMPLIMENT",      text: results.compliment, color: [168, 85, 247] },
    { label: "ROAST",           text: results.roast,      color: [236, 72, 153] },
    { label: "GROOMING TIPS",   text: results.grooming,   color: [34, 197, 94]  },
  ]

  summaries.forEach(s => {
    if (y > H - 25) {
      // Add new page
      doc.addPage()
      doc.setFillColor(12, 8, 32)
      doc.rect(0, 0, W, H, "F")
      y = 20
    }

    // Section header
    doc.setFillColor(20, 12, 45)
    drawRoundRect(doc, 15, y - 1, W - 30, 8, 2, "F")

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.setTextColor(...s.color)
    doc.text(s.label, 20, y + 5)
    y += 10

    // Clean and wrap text
    const cleaned = cleanText(s.text)
    const lines   = doc.splitTextToSize(cleaned, W - 34)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.setTextColor(200, 185, 225)

    lines.forEach(line => {
      if (y > H - 20) {
        doc.addPage()
        doc.setFillColor(12, 8, 32)
        doc.rect(0, 0, W, H, "F")
        y = 20
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8.5)
        doc.setTextColor(200, 185, 225)
      }
      doc.text(line, 18, y)
      y += 5
    })
    y += 6
  })

  // ── FOOTER ──
  // Add footer on last page
  doc.setFont("helvetica", "normal")
  doc.setFontSize(7)
  doc.setTextColor(80, 60, 100)
  doc.text("AuraCheck AI  |  auracheck.ai  |  AI-powered face analysis  |  For entertainment purposes only", W / 2, H - 6, { align: "center" })

  // Bottom accent line
  doc.setFillColor(168, 85, 247)
  doc.rect(0, H - 1.5, W, 1.5, "F")

  doc.save(`aura-report-${cleanText(userName || "me")}-${results.overall_score}.pdf`)
}