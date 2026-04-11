/**
 * Generates a downloadable PDF report of the FORT analysis using jsPDF.
 */

export async function generateReport(analysis, fileName) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const armyGreen = [75, 107, 53]
  const armyDark  = [30, 45, 20]
  const white      = [255, 255, 255]
  const lightGreen = [244, 246, 240]

  const pageW = 210
  const margin = 18
  const colW = pageW - margin * 2
  let y = 0

  // Header bar
  doc.setFillColor(...armyGreen)
  doc.rect(0, 0, pageW, 28, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...white)
  doc.text('FORT', margin, 16)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Legal Document Risk Analyzer', margin, 22)
  doc.setFontSize(8)
  doc.text(new Date().toLocaleDateString('en-IN', { dateStyle: 'long' }), pageW - margin, 22, { align: 'right' })

  y = 36

  // Document info
  doc.setFillColor(...lightGreen)
  doc.roundedRect(margin, y, colW, 22, 3, 3, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...armyDark)
  doc.text(analysis.document_type, margin + 5, y + 8)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(80, 80, 80)
  doc.text(`File: ${fileName}`, margin + 5, y + 15)

  // Overall score
  const score = analysis.overall_score
  const scoreColor = score >= 70 ? [220, 38, 38] : score >= 40 ? [217, 119, 6] : [22, 163, 74]
  doc.setFillColor(...scoreColor)
  doc.circle(pageW - margin - 12, y + 11, 12, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...white)
  doc.text(`${score}`, pageW - margin - 12, y + 13, { align: 'center' })

  y += 30

  // Top Findings
  if (analysis.top_findings?.length) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(...armyGreen)
    doc.text('KEY FINDINGS', margin, y)
    y += 5
    analysis.top_findings.forEach((f, i) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...armyDark)
      const lines = doc.splitTextToSize(`${i + 1}. ${f}`, colW - 4)
      doc.text(lines, margin + 2, y)
      y += lines.length * 5 + 1
    })
    y += 4
  }

  // Clauses
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...armyGreen)
  doc.text('CLAUSE ANALYSIS', margin, y)
  y += 6

  for (const clause of (analysis.clauses || [])) {
    if (y > 260) {
      doc.addPage()
      y = 20
    }
    const riskColor = clause.risk_level === 'high'
      ? [220, 38, 38]
      : clause.risk_level === 'moderate'
      ? [217, 119, 6]
      : [22, 163, 74]

    doc.setFillColor(...riskColor)
    doc.rect(margin, y, 3, 18, 'F')
    doc.setFillColor(250, 250, 248)
    doc.rect(margin + 3, y, colW - 3, 18, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...armyDark)
    doc.text(clause.clause_type, margin + 6, y + 6)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(60, 60, 60)
    const plainLines = doc.splitTextToSize(clause.plain_english || '', colW - 12)
    doc.text(plainLines.slice(0, 2), margin + 6, y + 12)

    doc.setFillColor(...riskColor)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.setTextColor(...white)
    doc.text(`${clause.risk_score}`, pageW - margin - 4, y + 8, { align: 'right' })

    y += 22
  }

  // Missing clauses
  if (analysis.missing_clauses?.length) {
    if (y > 250) { doc.addPage(); y = 20 }
    y += 4
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(...armyGreen)
    doc.text('MISSING CLAUSES', margin, y)
    y += 5
    analysis.missing_clauses.forEach(mc => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(...armyDark)
      doc.text(`• ${mc}`, margin + 2, y)
      y += 5
    })
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(...armyGreen)
    doc.rect(0, 287, pageW, 10, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(...white)
    doc.text('FORT — AI-Powered Legal Document Risk Analyzer', margin, 293)
    doc.text(`Page ${i} / ${pageCount}`, pageW - margin, 293, { align: 'right' })
  }

  const safeName = fileName.replace(/\.[^.]+$/, '')
  doc.save(`FORT_Report_${safeName}.pdf`)
}
