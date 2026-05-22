import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { gsap, ScrollTrigger } from '../utils/gsap'

const PRODUCTS = [
  {
    id: '01',
    name: 'The Drop Tee',
    story: "Heavy. Pre-washed. Won't shrink into something your little sibling would wear. We went through three samples getting the weight right — you just get the tee.",
    specs: ['380gsm cotton', 'Oversized cut', 'Pre-shrunk', 'Made in Portugal'],
    quip: 'Wear it before someone else does.',
    price: '$49 for all 4',
    badge: 'THIS WEEK',
    video: '/t-shirt-vid.mp4',
    image: '/Tshirt.jpeg',
  },
  {
    id: '02',
    name: "This Week's Read",
    story: "Sat on our desk for two weeks before we admitted we hadn't stopped thinking about it. We picked it over six other books. The others were fine. This one stuck.",
    specs: ['288 pages', 'Hardcover', 'First edition', 'Ships Monday'],
    quip: 'Read it. Pretend you always knew.',
    price: 'Included in the bundle',
    badge: 'THIS WEEK',
    video: '/book-vid.mp4',
    image: '/book.jpeg',
  },
  {
    id: '03',
    name: 'Wild Sticker Sheet',
    story: "Six designs, all die-cut, all waterproof. One is a little weird — you'll know which one. Half end up on laptops. The other half end up somewhere you didn't plan.",
    specs: ['6 designs', 'Die-cut vinyl', 'Waterproof', '3–5 inch each'],
    quip: 'For your laptop. Or your feelings.',
    price: 'Included in the bundle',
    badge: 'THIS WEEK',
    video: '/stickers-video.mp4',
    image: '/Stickers.jpeg',
  },
  {
    id: '04',
    name: 'The Mug',
    story: "Matte black. Heavy in the hand in the way good things are. Makes mediocre coffee feel like a deliberate choice. Your desk has one honest upgrade now.",
    specs: ['14oz capacity', 'Matte ceramic', 'Dishwasher safe', 'Made in Japan'],
    quip: 'Your sad desk coffee just got cooler.',
    price: 'Included in the bundle',
    badge: 'THIS WEEK',
    video: '/cup-video.mp4',
    image: '/Mug.jpeg',
  },
]

