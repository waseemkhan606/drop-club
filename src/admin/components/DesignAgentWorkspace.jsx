import { useState, useRef, useCallback } from 'react'
import { useVariationsRunner } from '../hooks/useVariationsRunner'
import { generateImage, streamCompletion, IMAGE_MODEL_DEFAULT } from '../utils/openrouter'
import brandBrief from '../data/skills.md?raw'
import { PIPELINE_AGENTS, ROLE_COLORS } from '../data/agents'

const IMAGE_MODEL = IMAGE_MODEL_DEFAULT

const PHASES = [
  { num: 1, label: 'Design Spec',   color: '#3B82F6' },
  { num: 2, label: 'Primary Photo', color: '#A855F7' },
  { num: 3, label: 'Hero Shots',    color: '#F97316' },
  { num: 4, label: 'Storyboards',   color: '#EAB308' },
  { num: 5, label: 'Drop Copy',     color: '#22C55E' },
]

const PRODUCTS = [
  { id: 'tee',      label: 'Drop Tee',     heroSuffix: 'premium oversized tee laid flat on near-black surface, graphic facing up, studio lit' },
  { id: 'book',     label: 'Book',          heroSuffix: 'curated hardcover book styled on dark matte surface, minimal editorial props' },
  { id: 'mug',      label: 'Mug',           heroSuffix: 'matte ceramic mug side profile, dark studio, no reflection, clean' },
  { id: 'stickers', label: 'Sticker Sheet', heroSuffix: 'die-cut sticker sheet arranged on dark matte surface, overhead crisp shot' },
]

// ── Shared atoms ──────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <span style={{ display:'inline-flex', gap:3 }}>
      {[0,1,2].map(i => (
        <span key={i} style={{ width:4, height:4, borderRadius:'50%', background:'#E8000D', display:'inline-block', animation:`blink 1.2s ease-in-out ${i*0.2}s infinite` }}/>
      ))}
    </span>
  )
}

