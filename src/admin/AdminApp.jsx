import { useEffect, useRef, useState, useCallback } from 'react'
import brandBrief from './data/skills.md?raw'
import { PIPELINE_AGENTS, OPERATIONS_LOGS, MOCK_ORDERS, ROLE_COLORS, CREATIVE_ANGLES } from './data/agents'
import DesignAgentWorkspace from './components/DesignAgentWorkspace'
import { TOPIC_CATEGORIES, ALL_TOPICS } from './data/topics'
import { MODELS } from './utils/openrouter'
import { buildTrendQueries, formatResultsForContext } from './utils/serp'
import { useVariationsRunner } from './hooks/useVariationsRunner'
import { useTrendSearch } from './hooks/useTrendSearch'

// ── Shared styles ─────────────────────────────────────────────────────────────
const labelStyle    = { fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#444', display:'block', marginBottom:6 }
const selectStyle   = { width:'100%', background:'#111', border:'1px solid rgba(255,255,255,0.08)', borderRadius:6, color:'#F5F5F5', padding:'8px 10px', fontFamily:"'Inter',sans-serif", fontSize:'0.78rem', outline:'none', cursor:'pointer' }
const textareaStyle = { width:'100%', background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.08)', borderRadius:6, color:'rgba(245,245,245,0.85)', padding:'10px 12px', fontFamily:"'JetBrains Mono',monospace", fontSize:'0.72rem', lineHeight:1.7, resize:'vertical', outline:'none', boxSizing:'border-box' }

// ── Tiny UI ───────────────────────────────────────────────────────────────────
function StatusDot({ status }) {
  const c = { idle:'rgba(255,255,255,0.18)', running:'#E8000D', done:'#22C55E', error:'#EF4444' }
  return (
    <span style={{ position:'relative', display:'inline-flex', alignItems:'center', justifyContent:'center', width:10, height:10 }}>
      {status === 'running' && <span style={{ position:'absolute', inset:0, borderRadius:'50%', background:'#E8000D', opacity:0.4, animation:'pulse 1.2s ease-in-out infinite' }} />}
      <span style={{ width:8, height:8, borderRadius:'50%', background:c[status]??c.idle, position:'relative', zIndex:1 }} />
    </span>
  )
}

function Badge({ label, color }) {
  return <span style={{ fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', padding:'2px 8px', borderRadius:'999px', border:`1px solid ${color}35`, color, background:`${color}10`, fontFamily:"'Inter',sans-serif" }}>{label}</span>
}

function Spinner() {
  return <span style={{ display:'inline-flex', gap:4 }}>{[0,1,2].map(i=><span key={i} style={{ width:4, height:4, borderRadius:'50%', background:'#E8000D', display:'inline-block', animation:`blink 1.2s ease-in-out ${i*0.2}s infinite` }}/>)}</span>
}

// ── Top Bar ───────────────────────────────────────────────────────────────────
function TopBar({ pipelineRunning, onRunPipeline, onReset }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-GB',{hour12:false}))
    tick(); const id = setInterval(tick,1000); return ()=>clearInterval(id)
  },[])

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', height:52, borderBottom:'1px solid rgba(255,255,255,0.06)', background:'#0D0D0D', flexShrink:0 }}>
      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
        <a href="/" style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.95rem', color:'#F5F5F5', letterSpacing:'-0.02em', textDecoration:'none' }}>DROP CLUB</a>
        <span style={{ color:'rgba(255,255,255,0.1)' }}>//</span>
        <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.14em', textTransform:'uppercase', color:'#444' }}>OPS CENTRE</span>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#22C55E', display:'inline-block', animation:'pulse 2s ease-in-out infinite' }}/>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:'#22C55E' }}>LIVE</span>
        </div>
        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.78rem', color:'#333', letterSpacing:'0.05em' }}>{time}</span>
        <button
          onClick={onReset}
          style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.62rem', letterSpacing:'0.07em', textTransform:'uppercase', padding:'7px 14px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'#333', cursor:'pointer', transition:'all 250ms ease' }}
        >
          NEW DROP
        </button>
        <button
          onClick={onRunPipeline} disabled={pipelineRunning}
          style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.7rem', letterSpacing:'0.07em', textTransform:'uppercase', padding:'7px 18px', borderRadius:'999px', border:'none', cursor:pipelineRunning?'not-allowed':'pointer', background:pipelineRunning?'rgba(232,0,13,0.1)':'#E8000D', color:pipelineRunning?'#E8000D':'#fff', opacity:pipelineRunning?0.6:1, transition:'all 250ms ease' }}
        >
          {pipelineRunning ? '● PIPELINE RUNNING...' : 'RUN FULL PIPELINE'}
        </button>
      </div>
    </div>
  )
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ agentStatuses, approvedIds, selectedId, onSelect }) {
  return (
    <div style={{ width:208, flexShrink:0, borderRight:'1px solid rgba(255,255,255,0.06)', display:'flex', flexDirection:'column', overflowY:'auto' }}>
      <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.14em', textTransform:'uppercase', color:'#2a2a2a', padding:'14px 14px 8px' }}>PIPELINE</p>
      {PIPELINE_AGENTS.map((agent,i)=>{
        const status   = agentStatuses[agent.id] ?? 'idle'
        const approved = approvedIds.has(agent.id)
        const isSel    = selectedId === agent.id
        const rc       = ROLE_COLORS[agent.role]
        return (
          <button key={agent.id} onClick={()=>onSelect(agent.id)} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', border:'none', background:isSel?'rgba(232,0,13,0.06)':'transparent', cursor:'pointer', textAlign:'left', width:'100%', borderLeft:isSel?'2px solid #E8000D':'2px solid transparent', transition:'all 120ms ease' }}>
            <StatusDot status={approved?'done':status}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.74rem', color:isSel?'#F5F5F5':'#777', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{agent.name}</div>
              <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', color:rc, fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase' }}>{agent.role}</div>
            </div>
            {approved && <span style={{ fontSize:'0.6rem', color:'#22C55E' }}>✓</span>}
            {!approved && <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.56rem', color:'#222' }}>{String(i+1).padStart(2,'0')}</span>}
          </button>
        )
      })}
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', margin:'6px 0' }}/>
      <button onClick={()=>onSelect('operations')} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', border:'none', background:selectedId==='operations'?'rgba(20,184,166,0.06)':'transparent', cursor:'pointer', textAlign:'left', width:'100%', borderLeft:selectedId==='operations'?'2px solid #14B8A6':'2px solid transparent', transition:'all 120ms ease' }}>
        <StatusDot status="running"/>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.74rem', color:selectedId==='operations'?'#F5F5F5':'#777' }}>Operations</div>
          <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', color:'#14B8A6', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase' }}>Always On</div>
        </div>
      </button>
    </div>
  )
}