export default function WeeklyDrop() {
  const wrapperRef        = useRef(null)
  const sectionRef        = useRef(null)
  const videoContainerRef = useRef(null)
  const videoRefs         = useRef([])
  const numNameRefs       = useRef([])
  const storyRefs         = useRef([])
  const quipRefs          = useRef([])
  const priceRefs         = useRef([])
  const detailRefs        = useRef([])
  const rafRef            = useRef(null)
  const prevIndexRef      = useRef(0)

  const [activeIndex,  setActiveIndex]  = useState(0)
  const [isMobile,     setIsMobile]     = useState(false)
  const [previewImage, setPreviewImage] = useState(null)

  const thumbW   = isMobile ? 80 : 110
  const thumbH   = isMobile ? 80 : 110
  const thumbGap = 10

  // ── Mobile detection ──────────────────────────────────────
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  // ── Close lightbox on Escape ──────────────────────────────
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPreviewImage(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ── Card GSAP animations ──────────────────────────────────
  // dir: 1 = scrolling down, -1 = scrolling up
  const animateIn = useCallback((idx, dir = 1) => {
    const n     = numNameRefs.current[idx]
    const story = storyRefs.current[idx]
    const q     = quipRefs.current[idx]
    const p     = priceRefs.current[idx]
    const d     = detailRefs.current[idx]
    const fromY = dir > 0 ? -60 : 60

    if (n)     gsap.fromTo(n,     { y: fromY,      opacity: 0 },            { y: 0, opacity: 1, scale: 1, duration: 0.5,  ease: 'power3.out',    overwrite: true })
    if (story) gsap.fromTo(story, { y: fromY * 0.83, opacity: 0 },          { y: 0, opacity: 1,           duration: 0.55, delay: 0.1, ease: 'power3.out', overwrite: true })
    if (q)     gsap.fromTo(q,     { y: fromY * 0.67, opacity: 0 },          { y: 0, opacity: 1,           duration: 0.5,  delay: 0.2, ease: 'power3.out', overwrite: true })
    if (p)     gsap.fromTo(p,     { y: fromY * 0.67, opacity: 0, scale: 0.8 },{ y: 0, opacity: 1, scale: 1, duration: 0.4, delay: 0.3, ease: 'back.out(1.7)', overwrite: true })
    if (d)     gsap.fromTo(d,     { y: fromY * 0.5,  opacity: 0 },          { y: 0, opacity: 1,           duration: 0.4,  delay: 0.4, ease: 'power3.out', overwrite: true })
  }, [])

  const animateOut = useCallback((idx, dir = 1) => {
    const toY = dir > 0 ? 60 : -60
    const els = [
      detailRefs.current[idx],
      priceRefs.current[idx],
      quipRefs.current[idx],
      storyRefs.current[idx],
      numNameRefs.current[idx],
    ].filter(Boolean)
    if (els.length) {
      gsap.to(els, { y: toY, opacity: 0, duration: 0.3, stagger: 0.05, ease: 'power2.in', overwrite: true })
    }
  }, [])

  // ── Initial card state ────────────────────────────────────
  useEffect(() => {
    PRODUCTS.forEach((_, i) => {
      [numNameRefs, storyRefs, quipRefs, priceRefs, detailRefs].forEach((r) => {
        if (r.current[i]) gsap.set(r.current[i], { y: -60, opacity: 0 })
      })
    })
    const t = setTimeout(() => animateIn(0), 300)
    return () => clearTimeout(t)
  }, [animateIn])

  // ── Transition between products ───────────────────────────
  useEffect(() => {
    const prev = prevIndexRef.current
    if (prev === activeIndex) return
    const dir = activeIndex > prev ? 1 : -1

    // Instantly hide any card that's not the one exiting or entering —
    // they can get left at y:0/opacity:1 when scroll jumps multiple steps
    PRODUCTS.forEach((_, i) => {
      if (i === activeIndex || i === prev) return
      const toY = i < activeIndex ? -60 : 60
      const els = [numNameRefs, storyRefs, quipRefs, priceRefs, detailRefs]
        .map((r) => r.current[i])
        .filter(Boolean)
      if (els.length) gsap.set(els, { opacity: 0, y: toY })
    })

    animateOut(prev, dir)
    animateIn(activeIndex, dir)
    prevIndexRef.current = activeIndex
  }, [activeIndex, animateIn, animateOut])

  // ── Video play/pause on product change ────────────────────
  useEffect(() => {
    videoRefs.current.forEach((vid, i) => {
      if (!vid) return
      if (i === activeIndex) {
        vid.play().catch(() => {})
      } else {
        vid.pause()
        vid.currentTime = 0
      }
    })
  }, [activeIndex])

  // ── ScrollTrigger (progress only — CSS sticky handles pin) ─
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const mobile = window.innerWidth < 768

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.8,
        onUpdate(self) {
          const progress = self.progress
          const newIdx   = Math.min(Math.floor(progress * 4), 3)

          setActiveIndex((prev) => (prev !== newIdx ? newIdx : prev))

          if (rafRef.current) cancelAnimationFrame(rafRef.current)
          rafRef.current = requestAnimationFrame(() => {
            if (!mobile) {
              const segStart    = newIdx * 0.25
              const segProgress = Math.min(Math.max((progress - segStart) / 0.25, 0), 1)
              const ry = -8 + segProgress * 16
              const sc = 0.95 + 0.1 * Math.sin(segProgress * Math.PI)
              const c  = videoContainerRef.current
              if (c) gsap.set(c, { rotateY: ry, scale: sc, transformPerspective: 1200 })
            }
          })
        },
      })
    })

    return () => {
      ctx.revert()
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <>
      <div ref={wrapperRef} style={{ height: isMobile ? '420vh' : '500vh' }}>
        <section
          ref={sectionRef}
          id="drops"
          style={{
            height: '100vh',
            position: 'sticky',
            top: 0,
            background: '#0A0A0A',
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gridTemplateRows: isMobile ? '50vh 1fr' : '1fr',
            overflow: 'hidden',
          }}
        >
          {/* ── BACKGROUND VIDEO ── */}
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_133058_0504132a-0cf3-4450-a370-8ea3b05c95d4.mp4"
            autoPlay
            muted
            loop
            playsInline
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
              opacity: 0.42,
              willChange: 'transform',
            }}
          />
          {/* Dark overlay so text stays readable */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to right, rgba(10,10,10,0.72) 0%, rgba(10,10,10,0.30) 50%, rgba(10,10,10,0.15) 100%)',
              zIndex: 1,
              pointerEvents: 'none',
            }}
          />

          {/* ── RIGHT COLUMN — thumbnails + video ── */}
          <div
            style={{
              gridColumn: isMobile ? '1' : '2',
              gridRow: '1',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
              position: 'relative',
              overflow: 'hidden',
              zIndex: 5,
              perspective: '1200px',
              padding: isMobile ? '12px 0' : '0',
            }}
          >
            {/* Watermark number */}
            {PRODUCTS.map((product, i) => (
              <span
                key={product.id}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 'clamp(200px, 30vw, 400px)',
                  color: 'rgba(232,0,13,0.03)',
                  zIndex: 0,
                  pointerEvents: 'none',
                  userSelect: 'none',
                  lineHeight: 1,
                  opacity: i === activeIndex ? 1 : 0,
                  transition: 'opacity 600ms ease',
                }}
              >
                {product.id}
              </span>
            ))}

            {/* ── Product image thumbnails ── */}
            <div
              style={{
                position: 'relative',
                display: 'inline-flex',
                gap: `${thumbGap}px`,
                padding: '3px',
                zIndex: 2,
                flexShrink: 0,
              }}
            >
              {/* Sliding highlight */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: thumbW,
                  height: thumbH,
                  border: '2px solid #E8000D',
                  borderRadius: '9px',
                  boxShadow: '0 0 12px rgba(232,0,13,0.4)',
                  transform: `translateX(${activeIndex * (thumbW + thumbGap)}px)`,
                  transition: 'transform 420ms cubic-bezier(0.4, 0, 0.2, 1)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
              {PRODUCTS.map((product, i) => (
                <img
                  key={product.id}
                  src={product.image}
                  alt={product.name}
                  onClick={() => setPreviewImage({ src: product.image, name: product.name })}
                  style={{
                    width: thumbW,
                    height: thumbH,
                    objectFit: 'cover',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'block',
                    flexShrink: 0,
                    opacity: i === activeIndex ? 1 : 0.4,
                    transition: 'opacity 420ms ease',
                  }}
                />
              ))}
            </div>

            {/* Video stack */}
            <div
              ref={videoContainerRef}
              style={{
                position: 'relative',
                zIndex: 1,
                width: isMobile ? '100%' : '58%',
                flex: isMobile ? '1 1 0' : undefined,
                minHeight: isMobile ? 0 : undefined,
                maxHeight: isMobile ? undefined : '72vh',
                aspectRatio: isMobile ? undefined : '9/16',
                borderRadius: isMobile ? '0' : '16px',
                overflow: 'hidden',
                boxShadow: isMobile
                  ? 'none'
                  : '0 0 60px rgba(232,0,13,0.15), 0 0 0 1px rgba(232,0,13,0.08)',
                willChange: 'transform',
              }}
            >
              {PRODUCTS.map((product, i) => (
                <video
                  key={product.id}
                  ref={(el) => (videoRefs.current[i] = el)}
                  src={product.video}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster="/poster-placeholder.jpg"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: i === activeIndex ? 1 : 0,
                    transition: 'opacity 600ms ease',
                    willChange: 'transform',
                  }}
                />
              ))}
            </div>
          </div>

          {/* ── LEFT COLUMN — content ── */}
          <div
            style={{
              gridColumn: '1',
              gridRow: isMobile ? '2' : '1',
              padding: isMobile ? '3vh 5vw' : '5vh 5vw',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              position: 'relative',
              overflow: 'hidden',
              zIndex: 10,
              borderRight: isMobile ? 'none' : '1px solid rgba(255,255,255,0.04)',
            }}
          >
            {/* Always-visible header */}
            <div style={{ marginBottom: '0.75rem', flexShrink: 0 }}>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#E8000D',
                  display: 'block',
                  marginBottom: '0.4rem',
                }}
              >
                THIS WEEK'S DROP
              </span>
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '2rem',
                  color: '#F5F5F5',
                  letterSpacing: '-0.03em',
                }}
              >
                DROP #47
              </span>
            </div>

            {/* Animated product card area */}
            <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              {PRODUCTS.map((product, i) => (
                <div
                  key={product.id}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    gap: '0.9rem',
                    pointerEvents: i === activeIndex ? 'auto' : 'none',
                    paddingTop: '0.25rem',
                  }}
                >
                  {/* 1 — Number + name */}
                  <div
                    ref={(el) => (numNameRefs.current[i] = el)}
                    style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}
                  >
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.7rem',
                        color: '#E8000D',
                        fontWeight: 700,
                        minWidth: '22px',
                      }}
                    >
                      {product.id}
                    </span>
                    <h2
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 700,
                        fontSize: 'clamp(2.2rem, 4vw, 3.6rem)',
                        color: '#F5F5F5',
                        letterSpacing: '-0.04em',
                        lineHeight: 1.0,
                        margin: 0,
                      }}
                    >
                      {product.name}
                    </h2>
                  </div>

                  {/* 2 — Story + specs */}
                  <div
                    ref={(el) => (storyRefs.current[i] = el)}
                    style={{
                      borderLeft: '2px solid rgba(232,0,13,0.35)',
                      paddingLeft: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '1rem',
                        color: 'rgba(245,245,245,0.7)',
                        lineHeight: 1.7,
                        margin: 0,
                      }}
                    >
                      {product.story}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {product.specs.map((spec) => (
                        <span
                          key={spec}
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: '0.62rem',
                            color: '#888888',
                            letterSpacing: '0.07em',
                            textTransform: 'uppercase',
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.08)',
                            padding: '3px 9px',
                            borderRadius: '4px',
                          }}
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 3 — Quip */}
                  <div ref={(el) => (quipRefs.current[i] = el)}>
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '1rem',
                        color: '#888888',
                        fontStyle: 'italic',
                        margin: 0,
                      }}
                    >
                      {product.quip}
                    </p>
                  </div>

                  {/* 4 — Price + badge */}
                  <div
                    ref={(el) => (priceRefs.current[i] = el)}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                  >
                    <span
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 700,
                        fontSize: '1.5rem',
                        color: '#F5F5F5',
                      }}
                    >
                      {product.price}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        background: '#E8000D',
                        color: '#fff',
                        padding: '3px 10px',
                        borderRadius: '999px',
                      }}
                    >
                      {product.badge}
                    </span>
                  </div>

                  {/* 5 — Detail */}
                  <div ref={(el) => (detailRefs.current[i] = el)}>
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.72rem',
                        color: 'rgba(136,136,136,0.6)',
                        letterSpacing: '0.04em',
                        margin: 0,
                      }}
                    >
                      {product.specs.join(' · ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Progress dots */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                marginTop: '0.75rem',
                flexShrink: 0,
              }}
            >
              {PRODUCTS.map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: '8px',
                    width: i === activeIndex ? '24px' : '8px',
                    borderRadius: '9999px',
                    background: i === activeIndex ? '#E8000D' : 'rgba(255,255,255,0.2)',
                    transition: 'all 300ms ease',
                  }}
                />
              ))}
            </div>

            {/* Always-visible CTA */}
            <div
              style={{
                marginTop: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                alignItems: 'flex-start',
                flexShrink: 0,
              }}
            >
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background: '#E8000D',
                  color: '#fff',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '1rem',
                  padding: '14px 32px',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  letterSpacing: '-0.01em',
                }}
              >
                Cop the Bundle
              </motion.button>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '0.72rem',
                  color: '#888888',
                }}
              >
                Ships Monday. 200 made. Usually gone by noon.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* ── Lightbox ── */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.88)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
            }}
          >
            <img
              src={previewImage.src}
              alt={previewImage.name}
              style={{
                maxWidth: '90vw',
                maxHeight: '90vh',
                objectFit: 'contain',
                borderRadius: '12px',
                display: 'block',
              }}
            />
            {/* Product name label */}
            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(10,10,10,0.8)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '999px',
                padding: '6px 18px',
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: '0.85rem',
                color: '#F5F5F5',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              {previewImage.name}
            </div>
            {/* Close button */}
            <button
              onClick={() => setPreviewImage(null)}
              style={{
                position: 'absolute',
                top: '-14px',
                right: '-14px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#E8000D',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
                boxShadow: '0 2px 12px rgba(232,0,13,0.5)',
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}
