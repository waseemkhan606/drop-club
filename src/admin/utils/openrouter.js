const BASE_URL = 'https://openrouter.ai/api/v1'

export const IMAGE_MODEL_DEFAULT = 'google/gemini-3.1-flash-image-preview'

export const IMAGE_MODELS = [
  { id: 'google/gemini-2.5-flash-image',         label: 'Nano Banana — Gemini 2.5 Flash Image (cheapest)' },
  { id: 'google/gemini-3.1-flash-image-preview', label: 'Nano Banana 2 — Gemini 3.1 Flash Image (default)' },
  { id: 'google/gemini-3-pro-image-preview',     label: 'Nano Banana Pro — Gemini 3 Pro Image (highest quality)' },
]

export const MODELS = [
  { id: 'google/gemini-2.5-flash',           label: 'Gemini 2.5 Flash — best for creative briefs' },
  { id: 'google/gemini-2.5-flash-lite',      label: 'Gemini 2.5 Flash Lite — fast, cheaper' },
  { id: 'google/gemini-2.0-flash-001',       label: 'Gemini 2.0 Flash — reliable workhorse' },
  { id: 'google/gemini-2.0-flash-lite-001',  label: 'Gemini 2.0 Flash Lite — lightest / cheapest' },
]

export async function streamCompletion({ model, systemPrompt, userPrompt, onToken, onDone, signal }) {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!apiKey || apiKey === 'your-openrouter-key-here') {
    throw new Error('VITE_OPENROUTER_API_KEY not set. Add it to your .env file.')
  }

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Drop Club OPS Centre',
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userPrompt },
      ],
    }),
    signal,
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`OpenRouter error ${res.status}: ${err}`)
  }

  const reader  = res.body.getReader()
  const decoder = new TextDecoder()
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const raw   = decoder.decode(value, { stream: true })
    const lines = raw.split('\n').filter((l) => l.startsWith('data: '))

    for (const line of lines) {
      const payload = line.slice(6).trim()
      if (payload === '[DONE]') { onDone?.(full); return full }
      try {
        const json  = JSON.parse(payload)
        const token = json.choices?.[0]?.delta?.content ?? ''
        if (token) { full += token; onToken?.(token, full) }
      } catch { /* malformed chunk, skip */ }
    }
  }

  onDone?.(full)
  return full
}

export async function generateImage({ model = IMAGE_MODEL_DEFAULT, prompt }) {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!apiKey || apiKey === 'your-openrouter-key-here') {
    throw new Error('VITE_OPENROUTER_API_KEY not set.')
  }

  console.log('[generateImage] model:', model)
  console.log('[generateImage] prompt (first 120 chars):', prompt.slice(0, 120))

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Drop Club OPS Centre',
    },
    body: JSON.stringify({
      model,
      stream: false,
      // Try every known parameter name — different OR versions honour different ones
      modalities: ['image', 'text'],
      response_modalities: ['TEXT', 'IMAGE'],
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    console.error('[generateImage] HTTP error:', res.status, err)
    throw new Error(`OpenRouter ${res.status}: ${err}`)
  }

  const data = await res.json()
  console.log('[generateImage] raw response:', JSON.stringify(data, null, 2))

  // ── DALL-E / images endpoint style ──────────────────────────────────────────
  if (data.data?.[0]?.url)        return data.data[0].url
  if (data.data?.[0]?.b64_json)   return `data:image/png;base64,${data.data[0].b64_json}`

  const choice = data.choices?.[0]
  const msg    = choice?.message ?? {}

  // ── OpenRouter custom field: message.images (used by Gemini image models) ──
  if (Array.isArray(msg.images) && msg.images.length > 0) {
    const url = msg.images[0]?.image_url?.url
    if (url) return url
  }

  // ── Native Gemini parts passthrough ────────────────────────────────────────
  if (Array.isArray(msg.parts)) {
    const imgPart = msg.parts.find(p => p.inlineData)
    if (imgPart?.inlineData?.data) {
      const { mimeType = 'image/png', data: b64 } = imgPart.inlineData
      return `data:${mimeType};base64,${b64}`
    }
  }

  const content = msg.content

  // ── OpenAI-style content string ─────────────────────────────────────────────
  if (typeof content === 'string' && content.length > 0) {
    if (content.startsWith('data:') || content.startsWith('http')) return content
    if (content.length > 200) return `data:image/png;base64,${content}`
  }

  // ── OpenAI-style content array ───────────────────────────────────────────────
  if (Array.isArray(content)) {
    const imgBlock = content.find(b => b.type === 'image_url')
    if (imgBlock?.image_url?.url) return imgBlock.image_url.url

    const inlineBlock = content.find(b => b.type === 'image' || b.inlineData)
    if (inlineBlock) {
      const d = inlineBlock.inlineData ?? inlineBlock
      if (d.data && d.mimeType) return `data:${d.mimeType};base64,${d.data}`
    }
  }

  console.error('[generateImage] could not find image. message keys:', Object.keys(msg).join(', '), '| finish_reason:', choice?.finish_reason)
  throw new Error('No image found in response — see console')
}
