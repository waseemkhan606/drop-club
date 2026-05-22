import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { gsap, ScrollTrigger } from '../utils/gsap'

function FadeInY({ children, delay = 0, triggerRef }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}

function getNextMondayDays() {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=Sun, 1=Mon, ..., 6=Sat
  return dayOfWeek === 1 ? 0 : (8 - dayOfWeek) % 7
}

export default function BrandFlex() {
  const sectionRef = useRef(null)
  const videoWrapperRef = useRef(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const daysUntil = getNextMondayDays()
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    const wrapper = videoWrapperRef.current
    const section = sectionRef.current
    if (!wrapper || !section) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapper,
        {
          scale: 0.72,
          rotateX: 22,
          borderRadius: '20px',
          opacity: 0.5,
        },
        {
          scale: 1.0,
          rotateX: 0,
          borderRadius: '0px',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: 1.5,
          },
        }
      )
    })

    return () => ctx.revert()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email.trim()) setSubmitted(true)
  }

  let countdownText
  let countdownColor = '#F5F5F5'
  if (daysUntil === 0) {
    countdownText = 'Drop is live. Right now.'
    countdownColor = '#E8000D'
  } else if (daysUntil === 1) {
    countdownText = 'Next drop tomorrow.'
  } else {
    countdownText = `Next drop in ${daysUntil} days.`
  }

  return (
    <section
      ref={sectionRef}
      id="cop-it"
      style={{
        position: 'relative',
        height: '100vh',
        background:
          'radial-gradient(ellipse at 30% 50%, rgba(232,0,13,0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(232,0,13,0.06) 0%, transparent 50%), #0A0A0A',
        overflow: 'hidden',
      }}
    >
      {/* ── VIDEO WRAPPER (GSAP target) ── */}
      <div
        ref={videoWrapperRef}
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1400px',
          perspectiveOrigin: 'center center',
          transformOrigin: 'center center',
          willChange: 'transform',
          overflow: 'hidden',
        }}
      >
        <video
          src="/bland-flex.mp4"
          poster="/poster-placeholder.jpg"
          autoPlay
          muted
          loop
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            willChange: 'transform',
          }}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoReady(false)}
        />

        {/* Placeholder when video absent */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(160deg, #0f0000 0%, #1a0000 40%, #0a0000 70%, #050000 100%)',
            display: videoReady ? 'none' : 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 0,
          }}
        >
          {/* Animated scan lines */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(232,0,13,0.015) 3px, rgba(232,0,13,0.015) 4px)',
              pointerEvents: 'none',
            }}
          />
          {/* Center brand mark */}
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 'clamp(80px, 12vw, 160px)',
              color: 'rgba(232,0,13,0.04)',
              letterSpacing: '-0.04em',
              zIndex: 0,
              pointerEvents: 'none',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              lineHeight: 1,
            }}
          >
            DROP CLUB
          </span>
        </div>
      </div>

      {/* ── VIGNETTE ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 150px rgba(10,10,10,0.7)',
        }}
      />

      {/* ── TEXT OVERLAY ── */}
      <div
        style={{
          position: 'absolute',
          bottom: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          textAlign: 'center',
          width: '90%',
          maxWidth: '720px',
        }}
      >
        {/* Headline */}
        <FadeInY delay={0}>
          <h3
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 'clamp(3rem, 6.5vw, 5.5rem)',
              color: countdownColor,
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              marginBottom: '0.75rem',
            }}
          >
            {countdownText}
          </h3>
        </FadeInY>

        {/* Subtext */}
        <FadeInY delay={0.15}>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '1.05rem',
              color: 'rgba(136,136,136,0.85)',
              marginTop: '0.25rem',
              marginBottom: '2rem',
              lineHeight: 1.5,
            }}
          >
            Join 12,000 people who don't miss Mondays.
          </p>
        </FadeInY>

        {/* Email form */}
        <FadeInY delay={0.3}>
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(232,0,13,0.1)',
                border: '1px solid rgba(232,0,13,0.3)',
                borderRadius: '999px',
                padding: '12px 24px',
              }}
            >
              <span style={{ color: '#E8000D', fontSize: '1rem' }}>✓</span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '0.9rem',
                  color: '#F5F5F5',
                }}
              >
                You're on the list. See you Monday.
              </span>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(232,0,13,0.3)',
                  color: '#F5F5F5',
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '0.9rem',
                  padding: '12px 20px',
                  borderRadius: '999px',
                  width: '300px',
                  outline: 'none',
                  transition: 'border-color 200ms',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#E8000D')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(232,0,13,0.3)')}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background: '#E8000D',
                  color: '#fff',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  padding: '12px 24px',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                Notify Me
              </motion.button>
            </form>
          )}
        </FadeInY>

        {/* Ironic line */}
        <FadeInY delay={0.5}>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.78rem',
              color: 'rgba(136,136,136,0.5)',
              fontStyle: 'italic',
              marginTop: '1rem',
            }}
          >
            We won't spam you. We barely have time to pack boxes.
          </p>
        </FadeInY>
      </div>

      {/* ── FOOTER ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          zIndex: 10,
          textAlign: 'center',
          padding: '20px 0',
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.72rem',
            color: '#888888',
          }}
        >
          © DROP CLUB — Every Monday. No exceptions.
        </span>
      </div>
    </section>
  )
}