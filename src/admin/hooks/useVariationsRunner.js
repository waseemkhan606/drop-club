import { useState, useRef, useCallback } from 'react'
import { streamCompletion } from '../utils/openrouter'

const VARIATION_DIRECTIVES = [
  '',  // A — pure prompt, no modifier
  '\n\n[VARIATION DIRECTIVE: Push the tone — bolder, more opinionated, sharper edges. More conviction, less hedging. Same brand voice, more voltage.]',
  '\n\n[VARIATION DIRECTIVE: Strip it back. Quieter confidence. Fewer words, more impact. Every line should earn its place. Restraint is the whole point.]',
]

export function useVariationsRunner() {
  const [variations, setVariations] = useState([])
  const [status,     setStatus]     = useState('idle')  // idle | running | done | error
  const [error,      setError]      = useState(null)
  const abortRef = useRef(null)

  const run = useCallback(async ({ model, systemPrompt, userPrompt, context, count = 3 }) => {
    setStatus('running')
    setError(null)

    const controller = new AbortController()
    abortRef.current = controller

    const labels = ['A', 'B', 'C'].slice(0, count)
    setVariations(labels.map((label, i) => ({ id: i, label, output: '', done: false })))

    const fullUser = context
      ? `${userPrompt}\n\n--- CONTEXT FROM PREVIOUS AGENTS ---\n${context}`
      : userPrompt

    try {
      await Promise.all(
        labels.map((_, i) =>
          streamCompletion({
            model,
            systemPrompt,
            userPrompt: fullUser + VARIATION_DIRECTIVES[i],
            signal: controller.signal,
            onToken: (_, full) =>
              setVariations(prev => prev.map(v => v.id === i ? { ...v, output: full } : v)),
            onDone: full =>
              setVariations(prev => prev.map(v => v.id === i ? { ...v, output: full, done: true } : v)),
          })
        )
      )
      setStatus('done')
    } catch (e) {
      if (e.name !== 'AbortError') { setError(e.message); setStatus('error') }
      else setStatus('idle')
    }
  }, [])

  const abort  = useCallback(() => { abortRef.current?.abort(); setStatus('idle') }, [])
  const reset  = useCallback(() => { abortRef.current?.abort(); setStatus('idle'); setVariations([]); setError(null) }, [])

  return { variations, status, error, run, abort, reset }
}