// ── Topic Selector (Brand Brief Agent only) ───────────────────────────────────
function TopicSelector({ value, onChange }) {
  return (
    <div>
      <label style={labelStyle}>Design Topic <span style={{ color:'#E8000D' }}>*</span></label>
      <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#555', marginBottom:8, lineHeight:1.5 }}>
        Select the niche or cultural movement this drop will target. This shapes the entire design direction.
      </p>
      <select value={value} onChange={e=>onChange(e.target.value)} style={{ ...selectStyle, height:38 }}>
        <option value="">— Choose a topic —</option>
        {TOPIC_CATEGORIES.map(cat=>(
          <optgroup key={cat.category} label={cat.category}>
            {cat.topics.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
          </optgroup>
        ))}
      </select>
      {value && (
        <div style={{ marginTop:8, padding:'10px 12px', borderRadius:6, background:'rgba(232,0,13,0.05)', border:'1px solid rgba(232,0,13,0.15)' }}>
          <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.68rem', color:'rgba(245,245,245,0.6)', margin:0, lineHeight:1.6 }}>
            {ALL_TOPICS.find(t=>t.id===value)?.description}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Brand Context Preview ─────────────────────────────────────────────────────
function BrandContextPreview() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border:'1px solid rgba(255,255,255,0.06)', borderRadius:8, overflow:'hidden' }}>
      <button onClick={()=>setOpen(o=>!o)} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%', padding:'10px 14px', background:'rgba(255,255,255,0.02)', border:'none', cursor:'pointer', textAlign:'left' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:'0.65rem', color:'#22C55E' }}>◈</span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#555' }}>Brand Context — skills.md</span>
          <Badge label="Always Injected" color="#22C55E"/>
        </div>
        <span style={{ color:'#333', fontSize:'0.7rem' }}>{open?'▲':'▼'}</span>
      </button>
      {open && (
        <pre style={{ padding:'14px', margin:0, fontFamily:"'JetBrains Mono',monospace", fontSize:'0.65rem', color:'rgba(245,245,245,0.4)', lineHeight:1.7, overflowX:'auto', borderTop:'1px solid rgba(255,255,255,0.04)', maxHeight:220, overflowY:'auto', whiteSpace:'pre-wrap', wordBreak:'break-word' }}>
          {brandBrief}
        </pre>
      )}
    </div>
  )
}

// ── Creative Angle Selector (Creative Brief Agent only) ───────────────────────
function CreativeAngleSelector({ value, onChange }) {
  return (
    <div>
      <label style={labelStyle}>Creative Angle <span style={{ color:'#A855F7' }}>*</span></label>
      <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#555', marginBottom:10, lineHeight:1.5 }}>
        Choose the creative register for this drop. This shapes the copy tone, visual approach, and campaign concept.
      </p>
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {CREATIVE_ANGLES.map(angle => {
          const selected = value === angle.id
          return (
            <button
              key={angle.id}
              onClick={() => onChange(selected ? '' : angle.id)}
              style={{
                display:'flex', alignItems:'flex-start', gap:12, padding:'10px 14px',
                borderRadius:8, border:`1px solid ${selected ? '#A855F7' : 'rgba(255,255,255,0.07)'}`,
                background: selected ? 'rgba(168,85,247,0.07)' : 'rgba(255,255,255,0.01)',
                cursor:'pointer', textAlign:'left', transition:'all 150ms ease',
                boxShadow: selected ? '0 0 18px rgba(168,85,247,0.15)' : 'none',
              }}
            >
              <span style={{
                width:26, height:26, borderRadius:'50%', flexShrink:0,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.9rem', lineHeight:1,
                background: selected ? '#A855F7' : 'rgba(255,255,255,0.05)',
                color: selected ? '#fff' : '#444',
                transition:'all 150ms ease',
              }}>{angle.icon}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{
                  fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.76rem',
                  color: selected ? '#F5F5F5' : '#666', marginBottom:3, transition:'color 150ms ease',
                }}>{angle.label}</div>
                <div style={{
                  fontFamily:"'Inter',sans-serif", fontSize:'0.64rem', color: selected ? 'rgba(245,245,245,0.5)' : '#333',
                  lineHeight:1.55, transition:'color 150ms ease',
                }}>{angle.description}</div>
              </div>
              {selected && <span style={{ fontSize:'0.62rem', color:'#A855F7', flexShrink:0, paddingTop:4 }}>✓</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── Trend Search Section ───────────────────────────────────────────────────────
function TrendSearchSection({ brandTopic, onResultsReady }) {
  const SERP_KEY = 'serp-api-key'
  const [apiKey,   setApiKey]   = useState(() => localStorage.getItem(SERP_KEY) || import.meta.env.VITE_SERPAPI_KEY || '')
  const [queries,  setQueries]  = useState(() => buildTrendQueries(brandTopic?.label))
  const [expanded, setExpanded] = useState(null)
  const { searches, status, error, run, reset } = useTrendSearch()

  // Update queries when brand topic changes
  useEffect(() => { setQueries(buildTrendQueries(brandTopic?.label)) }, [brandTopic?.label])

  // Bubble up formatted context when done
  useEffect(() => {
    if (status === 'done') onResultsReady(formatResultsForContext(searches))
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveKey = (k) => { setApiKey(k); try { localStorage.setItem(SERP_KEY, k) } catch {} }

  const updateQuery = (id, val) =>
    setQueries(prev => prev.map(q => q.id === id ? { ...q, query: val } : q))

  const handleSearch = () => { reset(); run({ queries, apiKey }) }

  const isDone = status === 'done'
  const isBusy = status === 'searching'

  return (
    <div style={{ border:'1px solid rgba(255,255,255,0.07)', borderRadius:8, overflow:'hidden' }}>
      {/* Header */}
      <div style={{ padding:'10px 14px', background:'rgba(255,255,255,0.02)', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:10 }}>
        <span style={{ fontSize:'0.72rem', color:'#F97316' }}>◉</span>
        <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#555' }}>Live Market Research</span>
        <Badge label="Google SERP" color="#F97316"/>
        {isDone && <Badge label={`${searches.filter(s=>s.status==='done').length} searches done`} color="#22C55E"/>}
        {isBusy && <Spinner/>}
      </div>

      <div style={{ padding:'14px', display:'flex', flexDirection:'column', gap:12 }}>
        {/* API Key */}
        <div>
          <label style={labelStyle}>SerpAPI Key</label>
          <div style={{ display:'flex', gap:8 }}>
            <input
              type="password"
              value={apiKey}
              onChange={e => saveKey(e.target.value)}
              placeholder="sk-... (get one at serpapi.com)"
              style={{ ...selectStyle, flex:1, padding:'8px 12px', borderRadius:6, fontFamily:"'JetBrains Mono',monospace", fontSize:'0.72rem' }}
            />
            {apiKey && <span style={{ alignSelf:'center', fontSize:'0.62rem', color:'#22C55E', flexShrink:0 }}>✓ set</span>}
          </div>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', color:'#2a2a2a', marginTop:5 }}>
            Free tier: 100 searches/month · serpapi.com · Add as VITE_SERPAPI_KEY in .env to skip this
          </p>
        </div>

        {/* Search queries */}
        <div>
          <label style={labelStyle}>Search Queries <span style={{ color:'#555', fontWeight:400, textTransform:'none', letterSpacing:0 }}>— edit to refine</span></label>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {queries.map(q => (
              <div key={q.id} style={{ display:'flex', gap:8, alignItems:'center' }}>
                <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', fontWeight:600, color:'#333', width:110, flexShrink:0, letterSpacing:'0.04em' }}>{q.label}</span>
                <input
                  value={q.query}
                  onChange={e => updateQuery(q.id, e.target.value)}
                  style={{ ...selectStyle, flex:1, padding:'6px 10px', fontSize:'0.7rem', fontFamily:"'JetBrains Mono',monospace", borderRadius:5 }}
                />
                {/* Per-query status dot */}
                {searches.length > 0 && (() => {
                  const s = searches.find(sr => sr.id === q.id)
                  if (!s) return null
                  const c = { pending:'#333', searching:'#E8000D', done:'#22C55E', error:'#EF4444' }[s.status] ?? '#333'
                  return <span style={{ width:6, height:6, borderRadius:'50%', background:c, flexShrink:0, animation:s.status==='searching'?'pulse 1s infinite':'' }}/>
                })()}
              </div>
            ))}
          </div>
        </div>

        {/* Action row */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <button
            onClick={handleSearch}
            disabled={isBusy || !apiKey}
            style={{ padding:'8px 18px', borderRadius:'999px', border:'none', cursor:(isBusy||!apiKey)?'not-allowed':'pointer', background:(isBusy||!apiKey)?'rgba(249,115,22,0.1)':'#F97316', color:(isBusy||!apiKey)?'#F97316':'#fff', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.72rem', letterSpacing:'0.05em', opacity:(isBusy||!apiKey)?0.5:1, transition:'all 200ms ease' }}
          >
            {isBusy ? 'SEARCHING...' : isDone ? 'SEARCH AGAIN' : 'SEARCH TRENDS'}
          </button>
          {isDone && !isBusy && (
            <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#22C55E' }}>
              ✓ Results ready — will be injected into agent context
            </span>
          )}
          {error && <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#EF4444' }}>⚠ {error}</span>}
        </div>

        {/* Results */}
        {searches.filter(s => s.status === 'done' && s.data?.items?.length).map(s => (
          <div key={s.id} style={{ border:'1px solid rgba(255,255,255,0.05)', borderRadius:6, overflow:'hidden' }}>
            <button
              onClick={() => setExpanded(expanded === s.id ? null : s.id)}
              style={{ width:'100%', padding:'8px 12px', background:'rgba(249,115,22,0.04)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:8, textAlign:'left' }}
            >
              <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'#F97316', flex:1 }}>{s.label}</span>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.58rem', color:'#333' }}>{s.data.items.length} results</span>
              <span style={{ color:'#333', fontSize:'0.62rem' }}>{expanded===s.id?'▲':'▼'}</span>
            </button>
            {expanded === s.id && (
              <div style={{ padding:'10px 12px', display:'flex', flexDirection:'column', gap:5, borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                {s.data.items.map((item, i) => (
                  <div key={i} style={{ display:'flex', gap:8 }}>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.56rem', color:'#2a2a2a', flexShrink:0, paddingTop:2 }}>
                      {item.type==='shopping'?'$':'›'}
                    </span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.66rem', color:'rgba(245,245,245,0.7)', fontWeight:500 }}>
                        {item.title}{item.price ? <span style={{ color:'#F97316', marginLeft:6 }}>{item.price}</span> : ''}
                        {item.rating ? <span style={{ color:'#EAB308', marginLeft:4 }}>★{item.rating}</span> : ''}
                      </div>
                      {item.snippet && <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', color:'#333', marginTop:2, lineHeight:1.5 }}>{item.snippet}</div>}
                      {item.source && <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.54rem', color:'#222', marginTop:2 }}>{item.source}</div>}
                    </div>
                  </div>
                ))}
                {s.data.related.length > 0 && (
                  <div style={{ marginTop:6, paddingTop:6, borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', color:'#2a2a2a', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em' }}>Related: </span>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.58rem', color:'#2a2a2a' }}>{s.data.related.join(' · ')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Configure Tab ─────────────────────────────────────────────────────────────
function ConfigTab({ agent, config, onChange, selectedTopic, onTopicChange, brandTopic, onSerpResults, selectedAngle, onAngleChange, onRun, running }) {
  const isBrandBrief    = agent.id === 'brand-brief'
  const isTrend         = agent.id === 'trend-analysis'
  const isCreativeBrief = agent.id === 'creative-brief'
  const canRun          = !isBrandBrief || selectedTopic

  return (
    <div style={{ flex:1, overflowY:'auto', padding:'18px 24px', display:'flex', flexDirection:'column', gap:16 }}>
      <BrandContextPreview/>

      {isBrandBrief    && <TopicSelector value={selectedTopic} onChange={onTopicChange}/>}
      {isTrend         && <TrendSearchSection brandTopic={brandTopic} onResultsReady={onSerpResults}/>}
      {isCreativeBrief && <CreativeAngleSelector value={selectedAngle} onChange={onAngleChange}/>}

      <div style={{ display:'flex', gap:12 }}>
        <div style={{ flex:1 }}>
          <label style={labelStyle}>Model</label>
          <select value={config.model} onChange={e=>onChange({...config,model:e.target.value})} style={selectStyle}>
            {MODELS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </div>
        <div style={{ flexShrink:0 }}>
          <label style={labelStyle}>Variations</label>
          <select value={config.varCount ?? 3} onChange={e=>onChange({...config,varCount:Number(e.target.value)})} style={{ ...selectStyle, width:80 }}>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        <label style={labelStyle}>System Prompt</label>
        <textarea value={config.systemPrompt} onChange={e=>onChange({...config,systemPrompt:e.target.value})} style={{ ...textareaStyle, minHeight:140 }} spellCheck={false}/>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        <label style={labelStyle}>User Prompt</label>
        <textarea value={config.userPrompt} onChange={e=>onChange({...config,userPrompt:e.target.value})} style={{ ...textareaStyle, minHeight:100 }} spellCheck={false}/>
      </div>

      <button
        onClick={onRun} disabled={running || !canRun}
        title={!canRun ? 'Select a design topic first' : ''}
        style={{ padding:'11px 24px', borderRadius:'999px', border:'none', cursor:(running||!canRun)?'not-allowed':'pointer', background:(running||!canRun)?'rgba(232,0,13,0.1)':'#E8000D', color:(running||!canRun)?'#E8000D':'#fff', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.8rem', letterSpacing:'0.05em', alignSelf:'flex-start', opacity:(running||!canRun)?0.5:1, transition:'all 200ms ease' }}
      >
        {running ? 'RUNNING...' : `RUN ${agent.name.toUpperCase()} AGENT`}
      </button>
    </div>
  )
}

// ── Markdown Renderer ─────────────────────────────────────────────────────────
function MdContent({ text, accentColor }) {
  const ac = accentColor || '#E8000D'

  // Parse inline: **bold** and backtick `code`
  const parseInline = (str) => {
    const parts = []
    const re = /(\*\*[^*]+\*\*|`[^`]+`)/g
    let last = 0, m
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) parts.push({ t:'text', v: str.slice(last, m.index) })
      const raw = m[0]
      if (raw.startsWith('**')) parts.push({ t:'bold', v: raw.slice(2,-2) })
      else                      parts.push({ t:'code', v: raw.slice(1,-1)  })
      last = m.index + raw.length
    }
    if (last < str.length) parts.push({ t:'text', v: str.slice(last) })
    return parts.map((p,i) => {
      if (p.t === 'bold') return <strong key={i} style={{ color:'rgba(245,245,245,0.95)', fontWeight:700 }}>{p.v}</strong>
      if (p.t === 'code') return <code   key={i} style={{ color: ac, background:'rgba(255,255,255,0.06)', padding:'1px 5px', borderRadius:3, fontSize:'0.92em' }}>{p.v}</code>
      return p.v
    })
  }

  // Group lines into blocks: heading / table / list / hr / paragraph
  const lines = text.split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (/^#{1,3}\s/.test(trimmed)) {
      const level = trimmed.match(/^(#+)/)[1].length
      const content = trimmed.replace(/^#+\s*/, '')
      blocks.push({ type:'heading', level, content })
      i++
    } else if (/^\|/.test(trimmed)) {
      // Collect table rows
      const rows = []
      while (i < lines.length && /^\|/.test(lines[i].trim())) {
        rows.push(lines[i].trim())
        i++
      }
      // First row = header, second = separator (skip), rest = body
      const parseRow = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim())
      const header = parseRow(rows[0])
      const body   = rows.slice(2).map(parseRow) // skip separator row
      blocks.push({ type:'table', header, body })
    } else if (/^[-*]\s/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^[-*]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s/, ''))
        i++
      }
      blocks.push({ type:'list', items })
    } else if (/^---+$/.test(trimmed)) {
      blocks.push({ type:'hr' })
      i++
    } else if (trimmed === '') {
      blocks.push({ type:'spacer' })
      i++
    } else {
      blocks.push({ type:'para', content: trimmed })
      i++
    }
  }

  const thStyle = { padding:'6px 10px', textAlign:'left', fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color: ac, borderBottom:`1px solid ${ac}30`, whiteSpace:'nowrap' }
  const tdStyle = { padding:'6px 10px', fontFamily:"'JetBrains Mono',monospace", fontSize:'0.66rem', color:'rgba(245,245,245,0.75)', borderBottom:'1px solid rgba(255,255,255,0.04)', verticalAlign:'top', lineHeight:1.5 }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
      {blocks.map((b, bi) => {
        if (b.type === 'spacer') return <div key={bi} style={{ height:'0.5em' }}/>
        if (b.type === 'hr')     return <div key={bi} style={{ height:1, background:'rgba(255,255,255,0.05)', margin:'8px 0' }}/>

        if (b.type === 'heading') {
          const sz = b.level === 1 ? '0.85rem' : b.level === 2 ? '0.78rem' : '0.72rem'
          const mt = b.level <= 2 ? '1.1em' : '0.7em'
          return (
            <div key={bi} style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:sz, color:'rgba(245,245,245,0.95)', letterSpacing:'-0.01em', marginTop:mt, marginBottom:'0.25em' }}>
              {parseInline(b.content)}
            </div>
          )
        }

        if (b.type === 'table') return (
          <div key={bi} style={{ overflowX:'auto', margin:'6px 0' }}>
            <table style={{ borderCollapse:'collapse', width:'100%', minWidth:320 }}>
              <thead>
                <tr>{b.header.map((h,hi) => <th key={hi} style={thStyle}>{parseInline(h)}</th>)}</tr>
              </thead>
              <tbody>
                {b.body.map((row, ri) => (
                  <tr key={ri} style={{ background: ri%2===0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}>
                    {row.map((cell, ci) => <td key={ci} style={{ ...tdStyle, ...(ci===0 ? { color:'rgba(245,245,245,0.55)', fontWeight:600, fontSize:'0.62rem' } : {}) }}>{parseInline(cell)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

        if (b.type === 'list') return (
          <ul key={bi} style={{ margin:'4px 0', paddingLeft:'1.2em', display:'flex', flexDirection:'column', gap:2 }}>
            {b.items.map((item, ii) => (
              <li key={ii} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'rgba(245,245,245,0.75)', lineHeight:1.6 }}>
                {parseInline(item)}
              </li>
            ))}
          </ul>
        )

        if (b.type === 'para') return (
          <p key={bi} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'rgba(245,245,245,0.6)', lineHeight:1.7, margin:'2px 0' }}>
            {parseInline(b.content)}
          </p>
        )

        return null
      })}
    </div>
  )
}

// ── Variation Card + Modal ────────────────────────────────────────────────────
const LABEL_COLORS = { A:'#E8000D', B:'#A855F7', C:'#3B82F6' }
const LABEL_DESCS  = { A:'Standard', B:'Bolder', C:'Restrained' }

function VariationModal({ variation, onClose, onApprove, onEdit, nextAgentName }) {
  const lc = LABEL_COLORS[variation.label]

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      onClick={onClose}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.82)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(6px)' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ width:'84vw', maxWidth:1020, height:'88vh', background:'#0D0D0D', border:`1px solid ${lc}28`, borderRadius:16, display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:`0 0 80px ${lc}18, 0 40px 80px rgba(0,0,0,0.6)` }}
      >
        {/* Modal header */}
        <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', gap:14, flexShrink:0, background:`${lc}07` }}>
          <div style={{ width:32, height:32, borderRadius:'50%', background:lc, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.88rem', color:'#fff', flexShrink:0 }}>
            {variation.label}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.92rem', color:'#F5F5F5' }}>
              Variation {variation.label} <span style={{ color:'#333', fontWeight:400 }}>—</span> {LABEL_DESCS[variation.label]}
            </div>
            <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', color:'#2a2a2a', marginTop:2, letterSpacing:'0.06em' }}>
              ESC or click outside to close
            </div>
          </div>
          <div style={{ display:'flex', gap:8, flexShrink:0 }}>
            <button
              onClick={onEdit}
              style={{ padding:'7px 16px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#666', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.7rem', letterSpacing:'0.04em' }}
            >
              EDIT
            </button>
            <button
              onClick={() => { onApprove(variation.output); onClose() }}
              style={{ padding:'7px 20px', borderRadius:'999px', border:'none', cursor:'pointer', background:'#22C55E', color:'#0A0A0A', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.7rem', letterSpacing:'0.05em' }}
            >
              APPROVE {nextAgentName ? `→ ${nextAgentName}` : '→ COMPLETE'}
            </button>
            <button
              onClick={onClose}
              style={{ width:32, height:32, borderRadius:'50%', border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'#444', cursor:'pointer', fontSize:'1rem', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal body */}
        <div style={{ flex:1, overflowY:'auto', padding:'28px 32px', wordBreak:'break-word' }}>
          {variation.output
            ? <MdContent text={variation.output} accentColor={lc}/>
            : <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.78rem', color:'#1e1e1e' }}>Generating…</span>
          }
        </div>
      </div>
    </div>
  )
}

function VariationCard({ variation, isSelected, onSelect, onExpand }) {
  const lc   = LABEL_COLORS[variation.label]
  const done = variation.done

  // Extract plain-text preview (strip markdown)
  const preview = variation.output
    ? variation.output
        .replace(/^#{1,3}\s+/gm, '')
        .replace(/\*\*/g, '')
        .replace(/^\|.+$/gm, '')
        .replace(/\n{2,}/g, ' ')
        .replace(/\n/g, ' ')
        .trim()
        .slice(0, 180)
    : ''

  return (
    <div
      onClick={() => onSelect(variation.id)}
      style={{
        flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0,
        background: '#0D0D0D',
        border: `1px solid ${isSelected ? lc : 'rgba(255,255,255,0.06)'}`,
        borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color 200ms ease, box-shadow 200ms ease',
        boxShadow: isSelected ? `0 0 24px ${lc}22, 0 0 0 1px ${lc}30` : 'none',
      }}
    >
      {/* Card header */}
      <div style={{
        padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
        background: isSelected ? `${lc}0d` : 'rgba(255,255,255,0.015)',
        transition: 'background 200ms ease',
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
          background: isSelected ? lc : 'rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700,
          fontSize: '0.78rem', color: '#fff', transition: 'background 200ms ease',
        }}>{variation.label}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.74rem', color: isSelected ? '#F5F5F5' : '#666' }}>
            Variation {variation.label}
          </div>
          <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', color: isSelected ? lc : '#333', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase' }}>
            {LABEL_DESCS[variation.label]}
          </div>
        </div>
        {done ? <span style={{ fontSize:'0.62rem', color:'#22C55E', flexShrink:0 }}>✓</span> : <Spinner/>}
      </div>

      {/* Preview text */}
      <div style={{ flex:1, padding:'14px 16px', overflow:'hidden' }}>
        {preview
          ? <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'rgba(245,245,245,0.35)', lineHeight:1.65, margin:0 }}>
              {preview}{preview.length >= 180 ? '…' : ''}
            </p>
          : <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.66rem', color:'#1e1e1e' }}>
              {done ? '—' : 'Generating…'}
            </span>
        }
      </div>

      {/* Expand button */}
      {done && (
        <button
          onClick={e => { e.stopPropagation(); onExpand(variation.id) }}
          style={{
            margin:'0 14px 14px', padding:'8px 0', borderRadius:7,
            border:`1px solid ${isSelected ? lc+'40' : 'rgba(255,255,255,0.06)'}`,
            background: isSelected ? `${lc}0a` : 'transparent',
            color: isSelected ? lc : '#444',
            cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600,
            fontSize:'0.66rem', letterSpacing:'0.07em', textTransform:'uppercase',
            transition:'all 150ms ease',
          }}
        >
          VIEW FULL REPORT →
        </button>
      )}
    </div>
  )
}

// ── Variations Display ────────────────────────────────────────────────────────
function VariationsDisplay({ variations, status, error, isApproved, approvedLabel, onApprove, nextAgentName }) {
  const [selectedId, setSelectedId]   = useState(0)
  const [modalId,    setModalId]      = useState(null)
  const [editMode,   setEditMode]     = useState(false)
  const [editedText, setEditedText]   = useState('')

  const selected    = variations[selectedId] ?? variations[0]
  const modalTarget = modalId !== null ? (variations[modalId] ?? null) : null

  const openEdit = (v) => {
    const target = v ?? selected
    setEditedText(target?.output ?? '')
    setModalId(null)
    setEditMode(true)
  }

  const allDone = variations.length > 0 && variations.every(v => v.done)

  if (status === 'idle' && variations.length === 0) {
    return (
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.72rem', color:'#1e1e1e' }}>
          — Configure and run the agent to generate variations —
        </span>
      </div>
    )
  }

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>

      {/* Edit mode — full-width textarea */}
      {editMode ? (
        <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>
          {/* Edit header */}
          <div style={{ padding:'10px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12, flexShrink:0, background:'rgba(255,255,255,0.015)' }}>
            <div style={{
              width:22, height:22, borderRadius:'50%', background: LABEL_COLORS[selected?.label],
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.68rem', color:'#fff',
            }}>{selected?.label}</div>
            <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.65rem', color:'#888', fontWeight:600 }}>
              Editing Variation {selected?.label} — refine before approving
            </span>
            <button onClick={()=>setEditMode(false)} style={{ marginLeft:'auto', fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', padding:'4px 12px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'#555', cursor:'pointer' }}>
              BACK
            </button>
          </div>
          <textarea
            value={editedText}
            onChange={e => setEditedText(e.target.value)}
            spellCheck={false}
            style={{ flex:1, resize:'none', background:'transparent', border:'none', borderBottom:'1px solid rgba(255,255,255,0.06)', outline:'none', padding:'20px 24px', fontFamily:"'JetBrains Mono',monospace", fontSize:'0.74rem', lineHeight:1.85, color:'rgba(245,245,245,0.85)', boxSizing:'border-box', width:'100%' }}
          />
          {/* Edit approve bar */}
          <div style={{ padding:'12px 20px', background:'#0D0D0D', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
            <button
              onClick={() => onApprove(editedText)}
              style={{ padding:'9px 22px', borderRadius:'999px', border:'none', cursor:'pointer', background:'#22C55E', color:'#0A0A0A', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.76rem', letterSpacing:'0.05em' }}
            >
              APPROVE EDITED VERSION {nextAgentName ? `→ ${nextAgentName}` : '→ COMPLETE'}
            </button>
            <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#333' }}>Edited content will flow to the next agent as context.</span>
          </div>
        </div>
      ) : (
        <>
          {/* Modal */}
          {modalTarget && (
            <VariationModal
              variation={modalTarget}
              onClose={() => setModalId(null)}
              onApprove={onApprove}
              onEdit={() => openEdit(modalTarget)}
              nextAgentName={nextAgentName}
            />
          )}

          {/* Variation cards */}
          <div style={{ flex:1, display:'flex', gap:12, padding:'16px 20px', minHeight:0, overflow:'hidden' }}>
            {variations.map(v => (
              <VariationCard
                key={v.id}
                variation={v}
                isSelected={selectedId === v.id}
                onSelect={setSelectedId}
                onExpand={setModalId}
              />
            ))}
          </div>

          {/* Bottom approval bar */}
          <div style={{
            padding:'12px 20px', borderTop:'1px solid rgba(255,255,255,0.06)',
            display:'flex', alignItems:'center', gap:12, flexShrink:0, background:'#0D0D0D',
          }}>
            {isApproved ? (
              <>
                <span style={{ fontSize:'0.65rem', color:'#22C55E' }}>✓</span>
                <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#22C55E', fontWeight:600 }}>
                  Variation {approvedLabel} approved — committed to pipeline context
                </span>
              </>
            ) : allDone ? (
              <>
                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                  {variations.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedId(v.id)}
                      style={{
                        width:28, height:28, borderRadius:'50%', border:`2px solid ${selectedId===v.id ? LABEL_COLORS[v.label] : 'rgba(255,255,255,0.08)'}`,
                        background: selectedId===v.id ? LABEL_COLORS[v.label] : 'transparent',
                        color:'#fff', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.7rem',
                        transition:'all 150ms ease',
                      }}
                    >{v.label}</button>
                  ))}
                </div>
                <button
                  onClick={() => onApprove(selected?.output ?? '')}
                  style={{ padding:'9px 22px', borderRadius:'999px', border:'none', cursor:'pointer', background:'#22C55E', color:'#0A0A0A', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.76rem', letterSpacing:'0.05em', transition:'all 150ms ease' }}
                >
                  APPROVE {selected?.label} {nextAgentName ? `→ ${nextAgentName}` : '→ COMPLETE'}
                </button>
                <button
                  onClick={() => openEdit(selected)}
                  style={{ padding:'9px 18px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#888', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.72rem', letterSpacing:'0.04em' }}
                >
                  EDIT FIRST
                </button>
                <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#2a2a2a', marginLeft:'auto' }}>
                  {variations.length} variation{variations.length > 1 ? 's' : ''} generated
                </span>
              </>
            ) : (
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.68rem', color:'#2a2a2a', display:'flex', alignItems:'center', gap:8 }}>
                Generating {variations.length} variations <Spinner/>
              </span>
            )}
            {error && (
              <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#EF4444', marginLeft:8 }}>⚠ {error}</span>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// ── Agent Workspace ───────────────────────────────────────────────────────────
function AgentWorkspace({ agent, pipelineContext, approvedIds, onApprove, autoRun, onAutoRunConsumed, brandTopic, onTopicSelected }) {
  const rc         = ROLE_COLORS[agent.role]
  const storageKey = `agent-config-v2-${agent.id}`
  const agentIdx   = PIPELINE_AGENTS.findIndex(a=>a.id===agent.id)
  const nextAgent  = PIPELINE_AGENTS[agentIdx+1]
  const isApproved = approvedIds.has(agent.id)

  const [tab,           setTab]   = useState('configure')
  const [selectedTopic, setTopic] = useState(brandTopic?.id ?? '')
  const [selectedAngle, setAngle] = useState('')
  const [approvedLabel, setApprovedLabel] = useState('')
  const [serpContext,   setSerpContext]   = useState('')  // injected SERP results for trend-analysis
  const [config, setConfig] = useState(() => {
    try { const s=localStorage.getItem(storageKey); if(s) return JSON.parse(s) } catch {}
    return { model:agent.defaultModel, systemPrompt:agent.systemPrompt, userPrompt:agent.userPrompt, varCount:3 }
  })

  const { variations, status, error, run, abort, reset } = useVariationsRunner()

  const handleRunRef = useRef(null)
  useEffect(() => { handleRunRef.current = handleRun })
  useEffect(() => {
    if (!autoRun) return
    onAutoRunConsumed()
    if (agent.id === 'brand-brief') { setTab('configure'); return }
    const t = setTimeout(() => handleRunRef.current?.(), 300)
    return () => clearTimeout(t)
  }, [autoRun]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveConfig = useCallback(next => {
    setConfig(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch {}
  }, [storageKey])

  useEffect(() => { if (status === 'running') setTab('variations') }, [status])

  const handleTopicChange = (id) => {
    setTopic(id)
    const topic = ALL_TOPICS.find(t => t.id === id)
    if (topic) onTopicSelected?.(topic)
  }

  const handleRun = () => {
    const topic = selectedTopic ? ALL_TOPICS.find(t => t.id === selectedTopic) : null
    const angle = selectedAngle ? CREATIVE_ANGLES.find(a => a.id === selectedAngle) : null
    const brandContext    = `## BRAND CONTEXT (Drop Club Brand Bible)\n${brandBrief}`
    const upstreamContext = PIPELINE_AGENTS.slice(0, agentIdx).filter(a=>pipelineContext[a.id]).map(a=>`## ${a.fullName} — Approved Output\n${pipelineContext[a.id]}`).join('\n\n')
    const topicContext    = topic ? `## SELECTED DESIGN TOPIC\nTopic: ${topic.label}\nDescription: ${topic.description}` : ''
    const angleContext    = angle ? `## CREATIVE ANGLE\nAngle: ${angle.label}\nDirection: ${angle.description}` : ''
    const serpSection     = serpContext ? `## LIVE MARKET RESEARCH (Google SERP Data)\n${serpContext}` : ''
    const fullContext     = [brandContext, topicContext, angleContext, upstreamContext, serpSection].filter(Boolean).join('\n\n---\n\n')

    run({ model:config.model, systemPrompt:config.systemPrompt, userPrompt:config.userPrompt, context:fullContext, count:config.varCount ?? 3 })
  }

  const handleApprove = useCallback((content) => {
    const picked = variations.find(v => v.output === content) ?? variations[0]
    setApprovedLabel(picked?.label ?? '')
    onApprove(agent.id, content)
  }, [agent.id, onApprove, variations])

  const tabs = ['configure', 'variations']

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
      {/* Header */}
      <div style={{ padding:'13px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:14, flexShrink:0 }}>
        <span style={{ fontSize:'1.3rem', color:rc, lineHeight:1 }}>{agent.icon}</span>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:4 }}>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem', color:'#F5F5F5', letterSpacing:'-0.02em', margin:0, flexShrink:0 }}>{agent.fullName}</h2>
            <Badge label={agent.role} color={rc}/>
            {isApproved                                       && <Badge label={`✓ Approved ${approvedLabel}`} color="#22C55E"/>}
            {!isApproved && status==='running'                && <Badge label="generating" color="#E8000D"/>}
            {!isApproved && status==='done'                   && <Badge label="select a variation" color="#EAB308"/>}
            {agent.id==='trend-analysis'  && serpContext        && <Badge label="SERP loaded" color="#F97316"/>}
            {agent.id==='creative-brief' && selectedAngle      && <Badge label={CREATIVE_ANGLES.find(a=>a.id===selectedAngle)?.label ?? ''} color="#A855F7"/>}
          </div>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#3a3a3a', margin:0, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{agent.description}</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {status==='running' && <button onClick={abort} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', padding:'5px 12px', borderRadius:'999px', border:'1px solid rgba(239,68,68,0.3)', background:'transparent', color:'#EF4444', cursor:'pointer' }}>STOP</button>}
          {(status==='done'||status==='error') && !isApproved && <button onClick={reset} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', padding:'5px 12px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'#555', cursor:'pointer' }}>RESET</button>}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
        {tabs.map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', padding:'9px 20px', border:'none', background:'transparent', color:tab===t?'#F5F5F5':'#333', borderBottom:tab===t?'2px solid #E8000D':'2px solid transparent', cursor:'pointer', transition:'all 120ms ease' }}>
            {t === 'variations' ? (
              <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                VARIATIONS
                {status==='running' && <Spinner/>}
                {status==='done' && !isApproved && <span style={{ width:6, height:6, borderRadius:'50%', background:'#EAB308', display:'inline-block' }}/>}
                {isApproved && <span style={{ width:6, height:6, borderRadius:'50%', background:'#22C55E', display:'inline-block' }}/>}
              </span>
            ) : t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'configure' && (
        <ConfigTab
          agent={agent}
          config={config}
          onChange={saveConfig}
          selectedTopic={selectedTopic}
          onTopicChange={handleTopicChange}
          brandTopic={brandTopic}
          onSerpResults={setSerpContext}
          selectedAngle={selectedAngle}
          onAngleChange={setAngle}
          onRun={handleRun}
          running={status==='running'}
        />
      )}
      {tab === 'variations' && (
        <VariationsDisplay
          variations={variations}
          status={status}
          error={error}
          isApproved={isApproved}
          approvedLabel={approvedLabel}
          onApprove={handleApprove}
          nextAgentName={nextAgent?.name}
        />
      )}
    </div>
  )
}

// ── Operations Panel ──────────────────────────────────────────────────────────
function OperationsPanel() {
  const [logs,setLogs]=useState([OPERATIONS_LOGS[0]])
  const idxRef=useRef(1), logRef=useRef(null)
  useEffect(()=>{ const id=setInterval(()=>{ setLogs(p=>[...p.slice(-24),OPERATIONS_LOGS[idxRef.current%OPERATIONS_LOGS.length]]); idxRef.current++ },1800); return()=>clearInterval(id) },[])
  useEffect(()=>{ if(logRef.current) logRef.current.scrollTop=logRef.current.scrollHeight },[logs])

  const metrics=[{label:'Orders',value:'79'},{label:'Revenue',value:'$3,847'},{label:'Shipped',value:'61'},{label:'Stock',value:'47'}]
  const sc={ confirmed:'#22C55E', dispatched:'#3B82F6', waitlist:'#EAB308', processing:'#E8000D' }

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
      <div style={{ padding:'13px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:14, flexShrink:0 }}>
        <span style={{ fontSize:'1.3rem', color:'#14B8A6', lineHeight:1 }}>◎</span>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:3 }}>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem', color:'#F5F5F5', letterSpacing:'-0.02em', margin:0 }}>Operations Agent</h2>
            <Badge label="Operations" color="#14B8A6"/>
            <Badge label="Always On" color="#22C55E"/>
          </div>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#444', margin:0 }}>Manages orders, inventory, fulfillment and supplier coordination in real time.</p>
        </div>
      </div>
      <div style={{ flex:1, display:'flex', minHeight:0 }}>
        <div style={{ width:172, flexShrink:0, borderRight:'1px solid rgba(255,255,255,0.06)', padding:14, display:'flex', flexDirection:'column', gap:8 }}>
          {metrics.map(m=>(
            <div key={m.label} style={{ background:'rgba(255,255,255,0.02)', borderRadius:8, padding:'10px 12px', border:'1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.05rem', color:'#F5F5F5' }}>{m.value}</div>
              <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', color:'#333', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.09em', marginTop:2 }}>{m.label}</div>
            </div>
          ))}
        </div>
        <div style={{ flex:1, borderRight:'1px solid rgba(255,255,255,0.06)', padding:'14px 18px', overflowY:'auto' }}>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#2a2a2a', margin:'0 0 10px' }}>RECENT ORDERS</p>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead><tr>{['Order','Product','Location','Status','Time'].map(h=><th key={h} style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:'#2a2a2a', textAlign:'left', paddingBottom:8 }}>{h}</th>)}</tr></thead>
            <tbody>{MOCK_ORDERS.map(o=>(
              <tr key={o.id}>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.68rem', color:'#555', padding:'4px 0' }}>{o.id}</td>
                <td style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#bbb', padding:'4px 8px' }}>{o.product}</td>
                <td style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#555', padding:'4px 8px' }}>{o.location}</td>
                <td style={{ padding:'4px 8px' }}><span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:sc[o.status]??'#888' }}>{o.status}</span></td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.62rem', color:'#2a2a2a', padding:'4px 0' }}>{o.time}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div ref={logRef} style={{ width:280, flexShrink:0, padding:'14px 16px', overflowY:'auto' }}>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.56rem', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#2a2a2a', margin:'0 0 10px' }}>LIVE FEED</p>
          <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
            {logs.map((log,i)=>(
              <div key={i} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.64rem', color:i===logs.length-1?'#14B8A6':'rgba(245,245,245,0.2)', lineHeight:1.5, transition:'color 400ms ease' }}>{log}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Pipeline Flow Bar ─────────────────────────────────────────────────────────
function PipelineFlow({ agentStatuses, approvedIds, selectedId, onSelect }) {
  return (
    <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', padding:'8px 24px', display:'flex', alignItems:'center', overflowX:'auto', flexShrink:0, background:'#0D0D0D' }}>
      {PIPELINE_AGENTS.map((agent,i)=>{
        const approved  = approvedIds.has(agent.id)
        const status    = approved ? 'done' : agentStatuses[agent.id] ?? 'idle'
        const isSel     = selectedId===agent.id
        const stepColor = status==='done'?'#22C55E':status==='running'?'#E8000D':status==='error'?'#EF4444':'rgba(255,255,255,0.1)'
        return (
          <div key={agent.id} style={{ display:'flex', alignItems:'center' }}>
            <button onClick={()=>onSelect(agent.id)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, padding:'4px 10px', border:'none', background:isSel?'rgba(255,255,255,0.04)':'transparent', borderRadius:6, cursor:'pointer', flexShrink:0 }}>
              <div style={{ width:24, height:24, borderRadius:'50%', border:`2px solid ${stepColor}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', color:stepColor, transition:'all 300ms ease' }}>
                {approved?'✓':agent.icon}
              </div>
              <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.52rem', fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:isSel?'#F5F5F5':'#333', whiteSpace:'nowrap' }}>{agent.name}</span>
            </button>
            {i<PIPELINE_AGENTS.length-1&&<div style={{ width:18, height:1, background:approved?'rgba(34,197,94,0.3)':'rgba(255,255,255,0.05)', flexShrink:0, transition:'background 600ms ease' }}/>}
          </div>
        )
      })}
    </div>
  )
}

// ── Root ──────────────────────────────────────────────────────────────────────
const VALID_MODELS = ['google/gemini-2.5-flash','google/gemini-2.5-flash-lite','google/gemini-2.0-flash-001','google/gemini-2.0-flash-lite-001']

// Purge any cached configs that reference a now-invalid model ID
PIPELINE_AGENTS.forEach(agent => {
  try {
    const key = `agent-config-v2-${agent.id}`
    const raw = localStorage.getItem(key)
    if (!raw) return
    const cfg = JSON.parse(raw)
    if (!VALID_MODELS.includes(cfg.model)) localStorage.removeItem(key)
  } catch {}
})

const PIPELINE_CACHE_KEY = 'dc-pipeline-v1'

function loadCache() {
  try {
    const raw = localStorage.getItem(PIPELINE_CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch { return null }
}

function saveCache(context, approved, topic) {
  try {
    localStorage.setItem(PIPELINE_CACHE_KEY, JSON.stringify({
      context,
      approved: [...approved],
      topic,
    }))
  } catch {}
}

function clearCache() {
  try { localStorage.removeItem(PIPELINE_CACHE_KEY) } catch {}
}

export default function AdminApp() {
  const cache = loadCache()

  const [selectedId,     setSelectedId]     = useState(() => {
    if (!cache) return PIPELINE_AGENTS[0].id
    // Resume at the first unapproved agent
    const approvedSet = new Set(cache.approved ?? [])
    const next = PIPELINE_AGENTS.find(a => !approvedSet.has(a.id))
    return next?.id ?? PIPELINE_AGENTS[0].id
  })
  const [agentStatuses,  setAgentStatuses]  = useState(() => {
    const approved = cache?.approved ?? []
    return Object.fromEntries(approved.map(id => [id, 'done']))
  })
  const [pipelineContext,setPipelineContext] = useState(() => cache?.context ?? {})
  const [approvedIds,    setApprovedIds]    = useState(() => new Set(cache?.approved ?? []))
  const [pipelineMode,   setPipelineMode]   = useState(false)
  const [autoRun,        setAutoRun]        = useState(false)
  const [brandTopic,     setBrandTopic]     = useState(() => cache?.topic ?? null)

  const handleApprove = useCallback((agentId, content) => {
    setPipelineContext(prev => {
      const next = { ...prev, [agentId]: content }
      setApprovedIds(prevIds => {
        const nextIds = new Set([...prevIds, agentId])
        saveCache(next, nextIds, brandTopic)
        return nextIds
      })
      return next
    })
    setAgentStatuses(prev => ({ ...prev, [agentId]: 'done' }))
    const idx  = PIPELINE_AGENTS.findIndex(a => a.id === agentId)
    const next = PIPELINE_AGENTS[idx + 1]
    if (next) {
      setTimeout(() => {
        setSelectedId(next.id)
        if (pipelineMode) setAutoRun(true)
      }, 350)
    } else {
      setPipelineMode(false)
    }
  }, [pipelineMode, brandTopic])

  // Also save topic when it changes
  const handleTopicSelected = useCallback((topic) => {
    setBrandTopic(topic)
    setPipelineContext(ctx => {
      setApprovedIds(ids => { saveCache(ctx, ids, topic); return ids })
      return ctx
    })
  }, [])

  const runPipeline = useCallback(() => {
    clearCache()
    setPipelineContext({})
    setApprovedIds(new Set())
    setAgentStatuses({})
    setPipelineMode(true)
    setSelectedId(PIPELINE_AGENTS[0].id)
    setAutoRun(true)
  }, [])

  const resetPipeline = useCallback(() => {
    clearCache()
    setPipelineContext({})
    setApprovedIds(new Set())
    setAgentStatuses({})
    setPipelineMode(false)
    setAutoRun(false)
    setBrandTopic(null)
    setSelectedId(PIPELINE_AGENTS[0].id)
  }, [])

  const consumeAutoRun = useCallback(() => setAutoRun(false), [])

  const selectedAgent = PIPELINE_AGENTS.find(a => a.id === selectedId)

  return (
    <>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        html,body,#root { height:100%; overflow:hidden; background:#0A0A0A; color:#F5F5F5; }
        ::-webkit-scrollbar { width:3px; height:3px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(232,0,13,0.4); border-radius:2px; }
        select option, select optgroup { background:#111; }
        textarea:focus, select:focus { border-color:rgba(232,0,13,0.35) !important; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(1.7)} }
        @keyframes blink { 0%,100%{opacity:0.12} 50%{opacity:1} }
      `}</style>

      <div style={{ height:'100vh', display:'flex', flexDirection:'column' }}>
        <TopBar pipelineRunning={pipelineMode} onRunPipeline={runPipeline} onReset={resetPipeline}/>

        <div style={{ flex:1, display:'flex', minHeight:0 }}>
          <Sidebar
            agentStatuses={agentStatuses}
            approvedIds={approvedIds}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>
            {selectedId === 'operations'
              ? <OperationsPanel/>
              : selectedAgent?.id === 'design'
                ? <DesignAgentWorkspace
                    key={selectedId}
                    agent={selectedAgent}
                    pipelineContext={pipelineContext}
                    approvedIds={approvedIds}
                    onApprove={handleApprove}
                  />
                : selectedAgent && (
                  <AgentWorkspace
                    key={selectedId}
                    agent={selectedAgent}
                    pipelineContext={pipelineContext}
                    approvedIds={approvedIds}
                    onApprove={handleApprove}
                    autoRun={autoRun}
                    onAutoRunConsumed={consumeAutoRun}
                    brandTopic={brandTopic}
                    onTopicSelected={handleTopicSelected}
                  />
                )
            }
          </div>
        </div>

        <PipelineFlow
          agentStatuses={agentStatuses}
          approvedIds={approvedIds}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>
    </>
  )
}
