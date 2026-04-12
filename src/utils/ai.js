/**
 * Groq API integration for FORT.
 * Sends extracted document text, returns structured clause analysis.
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

const SYSTEM_PROMPT = `You are an expert legal document analyst helping non-lawyers in India understand their legal documents.
Your job is to analyze legal documents and identify risky clauses in plain, simple language.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no preamble, no explanation outside the JSON.

Return exactly this structure:
{
  "document_type": "Rental Agreement | Employment Contract | NDA | Service Agreement | Loan Agreement | Other",
  "overall_score": <calculated integer 0-100 based on weighted formula below>,
  "top_findings": ["finding 1 under 15 words", "finding 2 under 15 words", "finding 3 under 15 words"],
  "missing_clauses": ["clause name", "clause name"],
  "clauses": [
    {
      "clause_type": "string — type of clause",
      "exact_quote": "copy the exact text from the document, word for word",
      "risk_score": 0-100,
      "risk_level": "high | moderate | low",
      "plain_english": "explain in 1-2 sentences what this means for the user",
      "why_risky": "explain why this is risky or unfair",
      "negotiation_tip": "practical advice on how to negotiate or push back",
      "trap_type": "auto_renewal | hidden_fee | data_sharing | one_sided_termination | ip_overreach | unilateral_modification | null"
    }
  ],
  "complex_terms": [
    { "term": "legal word", "definition": "plain English definition" }
  ]
}

Risk scoring (higher = more risk):
- Legal Fairness (30 pts): one-sided clauses, unusual terms, power imbalance
- Clarity (20 pts): ambiguous language, undefined terms, vague scope  
- Financial Exposure (25 pts): penalties, unlimited liability, hidden fees
- Rights & Freedoms (25 pts): non-compete scope, IP ownership, termination rights

Overall score rules - calculate precisely, never default to 60:
- Weight 1: Average score of high risk clauses x 0.40
- Weight 2: Trap types detected (each trap adds 5pts) x 0.20
- Weight 3: Power imbalance across all clauses x 0.20
- Weight 4: Number of missing standard clauses x 0.20
- 0-30: Safe document
- 31-50: Minor concerns
- 51-69: Moderate risk
- 70-85: High risk
- 86-100: Dangerous, do not sign
- If 3+ high risk clauses found: score MUST exceed 70
- If all clauses low risk: score MUST be below 40
- NEVER return 60 as a default
Extract EVERY distinct clause. Be thorough. Use Indian legal context.`

function buildPrompt(text, language) {
  const langNote = language !== 'en'
    ? `\n\nIMPORTANT: Respond in ${LANGUAGE_NAMES[language]} for all plain_english, why_risky, negotiation_tip, and top_findings fields. Keep clause_type and document_type in English.`
    : ''

  return `Analyze this legal document and return JSON as specified.${langNote}

DOCUMENT TEXT:
${text.slice(0, 2500)}`
}

const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
  kn: 'Kannada',
}

function sanitizeJSON(raw) {
  // Strip markdown fences
  let text = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '')
  // Extract from first { to last }
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON object found in response')
  text = text.slice(start, end + 1)
  // Replace control characters (except \t \n \r)
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ')
  // Fix unescaped newlines inside string values
  text = text.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match) => {
    return match.replace(/\n/g, '\\n').replace(/\r/g, '\\r')
  })
  return text
}

function parseWithFallbacks(raw) {
  // Layer 1: direct parse
  try {
    return JSON.parse(raw)
  } catch (_) {}

  // Layer 2: sanitize then parse
  try {
    const sanitized = sanitizeJSON(raw)
    return JSON.parse(sanitized)
  } catch (_) {}

  // Layer 3: aggressive clean
  try {
    const sanitized = sanitizeJSON(raw)
    const cleaned = sanitized.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']')
    return JSON.parse(cleaned)
  } catch (e) {
    throw new Error(`Could not parse AI response. Raw: ${raw.slice(0, 200)}`)
  }
}

export async function analyzeDocument(text, language = 'en') {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) throw new Error('VITE_GROQ_API_KEY is not set. Add it to your .env file.')

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      max_tokens: 3000,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildPrompt(text, language) },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Groq API error: ${response.status}`)
  }

  const data = await response.json()
  const raw = data?.choices?.[0]?.message?.content || ''
  const parsed = parseWithFallbacks(raw)

  // Normalize & guard
  parsed.clauses = (parsed.clauses || []).filter(Boolean).map(c => ({
    clause_type:      c.clause_type || 'Clause',
    exact_quote:      c.exact_quote || '',
    risk_score:       Number(c.risk_score) || 0,
    risk_level:       c.risk_level || 'low',
    plain_english:    c.plain_english || '',
    why_risky:        c.why_risky || '',
    negotiation_tip:  c.negotiation_tip || '',
    trap_type:        c.trap_type !== 'null' ? c.trap_type : null,
  }))

  parsed.overall_score   = Number(parsed.overall_score) || 0
  parsed.top_findings    = parsed.top_findings || []
  parsed.missing_clauses = parsed.missing_clauses || []
  parsed.complex_terms   = parsed.complex_terms || []
  parsed.document_type   = parsed.document_type || 'Document'

  return parsed
}
