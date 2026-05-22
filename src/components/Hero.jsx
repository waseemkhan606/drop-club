import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap, ScrollTrigger } from '../utils/gsap'

const NAV_LINKS = ['Drops', 'Story', 'Cop It']

export default function Hero() {
  const videoRef = useRef(null)
  const videoWrapperRef = useRef(null)
  const sectionRef = useRef(null)
  const navRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const wrapper = videoWrapperRef.current
    if (!video || !wrapper) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        video,
        { scale: 1, rotateX: 0, opacity: 1, y: 0 },
        {
          scale: 0.9,
          rotateX: 14,
          opacity: 0.45,
          y: 80,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
    })

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const handleScroll = () => {
      if (window.scrollY > 20) {
        nav.classList.add('scrolled')
      } else {
        nav.classList.remove('scrolled')
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const stagger = {
    hidden: { opacity: 0, y: 40 },
    visible: (delay) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: 'easeOut', delay },
    }),
  }

  return (
    <section
      ref={sectionRef}
      style={{
        position: 'relative',
        height: '100vh',
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 20% 50%, rgba(232,0,13,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(232,0,13,0.08) 0%, transparent 50%), #0A0A0A',
      }}
    >
      {/* ── NAVBAR ── */}
      <nav
        ref={navRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          height: '60px',
          background: 'rgba(10,10,10,0.85)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          borderBottom: '1px solid rgba(232,0,13,0.3)',
          transition: 'background 300ms ease, border-bottom 300ms ease, backdrop-filter 300ms ease',
        }}
      >
        {/* Logo */}
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: '1.25rem',
            color: '#E8000D',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          DROP CLUB
        </span>

        {/* Nav links + badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'nowrap' }}>
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '0.85rem',
                color: '#888888',
                textDecoration: 'none',
                transition: 'color 200ms',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => (e.target.style.color = '#F5F5F5')}
              onMouseLeave={(e) => (e.target.style.color = '#888888')}
            >
              {link}
            </a>
          ))}

          {/* Live badge */}
          <motion.span
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background: '#E8000D',
              color: '#fff',
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '999px',
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap',
            }}
          >
            DROP #47 LIVE
          </motion.span>
        </div>
      </nav>

      {/* ── VIDEO BACKGROUND ── */}
      <div
        ref={videoWrapperRef}
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1200px',
          perspectiveOrigin: 'center bottom',
        }}
      >
        <video
          ref={videoRef}
          src="/hero-video.mp4"
          poster="/poster-hero.jpg"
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
            filter: 'contrast(1.1) saturate(1.2)',
            transformOrigin: 'center bottom',
            willChange: 'transform',
          }}
        />
        {/* Gradient overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            background:
              'linear-gradient(to bottom, rgba(10,10,10,0.5) 0%, rgba(10,10,10,0.75) 100%)',
          }}
        />
      </div>

      {/* ── FILM GRAIN OVERLAY ── */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
          pointerEvents: 'none',
          opacity: 0.35,
          mixBlendMode: 'overlay',
        }}
      >
        <defs>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>

      {/* ── HERO CONTENT ── */}
      <div
        style={{
          position: 'absolute',
          bottom: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: '700px',
          textAlign: 'center',
          zIndex: 10,
        }}
      >
        {/* Pill label */}
        <motion.div
          custom={0.1}
          initial="hidden"
          animate="visible"
          variants={stagger}
          style={{ marginBottom: '1.5rem' }}
        >
          <span
            style={{
              display: 'inline-block',
              border: '1px solid #E8000D',
              color: '#E8000D',
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '6px 16px',
              borderRadius: '999px',
              background: 'rgba(232,0,13,0.08)',
              backdropFilter: 'blur(4px)',
            }}
          >
            ⚡ MONDAY DROPS. EVERY WEEK.
          </span>
        </motion.div>

        {/* H1 */}
        <motion.h1
          custom={0.35}
          initial="hidden"
          animate="visible"
          variants={stagger}
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 'clamp(3.5rem, 8vw, 7rem)',
            lineHeight: 0.95,
            color: '#F5F5F5',
            letterSpacing: '-0.03em',
            whiteSpace: 'pre-line',
            marginBottom: '1.25rem',
          }}
        >
          {'Stuff worth\n'}
          <span style={{ color: '#E8000D' }}>copping</span>
          {' for.'}
        </motion.h1>

        {/* Subtext */}
        <motion.p
          custom={0.6}
          initial="hidden"
          animate="visible"
          variants={stagger}
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '1rem',
            color: '#888888',
            lineHeight: 1.5,
            maxWidth: '420px',
            margin: '0 auto 2rem',
          }}
        >
          A tee. A book. Stickers. A mug. $49. Ships Monday. Gone by Tuesday.
        </motion.p>

        {/* CTA */}
        <motion.div
          custom={0.85}
          initial="hidden"
          animate="visible"
          variants={stagger}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}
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
              padding: '16px 32px',
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '-0.01em',
            }}
          >
            See Drop #47 →
          </motion.button>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.72rem',
              color: '#888888',
            }}
          >
            200 bundles. Sells out fast.
          </span>
        </motion.div>
      </div>

      {/* ── SCROLL INDICATOR ── */}
      <div
        style={{
          position: 'absolute',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.65rem',
            color: '#888888',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          }}
        >
          scroll
        </span>
        <div style={{ width: '1px', background: 'rgba(232,0,13,0.3)', height: '32px', overflow: 'hidden' }}>
          <motion.div
            animate={{ scaleY: [0, 1, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: '1px', height: '32px', background: '#E8000D', transformOrigin: 'top' }}
          />
        </div>
      </div>
    </section>
  )
}