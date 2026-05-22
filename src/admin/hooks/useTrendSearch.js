import { useState, useCallback } from 'react'
import { serpSearch, extractResults } from '../utils/serp'

export function useTrendSearch() {
  const [searches, setSearches] = useState([])  // [{id, label, query, status, data, error}]
  const [status,   setStatus]   = useState('idle')
  const [error,    setError]    = useState(null)

  const run = useCallback(async ({ queries, apiKey }) => {
    if (!apiKey) { setError('SerpAPI key is required'); return }
    setStatus('searching')
    setError(null)
    setSearches(queries.map(q => ({ ...q, status:'pending', data:null, error:null })))

    const settled = await Promise.allSettled(
      queries.map(async (q, i) => {
        try {
          const raw  = await serpSearch({ query: q.query, apiKey })
          const data = extractResults(raw)
          setSearches(prev => prev.map((s, idx) => idx === i ? { ...s, status:'done', data } : s))
        } catch (e) {
          setSearches(prev => prev.map((s, idx) => idx === i ? { ...s, status:'error', error: e.message } : s))
          throw e
        }
      })
    )

    const allFailed = settled.every(r => r.status === 'rejected')
    if (allFailed) {
      setError(settled[0].reason?.message ?? 'All searches failed')
      setStatus('error')
    } else {
      setStatus('done')
    }
  }, [])

  const reset = useCallback(() => {
    setSearches([])
    setStatus('idle')
    setError(null)
  }, [])

  return { searches, status, error, run, reset }
}
