export async function serpSearch({ query, apiKey, engine = 'google', num = 8 }) {
  const params = new URLSearchParams({
    q: query,
    api_key: apiKey,
    engine,
    num: String(num),
    hl: 'en',
    gl: 'in',
  })
  const res = await fetch(`/api/serp?${params}`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`SERP ${res.status}: ${text.slice(0, 300)}`)
  }
  return res.json()
}

export function buildTrendQueries(topicLabel) {
  const t = topicLabel || 'graphic tee'
  return [
    { id: 'bestseller',  label: 'Amazon Bestsellers',   query: `${t} tshirt bestseller amazon india 2025` },
    { id: 'trending',    label: 'Trending Designs',      query: `${t} graphic tee design trending 2025` },
    { id: 'instagram',   label: 'Instagram / Social',    query: `${t} fashion streetwear instagram popular` },
    { id: 'x-twitter',  label: 'X / Twitter Buzz',      query: `${t} apparel tshirt trending twitter buy` },
    { id: 'niche',       label: 'Niche & Independent',   query: `${t} independent brand tshirt design sell` },
  ]
}

export function extractResults(data) {
  const organic  = (data.organic_results  ?? []).slice(0, 6)
  const shopping = (data.shopping_results ?? []).slice(0, 5)
  const related  = (data.related_searches ?? []).slice(0, 6).map(r => r.query)

  const items = [
    ...organic.map(r  => ({ type:'organic',   title: r.title ?? '', snippet: r.snippet ?? '', source: r.displayed_link ?? '' })),
    ...shopping.map(r => ({ type:'shopping',  title: r.title ?? '', price: r.price ?? '',    rating: r.rating ?? '',          source: r.source ?? r.seller ?? '' })),
  ]
  return { items, related }
}

export function formatResultsForContext(searchResults) {
  return searchResults
    .filter(sr => sr.data?.items?.length)
    .map(sr => {
      const lines = sr.data.items.map(item =>
        item.type === 'shopping'
          ? `  • [PRODUCT] ${item.title}${item.price ? ` — ${item.price}` : ''}${item.rating ? ` ★${item.rating}` : ''} via ${item.source}`
          : `  • ${item.title}: ${item.snippet} (${item.source})`
      )
      const rel = sr.data.related.length ? `\n  Related searches: ${sr.data.related.join(' · ')}` : ''
      return `### ${sr.label} — "${sr.query}"\n${lines.join('\n')}${rel}`
    })
    .join('\n\n')
}
