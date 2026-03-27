import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const P = [1, 151, 166]
const PD = [1, 125, 137]
const PL = [230, 248, 250]
const WHITE = [255, 255, 255]
const DARK = [26, 46, 43]
const GRAY = [107, 114, 128]
const LGRAY = [243, 244, 246]
const TEXT = [51, 51, 51]

const fmtLabel = (key) => key ? key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()) : ''

const scoreColor = (pct) => pct >= 0.7 ? [16, 185, 129] : pct >= 0.4 ? [245, 158, 11] : [239, 68, 68]

const sectionHeader = (doc, text, y, pw, m) => {
    doc.setFillColor(...P)
    doc.roundedRect(m, y, pw - 2 * m, 11, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(text, m + 5, y + 7.2)
    return y + 15
}

const newPageIfNeeded = (doc, y, ph, needed = 40) => {
    if (y > ph - needed) { doc.addPage(); return 15 }
    return y
}

const GREEN = [22, 163, 74]
const GL = [240, 253, 244]
const PURPLE = [109, 40, 217]
const PRL = [245, 243, 255]

const sectionHeaderColored = (doc, text, y, pw, m, color) => {
    doc.setFillColor(...color)
    doc.roundedRect(m, y, pw - 2 * m, 11, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(text, m + 5, y + 7.2)
    return y + 15
}

const generateSkinAnalysisReportPDF = async ({
    profile, user, displayName, quizData, cam, rawScore, scoreMax, grade,
    camEntries, quizEntries, prevAnalysis, scoreDiff, specialistFields, isReviewed, skinRoutine
}) => {
    const doc = new jsPDF('p', 'mm', 'a4')
    const pw = doc.internal.pageSize.width
    const ph = doc.internal.pageSize.height
    const m = 12
    let y = 0

    // ── PAGE 1 HEADER ────────────────────────────────────────────
    // Main teal banner
    doc.setFillColor(...P)
    doc.rect(0, 0, pw, 38, 'F')
    // Darker accent strip
    doc.setFillColor(...PD)
    doc.rect(0, 34, pw, 5, 'F')
    // Decorative circle top-right
    doc.setFillColor(255, 255, 255, 0.06)
    doc.setDrawColor(255, 255, 255)
    doc.setLineWidth(0.3)
    doc.setFillColor(1, 125, 137)
    doc.circle(pw - 15, -5, 25, 'F')
    doc.circle(pw - 5, 15, 15, 'F')

    // Brand name
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Rabt Naturals', m, 13)

    // Subtitle
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(199, 245, 241)
    doc.text('Personalized Skin Analysis Report', m, 21)

    // Date top right
    const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    doc.setFontSize(8.5)
    doc.setTextColor(255, 255, 255)
    doc.text(`Date: ${dateStr}`, pw - m, 13, { align: 'right' })
    if (cam?.analysedAt) {
        const ad = new Date(cam.analysedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        doc.text(`Analysis: ${ad}`, pw - m, 20, { align: 'right' })
    }

    y = 46

    // ── PROFILE ROW ──────────────────────────────────────────────
    const infoW = pw - 2 * m - 52
    doc.setFillColor(...PL)
    doc.roundedRect(m, y, infoW, 38, 4, 4, 'F')

    doc.setTextColor(...DARK)
    doc.setFontSize(15)
    doc.setFont('helvetica', 'bold')
    doc.text(displayName || 'Customer', m + 6, y + 10)

    const details = [
        quizData?.age ? `Age: ${quizData.age}` : null,
        quizData?.gender ? `Gender: ${quizData.gender}` : null,
        quizData?.skinType ? `Skin: ${quizData.skinType}` : null,
    ].filter(Boolean).join('   ·   ')

    doc.setFontSize(8.5)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...GRAY)
    doc.text(details || '–', m + 6, y + 18)

    // Analysis date
    if (cam?.analysedAt) {
        doc.setFontSize(7.5)
        doc.text(`Analysed: ${new Date(cam.analysedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, m + 6, y + 25)
    }

    // Status pill
    const statusText = profile?.analysisStatus === 'specialist_reviewed' ? 'Specialist Reviewed'
        : profile?.analysisStatus === 'ai_analyzed' ? 'AI Analysis Done' : 'Pending'
    const sColor = profile?.analysisStatus === 'specialist_reviewed' ? [22, 163, 74]
        : profile?.analysisStatus === 'ai_analyzed' ? [29, 78, 216] : [107, 114, 128]
    doc.setFillColor(...sColor)
    doc.roundedRect(m + 6, y + 28, 55, 7, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'bold')
    doc.text(`● ${statusText}`, m + 8, y + 33)

    // Score circle (right side)
    if (rawScore !== undefined) {
        const pct = Math.min(1, rawScore / scoreMax)
        const sc = scoreColor(pct)
        const cx = pw - m - 22
        const cy = y + 19

        // Outer ring (light)
        doc.setDrawColor(...PL)
        doc.setLineWidth(2.5)
        doc.circle(cx, cy, 15, 'S')

        // Filled score circle
        doc.setFillColor(...sc)
        doc.circle(cx, cy, 12, 'F')

        doc.setTextColor(255, 255, 255)
        doc.setFontSize(13)
        doc.setFont('helvetica', 'bold')
        doc.text(`${rawScore}`, cx, cy + 3, { align: 'center' })

        doc.setFontSize(5.5)
        doc.setFont('helvetica', 'normal')
        doc.text(`/${scoreMax}`, cx, cy + 8.5, { align: 'center' })

        // Grade box below
        if (grade) {
            doc.setFillColor(...sc)
            doc.roundedRect(cx - 9, cy + 14, 18, 8, 2, 2, 'F')
            doc.setTextColor(255, 255, 255)
            doc.setFontSize(7.5)
            doc.setFont('helvetica', 'bold')
            doc.text(`Grade ${grade}`, cx, cy + 19.5, { align: 'center' })
        }
    }

    y += 46

    // ── SUMMARY ──────────────────────────────────────────────────
    if (cam?.overallSkinIndex?.summary) {
        doc.setFillColor(245, 252, 253)
        doc.roundedRect(m, y, pw - 2 * m, 16, 3, 3, 'F')
        doc.setDrawColor(...PL)
        doc.setLineWidth(0.4)
        doc.roundedRect(m, y, pw - 2 * m, 16, 3, 3, 'S')
        doc.setTextColor(...GRAY)
        doc.setFontSize(8)
        doc.setFont('helvetica', 'italic')
        const lines = doc.splitTextToSize(`"${cam.overallSkinIndex.summary}"`, pw - 2 * m - 10)
        lines.slice(0, 2).forEach((line, i) => doc.text(line, m + 5, y + 6.5 + i * 5))
        y += 20
    }

    // ── KEY METRICS ──────────────────────────────────────────────
    y = sectionHeader(doc, '📊  Key Skin Metrics', y, pw, m)

    const metrics = [
        ['Skin Type', quizData?.skinType || '–'],
        ['Estimated Skin Age', cam?.ageMismatch?.estimatedSkinAge ? `~${cam.ageMismatch.estimatedSkinAge} yrs` : quizData?.age ? `${quizData.age} yrs` : '–'],
        ['Hydration Level', cam?.hydrationEstimate?.label || '–'],
        ['Oiliness', cam?.oilZones?.label || '–'],
        ['Acne Risk', cam?.acneSeverity?.label || '–'],
        ['Barrier Health', cam?.barrierHealth?.label || '–'],
    ]

    const cols = 3
    const cellW = (pw - 2 * m - (cols - 1) * 4) / cols
    const cellH = 17
    metrics.forEach((met, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const mx = m + col * (cellW + 4)
        const my = y + row * (cellH + 4)
        doc.setFillColor(...PL)
        doc.roundedRect(mx, my, cellW, cellH, 3, 3, 'F')
        doc.setTextColor(...GRAY)
        doc.setFontSize(7)
        doc.setFont('helvetica', 'normal')
        doc.text(met[0], mx + 4, my + 5.5)
        doc.setTextColor(...DARK)
        doc.setFontSize(9)
        doc.setFont('helvetica', 'bold')
        const val = String(met[1]).replace(/^./, s => s.toUpperCase())
        doc.text(val.substring(0, 22), mx + 4, my + 12.5)
    })
    y += Math.ceil(metrics.length / cols) * (cellH + 4) + 6

    // ── PROGRESS VS PREVIOUS ─────────────────────────────────────
    if (prevAnalysis?.overallScore !== undefined && rawScore !== undefined) {
        y = newPageIfNeeded(doc, y, ph)
        y = sectionHeader(doc, '📈  Progress vs Previous Analysis', y, pw, m)

        const diffColor = scoreDiff > 0 ? [16, 185, 129] : scoreDiff < 0 ? [239, 68, 68] : [...GRAY]
        const diffText = scoreDiff > 0 ? `▲ +${scoreDiff} Improved` : scoreDiff < 0 ? `▼ ${scoreDiff} Declined` : '→ No Change'

        autoTable(doc, {
            startY: y,
            head: [['', 'Previous Score', 'Current Score', 'Change']],
            body: [['Overall Score', `${prevAnalysis.overallScore}/${scoreMax}`, `${rawScore}/${scoreMax}`, diffText]],
            margin: { left: m, right: m },
            styles: { fontSize: 9, cellPadding: 4, textColor: TEXT },
            headStyles: { fillColor: LGRAY, textColor: [...DARK], fontStyle: 'bold', fontSize: 9 },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 50 },
                3: { textColor: diffColor, fontStyle: 'bold' }
            },
            theme: 'grid'
        })
        y = doc.lastAutoTable.finalY + 8
    }

    // ── 32-POINT CAMERA ANALYSIS ─────────────────────────────────
    if (camEntries.length > 0) {
        y = newPageIfNeeded(doc, y, ph)
        y = sectionHeader(doc, '📸  32-Point AI Camera Analysis', y, pw, m)

        const camRows = camEntries.map(([key, val]) => {
            const score = val?.score ?? val?.percentage ?? null
            const max = key === 'hydrationEstimate' ? 100 : 10
            const valStr = val?.label || (score !== null ? `${score}/${max}` : val?.level || val?.impact || '–')
            const note = val?.note || (val?.zones ? `Zones: ${val.zones.join(', ')}` : val?.reportedAge !== undefined ? `Reported: ${val.reportedAge} / Est: ${val.estimatedSkinAge}` : '') || ''
            return [fmtLabel(key), valStr, note]
        })

        autoTable(doc, {
            startY: y,
            head: [['Parameter', 'Result', 'Notes']],
            body: camRows,
            margin: { left: m, right: m },
            styles: { fontSize: 8.5, cellPadding: 3.5, textColor: TEXT },
            headStyles: { fillColor: P, textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: PL, cellWidth: 58 },
                1: { cellWidth: 36, fontStyle: 'bold', textColor: PD },
                2: { cellWidth: 'auto', textColor: GRAY }
            },
            alternateRowStyles: { fillColor: [249, 252, 253] },
            theme: 'grid'
        })
        y = doc.lastAutoTable.finalY + 8
    }

    // ── LIFESTYLE & QUIZ DATA ────────────────────────────────────
    if (quizEntries.length > 0) {
        y = newPageIfNeeded(doc, y, ph)
        y = sectionHeader(doc, '🧘  Lifestyle & Quiz Data', y, pw, m)

        const qLabels = {
            skinType: 'Skin Type', concerns: 'Concerns', sensitivityLevel: 'Sensitivity Level',
            routineLevel: 'Routine Level', diet: 'Diet', waterIntake: 'Water Intake',
            stressLevel: 'Stress Level', sleepHours: 'Sleep Hours', sunExposure: 'Sun Exposure',
            pollutionLevel: 'Pollution Level', junkIntake: 'Junk Food Intake', sugarIntake: 'Sugar Intake'
        }
        const qRows = quizEntries.map(([k, v]) => [
            qLabels[k] || fmtLabel(k),
            Array.isArray(v) ? v.join(', ') : String(v ?? '–')
        ])

        autoTable(doc, {
            startY: y,
            head: [['Lifestyle Factor', 'Your Answer']],
            body: qRows,
            margin: { left: m, right: m },
            styles: { fontSize: 8.5, cellPadding: 3.5, textColor: TEXT },
            headStyles: { fillColor: [29, 78, 216], textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: [240, 249, 255], cellWidth: 65 },
                1: { cellWidth: 'auto' }
            },
            alternateRowStyles: { fillColor: [248, 250, 255] },
            theme: 'grid'
        })
        y = doc.lastAutoTable.finalY + 8
    }

    // ── RECOMMENDED PRODUCTS ─────────────────────────────────────
    const recs = profile?.aiRecommendations?.filter(r => r.product) || []
    if (recs.length > 0) {
        y = newPageIfNeeded(doc, y, ph)
        y = sectionHeader(doc, '🛍️  Recommended Products', y, pw, m)

        const prodRows = recs.map(r => [
            r.product.name || 'N/A',
            r.product.currentPrice ? `Rs. ${r.product.currentPrice}` : '–',
            r.reason || '–'
        ])

        autoTable(doc, {
            startY: y,
            head: [['Product', 'Price', 'Why Recommended']],
            body: prodRows,
            margin: { left: m, right: m },
            styles: { fontSize: 8.5, cellPadding: 3.5, textColor: TEXT },
            headStyles: { fillColor: [139, 92, 246], textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 62 },
                1: { cellWidth: 22, textColor: PD, fontStyle: 'bold' },
                2: { cellWidth: 'auto' }
            },
            alternateRowStyles: { fillColor: [250, 245, 255] },
            theme: 'grid'
        })
        y = doc.lastAutoTable.finalY + 8
    }

    // ── SPECIALIST NOTES & DIET ──────────────────────────────────
    if (isReviewed && specialistFields && specialistFields.length > 0) {
        y = newPageIfNeeded(doc, y, ph)
        y = sectionHeaderColored(doc, '👩‍⚕️  Specialist\'s Notes & Diet Plan', y, pw, m, GREEN)

        const specRows = specialistFields.map(f => [
            f.key ? String(f.key).replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()) : '–',
            f.value ? String(f.value) : '–'
        ])

        autoTable(doc, {
            startY: y,
            head: [['Note / Field', 'Details']],
            body: specRows,
            margin: { left: m, right: m },
            styles: { fontSize: 8.5, cellPadding: 3.5, textColor: TEXT },
            headStyles: { fillColor: GREEN, textColor: WHITE, fontStyle: 'bold', fontSize: 9 },
            columnStyles: {
                0: { fontStyle: 'bold', fillColor: GL, cellWidth: 65 },
                1: { cellWidth: 'auto' }
            },
            alternateRowStyles: { fillColor: [247, 254, 251] },
            theme: 'grid'
        })
        y = doc.lastAutoTable.finalY + 8
    }

    // ── PERSONALISED SKINCARE ROUTINE ────────────────────────────
    if (isReviewed && skinRoutine) {
        const sessions = [
            { label: '🌅  Morning Routine', steps: skinRoutine.morning || [] },
            { label: '🌇  Evening Routine', steps: skinRoutine.evening || [] },
            { label: '🌙  Night Routine', steps: skinRoutine.night || [] },
        ].filter(s => s.steps.length > 0)

        if (sessions.length > 0) {
            y = newPageIfNeeded(doc, y, ph)
            y = sectionHeaderColored(doc, '✨  Personalised Skincare Routine', y, pw, m, PURPLE)

            sessions.forEach(session => {
                y = newPageIfNeeded(doc, y, ph, 30)

                // Session sub-header
                doc.setFillColor(...PRL)
                doc.roundedRect(m, y, pw - 2 * m, 9, 2, 2, 'F')
                doc.setTextColor(...PURPLE)
                doc.setFontSize(9.5)
                doc.setFont('helvetica', 'bold')
                doc.text(session.label, m + 4, y + 6)
                y += 12

                const stepRows = session.steps.map((step, idx) => [
                    `${idx + 1}`,
                    step.productType || step.step || '–',
                    step.description || '–',
                    step.recommendedProduct?.name || '–'
                ])

                autoTable(doc, {
                    startY: y,
                    head: [['#', 'Step', 'Instructions', 'Product']],
                    body: stepRows,
                    margin: { left: m, right: m },
                    styles: { fontSize: 8, cellPadding: 3, textColor: TEXT },
                    headStyles: { fillColor: PURPLE, textColor: WHITE, fontStyle: 'bold', fontSize: 8.5 },
                    columnStyles: {
                        0: { cellWidth: 8, halign: 'center', fontStyle: 'bold', textColor: [...PURPLE] },
                        1: { cellWidth: 38, fontStyle: 'bold' },
                        2: { cellWidth: 'auto' },
                        3: { cellWidth: 42, textColor: PD, fontStyle: 'bold' }
                    },
                    alternateRowStyles: { fillColor: [250, 245, 255] },
                    theme: 'grid'
                })
                y = doc.lastAutoTable.finalY + 6
            })
            y += 4
        }
    }

    // ── DISCLAIMER ───────────────────────────────────────────────
    y = newPageIfNeeded(doc, y, ph, 22)
    doc.setFillColor(255, 251, 235)
    doc.roundedRect(m, y, pw - 2 * m, 14, 3, 3, 'F')
    doc.setDrawColor(253, 230, 138)
    doc.setLineWidth(0.4)
    doc.roundedRect(m, y, pw - 2 * m, 14, 3, 3, 'S')
    doc.setTextColor(146, 64, 14)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'italic')
    doc.text('⚠  This AI analysis is for informational purposes only and does not constitute medical advice.', m + 4, y + 5.5)
    doc.text('      Please consult a certified dermatologist for professional skin care guidance.', m + 4, y + 10.5)

    // ── FOOTER ON ALL PAGES ──────────────────────────────────────
    const total = doc.internal.getNumberOfPages()
    for (let i = 1; i <= total; i++) {
        doc.setPage(i)
        doc.setFillColor(...P)
        doc.rect(0, ph - 10, pw, 10, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(7)
        doc.setFont('helvetica', 'normal')
        doc.text('Rabt Naturals – Personalized Care, Naturally.  |  rabtnaturals.com', pw / 2, ph - 4, { align: 'center' })
        doc.text(`Page ${i} / ${total}`, pw - m, ph - 4, { align: 'right' })
    }

    const safeName = (displayName || 'Skin').replace(/[^a-zA-Z0-9]/g, '_')
    doc.save(`RabtNaturals_SkinReport_${safeName}.pdf`)
}

export default generateSkinAnalysisReportPDF
