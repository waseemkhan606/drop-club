import { useRef, useEffect, useState } from 'react'
import { motion, useInView, useMotionValue, animate } from 'framer-motion'

const STATS = [
  { value: 47, suffix: '', label: 'Drops Shipped' },
  { value: 12, suffix: 'k+', label: 'Bundles Out There' },
  { value: 0, suffix: '', label: 'Restocks. Ever.' },
]

function CountUp({ to, suffix, inView }) {
  const motionVal = useMotionValue(0)
  const [display, setDisplay] = useState('0')

  useEffect(() => {
    if (!inView) return
    const controls = animate(motionVal, to, {
      duration: to === 0 ? 0.1 : 1.6,
      ease: 'easeOut',
    })
    const unsubscribe = motionVal.on('change', (v) => {
      setDisplay(Math.round(v).toString())
    })
    return () => {
      controls.stop()
      unsubscribe()
    }
  }, [inView, to, motionVal])

  return (
    <span>
      {display}
      {suffix}
    </span>
  )
}

function FadeInY({ children, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}

export default function About() {
  const statsRef = useRef(null)
  const statsInView = useInView(statsRef, { once: true, margin: '-60px' })

  return (
    <section
      id="story"
      style={{
        minHeight: '100vh',
        background: '#0A0A0A',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12vh 2rem',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ── BACKGROUND VIDEO ── */}
      <video
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4"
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
          opacity: 0.35,
          willChange: 'transform',
        }}
      />

      {/* Dark overlay — heavy at edges, lighter at center */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0.82) 70%, rgba(10,10,10,0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* ── CONTENT ── */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '780px' }}>

        {/* Overline */}
        <FadeInY delay={0}>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#E8000D',
              display: 'block',
              marginBottom: '1.25rem',
            }}
          >
            THE DEAL
          </span>
        </FadeInY>

        {/* H2 */}
        <FadeInY delay={0.15}>
          <h2
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 'clamp(3rem, 6vw, 5.5rem)',
              color: '#F5F5F5',
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              margin: '0 auto 2rem',
            }}
          >
            We pick.<br />
            <span style={{ color: '#E8000D' }}>We pack.</span><br />
            You cop.
          </h2>
        </FadeInY>

        {/* Body copy */}
        <FadeInY delay={0.3}>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '1.05rem',
              color: 'rgba(136,136,136,0.9)',
              lineHeight: 1.8,
              maxWidth: '560px',
              margin: '0 auto',
            }}
          >
            <p>
              Every week our team finds one tee worth wearing, one book worth
              reading, one sticker worth putting on your laptop, and one mug for
              your sad desk coffee.
            </p>
            <p style={{ marginTop: '1rem' }}>
              We bundle it. We drop it Monday. It sells out. You either copped
              or you didn't. No restocks. No excuses. See you next Monday.
            </p>
          </div>
        </FadeInY>

        {/* Red rule */}
        <FadeInY delay={0.45}>
          <div
            style={{
              width: '40px',
              height: '2px',
              background: '#E8000D',
              margin: '3rem auto',
            }}
          />
        </FadeInY>

        {/* Stats row */}
        <FadeInY delay={0.55}>
          <div
            ref={statsRef}
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '4rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            {STATS.map((stat) => (
              <div
                key={stat.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  borderTop: '1px solid rgba(232,0,13,0.4)',
                  paddingTop: '20px',
                  width: '100%',
                  maxWidth: '140px',
                }}
              >
                <span
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                    fontSize: '3.5rem',
                    color: '#F5F5F5',
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                  }}
                >
                  <CountUp to={stat.value} suffix={stat.suffix} inView={statsInView} />
                </span>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '0.82rem',
                    color: '#888888',
                    marginTop: '6px',
                  }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </FadeInY>

        {/* Ironic footnote */}
        <FadeInY delay={0.7}>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.75rem',
              color: 'rgba(136,136,136,0.4)',
              fontStyle: 'italic',
              marginTop: '2rem',
            }}
          >
            (The 0 restocks thing is not a flex. We just don't know how to restock.)
          </p>
        </FadeInY>

      </div>
    </section>
  )
}