function Badge({ label, color }) {
  return (
    <span style={{ fontSize:'0.58rem', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', padding:'2px 8px', borderRadius:'999px', border:`1px solid ${color}35`, color, background:`${color}10`, fontFamily:"'Inter',sans-serif" }}>
      {label}
    </span>
  )
}

function ActionBtn({ onClick, disabled, color = '#E8000D', children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ padding:'9px 22px', borderRadius:'999px', border:'none', cursor:disabled?'not-allowed':'pointer', background:disabled?`${color}18`:color, color:disabled?color:(color==='#22C55E'||color==='#EAB308'?'#0A0A0A':'#fff'), fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.76rem', letterSpacing:'0.05em', opacity:disabled?0.5:1, transition:'all 200ms ease' }}
    >
      {children}
    </button>
  )
}

// ── Phase Stepper ─────────────────────────────────────────────────────────────
function PhaseStepper({ currentPhase, lockedUpTo }) {
  return (
    <div style={{ display:'flex', alignItems:'center', padding:'10px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', overflowX:'auto', flexShrink:0, background:'rgba(255,255,255,0.01)' }}>
      {PHASES.map((p, i) => {
        const done   = lockedUpTo >= p.num
        const active = currentPhase === p.num && !done
        const color  = done ? '#22C55E' : active ? p.color : 'rgba(255,255,255,0.1)'
        return (
          <div key={p.num} style={{ display:'flex', alignItems:'center' }}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, padding:'0 10px', flexShrink:0 }}>
              <div style={{ width:26, height:26, borderRadius:'50%', border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.62rem', color, fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, transition:'all 300ms ease', background: active ? `${color}15` : 'transparent' }}>
                {done ? '✓' : p.num}
              </div>
              <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.5rem', fontWeight:600, letterSpacing:'0.07em', textTransform:'uppercase', color:active?'#F5F5F5':done?'#22C55E':'#2a2a2a', whiteSpace:'nowrap', transition:'color 300ms ease' }}>
                {p.label}
              </span>
            </div>
            {i < PHASES.length - 1 && (
              <div style={{ width:22, height:1, background:done?'rgba(34,197,94,0.3)':'rgba(255,255,255,0.05)', flexShrink:0, transition:'background 400ms ease' }}/>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Image Card ────────────────────────────────────────────────────────────────
function ImageCard({ url, isSelected, onSelect, loading, error, accentColor = '#A855F7' }) {
  return (
    <div
      onClick={url && onSelect ? onSelect : undefined}
      style={{ flex:1, minWidth:0, minHeight:160, height:180, borderRadius:10, border:`2px solid ${isSelected?accentColor:'rgba(255,255,255,0.08)'}`, background:'#111', overflow:'hidden', cursor:url?'pointer':'default', position:'relative', transition:'border-color 200ms ease, box-shadow 200ms ease', boxShadow:isSelected?`0 0 24px ${accentColor}28`:'none' }}
    >
      {url ? (
        <img src={url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
      ) : loading ? (
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10 }}>
          <Spinner/>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.6rem', color:'#333' }}>Generating…</span>
        </div>
      ) : error ? (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', padding:12 }}>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#EF4444', textAlign:'center', lineHeight:1.5, wordBreak:'break-word' }}>{error}</span>
        </div>
      ) : (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.7rem', color:'#1a1a1a' }}>—</span>
        </div>
      )}
      {isSelected && url && (
        <div style={{ position:'absolute', top:8, right:8, width:22, height:22, borderRadius:'50%', background:accentColor, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', color:'#fff' }}>✓</div>
      )}
    </div>
  )
}

// ── Spec Expand Modal ─────────────────────────────────────────────────────────
function SpecModal({ variation, color, onSelect, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(6px)' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ width:'82vw', maxWidth:960, height:'88vh', background:'#0D0D0D', border:`1px solid ${color}28`, borderRadius:16, display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:`0 0 80px ${color}18` }}
      >
        {/* Modal header */}
        <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', gap:12, flexShrink:0, background:`${color}07` }}>
          <div style={{ width:30, height:30, borderRadius:'50%', background:color, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.82rem', color:'#fff' }}>
            {variation.label}
          </div>
          <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.9rem', color:'#F5F5F5' }}>
            Variation {variation.label} — Full Design Spec
          </span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.58rem', color:'#2a2a2a', marginLeft:4 }}>ESC or click outside to close</span>
          <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
            <button
              onClick={() => { onSelect(); onClose() }}
              style={{ padding:'7px 18px', borderRadius:'999px', border:'none', cursor:'pointer', background:'#22C55E', color:'#0A0A0A', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.7rem', letterSpacing:'0.05em' }}
            >
              SELECT THIS → PHASE 2
            </button>
            <button onClick={onClose} style={{ width:30, height:30, borderRadius:'50%', border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'#444', cursor:'pointer', fontSize:'0.9rem', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
          </div>
        </div>
        {/* Content */}
        <div style={{ flex:1, overflowY:'auto', padding:'24px 28px' }}>
          <pre style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.72rem', color:'rgba(245,245,245,0.8)', lineHeight:1.85, whiteSpace:'pre-wrap', wordBreak:'break-word', margin:0 }}>
            {variation.output}
          </pre>
        </div>
      </div>
    </div>
  )
}

// ── Phase 1: Design Spec ──────────────────────────────────────────────────────
function Phase1DesignSpec({ pipelineContext, agentConfig, onApprove }) {
  const { variations, status, error, run, reset } = useVariationsRunner()
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [expandedIdx, setExpandedIdx] = useState(null)
  const [locked,      setLocked]      = useState(false)
  const [lockedContent, setLockedContent] = useState('')

  const agentIdx = PIPELINE_AGENTS.findIndex(a => a.id === 'design')

  const handleRun = () => {
    const upstream = PIPELINE_AGENTS.slice(0, agentIdx)
      .filter(a => pipelineContext[a.id])
      .map(a => `## ${a.fullName} — Approved Output\n${pipelineContext[a.id]}`)
      .join('\n\n')
    const context = [`## BRAND CONTEXT\n${brandBrief}`, upstream].filter(Boolean).join('\n\n---\n\n')
    run({ model: agentConfig.model, systemPrompt: agentConfig.systemPrompt, userPrompt: agentConfig.userPrompt, context, count: 3 })
  }

  const handleApprove = (idx) => {
    const content = variations[idx ?? selectedIdx]?.output ?? ''
    setLockedContent(content)
    setLocked(true)
    onApprove(content)
  }

  if (locked) {
    return (
      <div style={{ padding:'20px 24px', display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ color:'#22C55E' }}>✓</span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#22C55E', fontWeight:600 }}>Design spec locked — proceeding to Phase 2</span>
        </div>
        <pre style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.62rem', color:'rgba(245,245,245,0.28)', lineHeight:1.7, padding:'12px 14px', background:'rgba(255,255,255,0.02)', borderRadius:8, whiteSpace:'pre-wrap', wordBreak:'break-word', maxHeight:160, overflowY:'auto', border:'1px solid rgba(255,255,255,0.04)' }}>
          {lockedContent.slice(0, 500)}{'…'}
        </pre>
      </div>
    )
  }

  const allDone = variations.length > 0 && variations.every(v => v.done)
  const CARD_COLORS = ['#E8000D', '#A855F7', '#3B82F6']
  const expandedVariation = expandedIdx !== null ? variations[expandedIdx] : null

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, overflow:'hidden' }}>
      {/* Expand modal */}
      {expandedVariation && (
        <SpecModal
          variation={expandedVariation}
          color={CARD_COLORS[expandedIdx]}
          onSelect={() => { setSelectedIdx(expandedIdx); handleApprove(expandedIdx) }}
          onClose={() => setExpandedIdx(null)}
        />
      )}

      {status === 'idle' && variations.length === 0 && (
        <div style={{ padding:'24px', display:'flex', flexDirection:'column', gap:12 }}>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.72rem', color:'#444', lineHeight:1.7, maxWidth:520 }}>
            Generate 3 design spec variations using approved upstream outputs from Brand Brief, Trend Analysis, and Creative Brief agents.
          </p>
          <ActionBtn onClick={handleRun} color="#3B82F6">GENERATE DESIGN SPECS</ActionBtn>
        </div>
      )}

      {variations.length > 0 && (
        <>
          <div style={{ flex:1, display:'flex', gap:12, padding:'16px 20px', minHeight:0, overflow:'hidden' }}>
            {variations.map((v, i) => {
              const lc  = CARD_COLORS[i]
              const sel = selectedIdx === i
              const preview = v.output?.replace(/^#{1,3}\s+/gm,'').replace(/\*\*/g,'').replace(/^\|.+$/gm,'').replace(/\n{2,}/g,' ').replace(/\n/g,' ').trim().slice(0, 200) ?? ''
              return (
                <div key={i} onClick={() => setSelectedIdx(i)} style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, borderRadius:12, border:`1px solid ${sel?lc:'rgba(255,255,255,0.06)'}`, background:'#0D0D0D', cursor:'pointer', transition:'border-color 200ms, box-shadow 200ms', boxShadow:sel?`0 0 24px ${lc}20`:'none', overflow:'hidden' }}>
                  {/* Card header */}
                  <div style={{ padding:'10px 14px', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:8, background:sel?`${lc}0d`:'rgba(255,255,255,0.015)', flexShrink:0 }}>
                    <div style={{ width:26, height:26, borderRadius:'50%', background:sel?lc:'rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.74rem', color:'#fff', flexShrink:0 }}>
                      {['A','B','C'][i]}
                    </div>
                    <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'0.72rem', fontWeight:600, color:sel?'#F5F5F5':'#555' }}>Variation {['A','B','C'][i]}</span>
                    <span style={{ marginLeft:'auto' }}>{v.done ? <span style={{ fontSize:'0.58rem', color:'#22C55E' }}>✓</span> : <Spinner/>}</span>
                  </div>
                  {/* Preview text */}
                  <div style={{ flex:1, padding:'12px 14px', overflow:'hidden' }}>
                    {preview
                      ? <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.65rem', color:'rgba(245,245,245,0.3)', lineHeight:1.65, margin:0 }}>{preview}{preview.length >= 200 ? '…' : ''}</p>
                      : <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.62rem', color:'#1a1a1a' }}>Generating…</span>
                    }
                  </div>
                  {/* Expand button */}
                  {v.done && (
                    <button
                      onClick={e => { e.stopPropagation(); setExpandedIdx(i) }}
                      style={{ margin:'0 12px 12px', padding:'8px 0', borderRadius:7, border:`1px solid ${sel?`${lc}40`:'rgba(255,255,255,0.06)'}`, background:sel?`${lc}0a`:'transparent', color:sel?lc:'#444', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.62rem', letterSpacing:'0.07em', textTransform:'uppercase', transition:'all 150ms ease', flexShrink:0 }}
                    >
                      VIEW FULL SPEC →
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div style={{ padding:'12px 20px', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:10, flexShrink:0, background:'#0D0D0D' }}>
            {allDone ? (
              <>
                <ActionBtn onClick={() => handleApprove(selectedIdx)} color="#22C55E">APPROVE {['A','B','C'][selectedIdx]} → PHASE 2</ActionBtn>
                <button onClick={reset} style={{ padding:'9px 16px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#555', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.68rem' }}>REGENERATE</button>
                {error && <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.64rem', color:'#EF4444' }}>⚠ {error}</span>}
              </>
            ) : (
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.65rem', color:'#2a2a2a', display:'flex', alignItems:'center', gap:8 }}>Generating 3 variations <Spinner/></span>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// ── Phase 2: Primary Design Photo ─────────────────────────────────────────────
function Phase2PrimaryPhoto({ designSpec, onApprove }) {
  const [images,   setImages]   = useState([null, null, null])
  const [loading,  setLoading]  = useState([false, false, false])
  const [errors,   setErrors]   = useState([null, null, null])
  const [selected, setSelected] = useState(null)
  const [locked,   setLocked]   = useState(false)

  const buildPrompt = (idx) => {
    const angle = ['bold and graphic-forward', 'minimal and restrained', 'textural — layered depth'][idx]
    return `Generate a professional product photograph for Drop Club, a premium Indian streetwear brand.

DESIGN SPEC:
${designSpec.slice(0, 900)}

PHOTOGRAPH REQUIREMENTS:
- Near-black background (#0A0A0A)
- Drop Red (#E8000D) used sparingly as accent
- Premium editorial product photography
- Approach for this variation: ${angle}
- Subject: the tee graphic concept described in the spec above
- Pure product focus — no lifestyle context, no people
- High contrast, sharp details, matte textures
- Ready for a dark-mode e-commerce hero section

Single clean product image. Square format.`
  }

  const generateAll = async () => {
    setSelected(null)
    setImages([null, null, null])
    setLoading([true, true, true])
    setErrors([null, null, null])
    await Promise.all([0, 1, 2].map(async i => {
      try {
        const url = await generateImage({ model: IMAGE_MODEL, prompt: buildPrompt(i) })
        setImages(prev => { const n = [...prev]; n[i] = url; return n })
        setLoading(prev => { const n = [...prev]; n[i] = false; return n })
      } catch (e) {
        setErrors(prev => { const n = [...prev]; n[i] = e.message; return n })
        setLoading(prev => { const n = [...prev]; n[i] = false; return n })
      }
    }))
  }

  const handleLock = () => {
    setLocked(true)
    onApprove(images[selected])
  }

  if (locked) {
    return (
      <div style={{ padding:'20px 24px', display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ color:'#22C55E' }}>✓</span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#22C55E', fontWeight:600 }}>Primary design photo locked</span>
        </div>
        <img src={images[selected]} alt="" style={{ width:160, height:160, objectFit:'cover', borderRadius:10, border:'2px solid #A855F7' }}/>
      </div>
    )
  }

  const isGenerating = loading.some(Boolean)
  const hasImages    = images.some(Boolean)

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', gap:16, padding:'20px 24px', overflowY:'auto' }}>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#444', lineHeight:1.7, maxWidth:520, margin:0 }}>
          Generate 3 image variations of the primary design photo using <strong style={{ color:'#A855F7' }}>Nano Banana 2</strong> (Gemini 3.1 Flash Image). Select one to lock as the primary.
        </p>
        <ActionBtn onClick={generateAll} disabled={isGenerating} color="#A855F7">
          {isGenerating ? 'GENERATING…' : hasImages ? 'REGENERATE ALL' : 'GENERATE 3 PHOTOS'}
        </ActionBtn>
      </div>

      <div style={{ display:'flex', gap:14, width:'100%', maxWidth:600 }}>
        {[0, 1, 2].map(i => (
          <ImageCard key={i} url={images[i]} isSelected={selected===i} onSelect={() => setSelected(i)} loading={loading[i]} error={errors[i]} accentColor="#A855F7"/>
        ))}
      </div>

      {/* Error summary — shows if any image fails */}
      {errors.some(Boolean) && (
        <div style={{ padding:'10px 14px', borderRadius:8, background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.2)', maxWidth:600 }}>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.65rem', fontWeight:600, color:'#EF4444', marginBottom:4 }}>Image generation errors — check browser console for full details:</p>
          {errors.map((e, i) => e && (
            <p key={i} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.62rem', color:'rgba(239,68,68,0.8)', margin:'2px 0', lineHeight:1.5 }}>
              Photo {i+1}: {e}
            </p>
          ))}
        </div>
      )}

      {hasImages && !isGenerating && selected !== null && (
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <ActionBtn onClick={handleLock} color="#22C55E">LOCK PRIMARY PHOTO → PHASE 3</ActionBtn>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#333' }}>Photo {selected+1} selected</span>
        </div>
      )}
    </div>
  )
}

// ── Phase 3: Hero Shots ───────────────────────────────────────────────────────
const emptyProductState = () => ({ images:[null,null], loading:[false,false], errors:[null,null], selected:null })

function Phase3HeroShots({ designSpec, onApprove }) {
  const [activeProduct, setActiveProduct] = useState('tee')
  const [shots, setShots] = useState(() => Object.fromEntries(PRODUCTS.map(p => [p.id, emptyProductState()])))
  const [locked, setLocked] = useState(false)

  const buildHeroPrompt = (productId, idx) => {
    const p     = PRODUCTS.find(p => p.id === productId)
    const angle = ['front-facing studio shot', 'slight 3/4 angle'][idx]
    return `Hero product photograph for Drop Club's ${p.label}.

BRAND + DESIGN CONTEXT:
${designSpec.slice(0, 500)}

SHOT REQUIREMENTS:
- Product: ${p.label} — ${p.heroSuffix}
- Shot angle: ${angle}
- Background: near-black (#0A0A0A)
- Lighting: dramatic studio, high contrast, single key light
- Brand red (#E8000D) as minimal accent only
- Premium e-commerce quality
- No text overlays, no lifestyle props, no people

Single product. Clean. Editorial. Square format.`
  }

  const generateForProduct = async (productId) => {
    setShots(prev => ({ ...prev, [productId]: { images:[null,null], loading:[true,true], errors:[null,null], selected:null } }))
    await Promise.all([0, 1].map(async i => {
      try {
        const url = await generateImage({ model: IMAGE_MODEL, prompt: buildHeroPrompt(productId, i) })
        setShots(prev => {
          const p = { ...prev[productId] }
          p.images = [...p.images]; p.images[i] = url
          p.loading = [...p.loading]; p.loading[i] = false
          return { ...prev, [productId]: p }
        })
      } catch (e) {
        setShots(prev => {
          const p = { ...prev[productId] }
          p.errors = [...p.errors]; p.errors[i] = e.message
          p.loading = [...p.loading]; p.loading[i] = false
          return { ...prev, [productId]: p }
        })
      }
    }))
  }

  const selectShot = (productId, idx) => {
    setShots(prev => ({ ...prev, [productId]: { ...prev[productId], selected: idx } }))
  }

  const allSelected = PRODUCTS.every(p => shots[p.id].selected !== null)

  const handleLock = () => {
    setLocked(true)
    const result = {}
    PRODUCTS.forEach(p => { result[p.id] = shots[p.id].images[shots[p.id].selected] })
    onApprove(result)
  }

  if (locked) {
    return (
      <div style={{ padding:'20px 24px', display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ color:'#22C55E' }}>✓</span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#22C55E', fontWeight:600 }}>All hero shots locked</span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          {PRODUCTS.map(p => {
            const url = shots[p.id].images[shots[p.id].selected]
            return url
              ? <div key={p.id} style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'center' }}>
                  <img src={url} alt={p.label} style={{ width:72, height:72, objectFit:'cover', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)' }}/>
                  <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.52rem', color:'#333', textTransform:'uppercase', letterSpacing:'0.06em' }}>{p.label}</span>
                </div>
              : null
          })}
        </div>
      </div>
    )
  }

  const ap = shots[activeProduct]
  const isGenerating = ap.loading.some(Boolean)

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, overflow:'hidden' }}>
      {/* Product tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
        {PRODUCTS.map(p => {
          const done     = shots[p.id].selected !== null
          const isActive = activeProduct === p.id
          return (
            <button key={p.id} onClick={() => setActiveProduct(p.id)} style={{ display:'flex', alignItems:'center', gap:5, padding:'8px 16px', border:'none', background:'transparent', cursor:'pointer', borderBottom:isActive?'2px solid #F97316':'2px solid transparent', color:isActive?'#F5F5F5':'#333', fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', transition:'color 120ms ease' }}>
              {p.label}
              {done && <span style={{ fontSize:'0.52rem', color:'#22C55E' }}>✓</span>}
            </button>
          )
        })}
      </div>

      {/* Active product shots */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14, padding:'16px 20px', overflowY:'auto' }}>
        <ActionBtn onClick={() => generateForProduct(activeProduct)} disabled={isGenerating} color="#F97316">
          {isGenerating ? 'GENERATING…' : ap.images.some(Boolean) ? `REGENERATE ${PRODUCTS.find(p=>p.id===activeProduct)?.label.toUpperCase()}` : `GENERATE ${PRODUCTS.find(p=>p.id===activeProduct)?.label.toUpperCase()} SHOTS`}
        </ActionBtn>

        <div style={{ display:'flex', gap:14, maxWidth:400 }}>
          {[0, 1].map(i => (
            <ImageCard key={i} url={ap.images[i]} isSelected={ap.selected===i} onSelect={() => selectShot(activeProduct, i)} loading={ap.loading[i]} error={ap.errors[i]} accentColor="#F97316"/>
          ))}
        </div>

        {ap.selected !== null && (
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#22C55E', margin:0 }}>
            ✓ Shot {ap.selected + 1} selected for {PRODUCTS.find(p=>p.id===activeProduct)?.label}
          </p>
        )}
      </div>

      {/* Lock all hero shots */}
      {allSelected && (
        <div style={{ padding:'12px 20px', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12, flexShrink:0, background:'#0D0D0D' }}>
          <ActionBtn onClick={handleLock} color="#22C55E">LOCK ALL HERO SHOTS → PHASE 4</ActionBtn>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#333' }}>All {PRODUCTS.length} products selected</span>
        </div>
      )}
    </div>
  )
}

// ── Phase 4: Storyboards ──────────────────────────────────────────────────────
const emptyBoard = () => ({ text:'', generating:false, approved:false, editing:false })

function Phase4Storyboards({ designSpec, onApprove }) {
  const [activeProduct, setActiveProduct] = useState('tee')
  const [boards, setBoards] = useState(() => Object.fromEntries(PRODUCTS.map(p => [p.id, emptyBoard()])))
  const [locked, setLocked] = useState(false)
  const abortRefs = useRef({})

  const generateBoard = async (productId) => {
    const ctrl = new AbortController()
    abortRefs.current[productId] = ctrl
    const p = PRODUCTS.find(x => x.id === productId)

    setBoards(prev => ({ ...prev, [productId]: { text:'', generating:true, approved:false, editing:false } }))

    const systemPrompt = `You write tight 5-second product video storyboards for Drop Club — a premium Indian streetwear brand. Output ONLY the storyboard in the exact format below. No preamble. No explanation.`

    const userPrompt = `Write a 5-second video storyboard for the DROP CLUB ${p.label.toUpperCase()}.

BRAND + DESIGN CONTEXT:
${designSpec.slice(0, 600)}

OUTPUT FORMAT — use exactly these labels on separate lines:
SCENE: [one sentence — setting, surface, props, lighting setup]
MOTION: [camera move + subject action across the 5 seconds]
OVERLAY TEXT: [any on-screen text, or "None"]
SOUND DIRECTION: [music vibe — no specific artist names]
VIBE: [exactly three words]`

    try {
      await streamCompletion({
        model: 'google/gemini-2.5-flash',
        systemPrompt,
        userPrompt,
        onToken: (_, acc) => setBoards(prev => ({ ...prev, [productId]: { ...prev[productId], text: acc } })),
        onDone: ()        => setBoards(prev => ({ ...prev, [productId]: { ...prev[productId], generating: false } })),
        signal: ctrl.signal,
      })
    } catch (e) {
      if (e.name !== 'AbortError') {
        setBoards(prev => ({ ...prev, [productId]: { ...prev[productId], generating: false, text: `Error: ${e.message}` } }))
      }
    }
  }

  const approveBoard = (productId) => {
    setBoards(prev => ({ ...prev, [productId]: { ...prev[productId], approved: true, editing: false } }))
  }

  const allApproved = PRODUCTS.every(p => boards[p.id].approved)

  const handleLock = () => {
    setLocked(true)
    const result = {}
    PRODUCTS.forEach(p => { result[p.id] = boards[p.id].text })
    onApprove(result)
  }

  if (locked) {
    return (
      <div style={{ padding:'20px 24px', display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ color:'#22C55E' }}>✓</span>
          <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#22C55E', fontWeight:600 }}>All storyboards locked</span>
          <Badge label="Video gen — coming soon" color="#EAB308"/>
        </div>
        <div style={{ padding:'12px 14px', borderRadius:8, background:'rgba(234,179,8,0.04)', border:'1px solid rgba(234,179,8,0.12)' }}>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.66rem', color:'#555', lineHeight:1.7, margin:0 }}>
            Storyboards are locked. 5-second video generation will be added once a video API is selected. All 4 storyboards are saved and ready to submit.
          </p>
        </div>
      </div>
    )
  }

  const ab = boards[activeProduct]

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, overflow:'hidden' }}>
      {/* Product tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid rgba(255,255,255,0.06)', flexShrink:0 }}>
        {PRODUCTS.map(p => {
          const done     = boards[p.id].approved
          const isActive = activeProduct === p.id
          return (
            <button key={p.id} onClick={() => setActiveProduct(p.id)} style={{ display:'flex', alignItems:'center', gap:5, padding:'8px 16px', border:'none', background:'transparent', cursor:'pointer', borderBottom:isActive?'2px solid #EAB308':'2px solid transparent', color:isActive?'#F5F5F5':'#333', fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', transition:'color 120ms ease' }}>
              {p.label}
              {done && <span style={{ fontSize:'0.52rem', color:'#22C55E' }}>✓</span>}
            </button>
          )
        })}
      </div>

      {/* Active storyboard */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12, padding:'16px 20px', overflowY:'auto' }}>
        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
          <ActionBtn onClick={() => generateBoard(activeProduct)} disabled={ab.generating} color="#EAB308">
            {ab.generating ? 'GENERATING…' : ab.text ? 'REGENERATE' : 'GENERATE STORYBOARD'}
          </ActionBtn>
          {ab.approved && <Badge label="Approved" color="#22C55E"/>}
        </div>

        {ab.text && (
          ab.editing ? (
            <textarea
              value={ab.text}
              onChange={e => setBoards(prev => ({ ...prev, [activeProduct]: { ...prev[activeProduct], text: e.target.value } }))}
              style={{ minHeight:180, background:'#0D0D0D', border:'1px solid rgba(234,179,8,0.25)', borderRadius:8, color:'rgba(245,245,245,0.85)', padding:'12px', fontFamily:"'JetBrains Mono',monospace", fontSize:'0.72rem', lineHeight:1.75, resize:'vertical', outline:'none', width:'100%', boxSizing:'border-box' }}
            />
          ) : (
            <pre style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.7rem', color:'rgba(245,245,245,0.7)', lineHeight:1.85, padding:'14px', background:'rgba(255,255,255,0.02)', borderRadius:8, whiteSpace:'pre-wrap', wordBreak:'break-word', border:'1px solid rgba(255,255,255,0.05)', margin:0 }}>
              {ab.text}
            </pre>
          )
        )}

        {ab.text && !ab.generating && !ab.approved && (
          <div style={{ display:'flex', gap:8 }}>
            <ActionBtn onClick={() => approveBoard(activeProduct)} color="#22C55E">APPROVE STORYBOARD</ActionBtn>
            <button
              onClick={() => setBoards(prev => ({ ...prev, [activeProduct]: { ...prev[activeProduct], editing: !prev[activeProduct].editing } }))}
              style={{ padding:'9px 16px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#555', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.68rem' }}
            >
              {ab.editing ? 'PREVIEW' : 'EDIT'}
            </button>
          </div>
        )}
      </div>

      {/* Lock all */}
      {allApproved && (
        <div style={{ padding:'12px 20px', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12, flexShrink:0, background:'#0D0D0D' }}>
          <ActionBtn onClick={handleLock} color="#22C55E">LOCK STORYBOARDS → PHASE 5</ActionBtn>
          <Badge label="Video gen added later" color="#EAB308"/>
        </div>
      )}
    </div>
  )
}

// ── Phase 5: Drop Copy ────────────────────────────────────────────────────────
function Phase5DropCopy({ pipelineContext, agentIdx, onApprove }) {
  const [text,       setText]       = useState('')
  const [generating, setGenerating] = useState(false)
  const [editing,    setEditing]    = useState(false)
  const [locked,     setLocked]     = useState(false)
  const abortRef = useRef(null)

  const generate = async () => {
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setGenerating(true)
    setText('')
    setEditing(false)

    const upstream = PIPELINE_AGENTS.slice(0, agentIdx)
      .filter(a => pipelineContext[a.id])
      .map(a => `## ${a.fullName}\n${pipelineContext[a.id]}`)
      .join('\n\n')

    const systemPrompt = `You are the Copy Agent for Drop Club — a premium Indian weekly drop brand selling curated bundles to taste-makers aged 18–34. Write all marketing copy in Drop Club voice: confident, direct, occasionally dry. Never desperate. Never corporate. No hashtags.`

    const userPrompt = `Write the complete copy suite for this drop using the approved context below.

${upstream}

---

OUTPUT (use these exact headers in this order):

## HERO HEADLINE
One line. Bold. In Drop Club voice.

## SUBHEADLINE
One sentence. Max 12 words.

## DROP STORY
3–4 sentences. What does this drop stand for — not what it contains.

## PRODUCT COPY
**Drop Tee** — one punchy line
**Book** — one line
**Mug** — one line
**Sticker Sheet** — one line (a little playful)

## EMAIL
Subject: [max 50 chars]
Preview text: [max 42 chars]
Body: [3 short paragraphs — announce, describe, close]

## INSTAGRAM CAPTION
No hashtags. No emojis. 3–5 lines in Drop Club voice.

## LIMITED EDITION BADGE
Three words max. Goes on the product page hero.`

    try {
      await streamCompletion({
        model: 'google/gemini-2.5-flash',
        systemPrompt,
        userPrompt,
        onToken: (_, acc) => setText(acc),
        onDone:  ()       => setGenerating(false),
        signal: ctrl.signal,
      })
    } catch (e) {
      if (e.name !== 'AbortError') { setGenerating(false); setText(`Error: ${e.message}`) }
    }
  }

  const handleLock = () => {
    setLocked(true)
    onApprove(text)
  }

  if (locked) {
    return (
      <div style={{ padding:'20px 24px', display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ color:'#22C55E' }}>✓</span>
        <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.7rem', color:'#22C55E', fontWeight:600 }}>Drop copy locked — Design Agent complete</span>
      </div>
    )
  }

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14, padding:'20px 24px', overflowY:'auto' }}>
      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
        <ActionBtn onClick={generate} disabled={generating} color="#22C55E">
          {generating ? 'GENERATING…' : text ? 'REGENERATE COPY' : 'GENERATE DROP COPY'}
        </ActionBtn>
        {generating && <span style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.62rem', color:'#333' }}>Writing all drop copy…</span>}
      </div>

      {text && (
        editing ? (
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            style={{ minHeight:420, background:'#0D0D0D', border:'1px solid rgba(34,197,94,0.25)', borderRadius:8, color:'rgba(245,245,245,0.85)', padding:'14px', fontFamily:"'JetBrains Mono',monospace", fontSize:'0.7rem', lineHeight:1.8, resize:'vertical', outline:'none', width:'100%', boxSizing:'border-box' }}
          />
        ) : (
          <pre style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.7rem', color:'rgba(245,245,245,0.72)', lineHeight:1.85, padding:'16px', background:'rgba(255,255,255,0.02)', borderRadius:8, whiteSpace:'pre-wrap', wordBreak:'break-word', border:'1px solid rgba(255,255,255,0.05)', margin:0 }}>
            {text}
          </pre>
        )
      )}

      {text && !generating && (
        <div style={{ display:'flex', gap:8 }}>
          <ActionBtn onClick={handleLock} color="#22C55E">APPROVE COPY → COMPLETE DESIGN AGENT</ActionBtn>
          <button
            onClick={() => setEditing(e => !e)}
            style={{ padding:'9px 16px', borderRadius:'999px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#555', cursor:'pointer', fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.68rem' }}
          >
            {editing ? 'PREVIEW' : 'EDIT'}
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main Export ───────────────────────────────────────────────────────────────
export default function DesignAgentWorkspace({ agent, pipelineContext, approvedIds, onApprove }) {
  const rc         = ROLE_COLORS[agent.role]
  const agentIdx   = PIPELINE_AGENTS.findIndex(a => a.id === agent.id)
  const isApproved = approvedIds.has(agent.id)

  const storageKey = `agent-config-v2-${agent.id}`
  const [config] = useState(() => {
    try { const s = localStorage.getItem(storageKey); if (s) return JSON.parse(s) } catch {}
    return { model: agent.defaultModel, systemPrompt: agent.systemPrompt, userPrompt: agent.userPrompt }
  })

  const [currentPhase, setCurrentPhase] = useState(1)
  const [lockedUpTo,   setLockedUpTo]   = useState(0)

  const [phase1Content, setPhase1Content] = useState('')
  const [phase2Photo,   setPhase2Photo]   = useState(null)
  const [phase3Shots,   setPhase3Shots]   = useState(null)
  const [phase4Boards,  setPhase4Boards]  = useState(null)

  const advanceTo = (next, locked) => { setLockedUpTo(locked); setCurrentPhase(next) }

  const handlePhase1Approve = useCallback((content) => { setPhase1Content(content); advanceTo(2, 1) }, [])
  const handlePhase2Approve = useCallback((url)     => { setPhase2Photo(url);       advanceTo(3, 2) }, [])
  const handlePhase3Approve = useCallback((shots)   => { setPhase3Shots(shots);     advanceTo(4, 3) }, [])
  const handlePhase4Approve = useCallback((boards)  => { setPhase4Boards(boards);   advanceTo(5, 4) }, [])

  const handlePhase5Approve = useCallback((copy) => {
    setLockedUpTo(5)
    const output = [
      `## DESIGN SPEC\n${phase1Content}`,
      `## PRIMARY PHOTO\n[Locked in admin — 1 image selected]`,
      `## HERO SHOTS\n[Locked in admin — ${PRODUCTS.map(p=>p.label).join(', ')} hero shots selected]`,
      phase4Boards
        ? `## VIDEO STORYBOARDS\n${PRODUCTS.map(p=>`### ${p.label}\n${phase4Boards[p.id]}`).join('\n\n')}`
        : '',
      `## DROP COPY\n${copy}`,
    ].filter(Boolean).join('\n\n---\n\n')
    onApprove(agent.id, output)
  }, [agent.id, onApprove, phase1Content, phase4Boards])

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, overflow:'hidden' }}>
      {/* Header */}
      <div style={{ padding:'13px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:14, flexShrink:0 }}>
        <span style={{ fontSize:'1.3rem', color:rc, lineHeight:1 }}>{agent.icon}</span>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem', color:'#F5F5F5', letterSpacing:'-0.02em', margin:0 }}>{agent.fullName}</h2>
            <Badge label={agent.role} color={rc}/>
            {isApproved && <Badge label="✓ All Phases Complete" color="#22C55E"/>}
          </div>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'0.68rem', color:'#3a3a3a', margin:0 }}>{agent.description}</p>
        </div>
      </div>

      {/* Phase stepper */}
      <PhaseStepper currentPhase={currentPhase} lockedUpTo={lockedUpTo}/>

      {/* Phase content */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, overflow:'hidden' }}>
        {currentPhase === 1 && (
          <Phase1DesignSpec pipelineContext={pipelineContext} agentConfig={config} onApprove={handlePhase1Approve}/>
        )}
        {currentPhase === 2 && (
          <Phase2PrimaryPhoto designSpec={phase1Content} onApprove={handlePhase2Approve}/>
        )}
        {currentPhase === 3 && (
          <Phase3HeroShots designSpec={phase1Content} onApprove={handlePhase3Approve}/>
        )}
        {currentPhase === 4 && (
          <Phase4Storyboards designSpec={phase1Content} onApprove={handlePhase4Approve}/>
        )}
        {currentPhase === 5 && (
          <Phase5DropCopy pipelineContext={pipelineContext} agentIdx={agentIdx} onApprove={handlePhase5Approve}/>
        )}
      </div>
    </div>
  )
}