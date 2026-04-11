/**
 * Unified file extractor: PDF → pdfjs, DOCX → mammoth, image → Tesseract
 * All run in the browser — no backend required.
 */

export async function extractText(file, onStatus) {
  const ext = file.name.split('.').pop().toLowerCase()
  const mime = file.type

  if (ext === 'pdf' || mime === 'application/pdf') {
    return extractPDF(file, onStatus)
  }
  if (ext === 'docx' || ext === 'doc' || mime.includes('wordprocessingml') || mime.includes('msword')) {
    return extractDOCX(file, onStatus)
  }
  if (['jpg', 'jpeg', 'png'].includes(ext) || mime.startsWith('image/')) {
    return extractImage(file, onStatus)
  }
  throw new Error(`Unsupported file type: .${ext}`)
}

async function extractPDF(file, onStatus) {
  onStatus?.('Loading PDF engine…')
  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const totalPages = pdf.numPages
  let text = ''

  for (let i = 1; i <= totalPages; i++) {
    onStatus?.(`Extracting page ${i} of ${totalPages}…`)
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map(item => item.str).join(' ')
    text += pageText + '\n'
  }
  return text.trim()
}

async function extractDOCX(file, onStatus) {
  onStatus?.('Extracting Word document…')
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value.trim()
}

async function extractImage(file, onStatus) {
  onStatus?.('Running OCR on image…')
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker('eng', 1, {
    logger: m => {
      if (m.status === 'recognizing text') {
        onStatus?.(`OCR progress: ${Math.round(m.progress * 100)}%`)
      }
    }
  })
  const url = URL.createObjectURL(file)
  const { data: { text } } = await worker.recognize(url)
  await worker.terminate()
  URL.revokeObjectURL(url)
  return text.trim()
}
