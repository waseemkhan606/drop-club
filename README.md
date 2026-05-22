# Drop Club

A weekly curated bundle brand — 4 items (tee, book, mug, stickers), 200 units, gone by noon Monday.

This repo contains two applications that run from the same codebase: a **public storefront** and an **AI-powered ops & design pipeline** for running each weekly drop.

---

## What's in the box

### Public Storefront (`/`)

The customer-facing landing page. Built in React with GSAP animations and Framer Motion.

| Section | What it does |
|---------|-------------|
| `Hero` | Full-screen video hero with brand statement |
| `WeeklyDrop` | This week's bundle — product thumbnails, video, specs |
| `About` | Brand story and pillars |
| `BrandFlex` | Social proof / community visual |

### Admin Ops Centre (`/admin.html`)

A dark-mode internal dashboard for planning, designing, and shipping each drop. It runs a 7-agent AI pipeline (via OpenRouter) and a live operations panel.

---

## The AI Pipeline

Each drop is produced by running 7 agents in sequence. Every agent generates 2–3 variations; you review, optionally edit, then approve one to pass its output as context into the next agent.

```
Brand Brief → Trend Analysis → Creative Brief → Design → Junior Analyst → Testing → CTO
```

| # | Agent | Role | What it produces |
|---|-------|------|-----------------|
| 1 | **Brand Brief** | Strategy | Brand positioning, tone of voice, design parameters, and product direction for the chosen topic |
| 2 | **Trend Analysis** | Research | Commercial trend data from live Google SERP results — what is actually selling, with product spec tables and sticker concepts |
| 3 | **Creative Brief** | Creative | Locked campaign name, colour palette, photography brief, copy framework (hero line, product lines, email subject, Instagram caption) |
| 4 | **Design** | Production | Full design token set, asset manifest with dimensions, component specs for the storefront, typography hierarchy |
| 5 | **Junior Analyst** | Engineering | Pre-deployment checklist, git commit plan, staging push procedure, environment variable audit |
| 6 | **Testing** | QA | Complete test suite — smoke tests, visual regression, performance benchmarks, accessibility checks |
| 7 | **CTO** | Leadership | Go/No-Go decision, production deployment runbook, monitoring checklist, incident response plan |

The pipeline also includes an **Operations Agent** (always-on) showing live order feed, inventory metrics, and fulfillment status.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 + inline styles |
| Animation | GSAP 3 + Framer Motion 12 |
| AI Gateway | OpenRouter (Google Gemini 2.5 Flash / 2.0 Flash) |
| Market Research | SerpAPI (Google SERP) |
| Fonts | Space Grotesk · Inter · JetBrains Mono (Google Fonts) |
| State Persistence | `localStorage` (pipeline context + agent configs) |

---

## Project Structure

```
drop-club/
├── index.html              # Public storefront entry
├── admin.html              # Admin ops centre entry
├── public/                 # Static assets (videos, product images)
├── src/
│   ├── main.jsx            # Storefront mount
│   ├── App.jsx             # Storefront root — Hero, WeeklyDrop, About, BrandFlex
│   ├── components/         # Storefront sections
│   ├── index.css           # Global styles
│   ├── utils/gsap.js       # GSAP plugin registration
│   └── admin/
│       ├── main.jsx        # Admin mount
│       ├── AdminApp.jsx    # Pipeline UI — full agent orchestration
│       ├── components/
│       │   └── DesignAgentWorkspace.jsx
│       ├── data/
│       │   ├── agents.js   # All 7 agent definitions (system/user prompts, models)
│       │   ├── topics.js   # Design topic categories (Desi Originals, etc.)
│       │   └── skills.md   # Brand bible — injected into every agent as context
│       ├── hooks/
│       │   ├── useVariationsRunner.js  # Streams N parallel completions from OpenRouter
│       │   └── useTrendSearch.js       # Runs SerpAPI queries for Trend Analysis agent
│       └── utils/
│           ├── openrouter.js  # OpenRouter API client + model list
│           └── serp.js        # SERP query builder + result formatter
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [OpenRouter](https://openrouter.ai) API key
- _(Optional)_ A [SerpAPI](https://serpapi.com) key for live trend research (free tier: 100 searches/month)

### Install

```bash
npm install
```

### Environment variables

Create a `.env` file in the project root (already gitignored):

```env
VITE_OPENROUTER_API_KEY=your_openrouter_key_here
VITE_SERPAPI_KEY=your_serpapi_key_here   # optional — can also be entered in the UI
```

### Run

```bash
# Public storefront
npm run dev
# → http://localhost:5173

# Admin ops centre
# → http://localhost:5173/admin.html
```

### Build

```bash
npm run build
```

---

## Running a Drop

1. Open `/admin.html`
2. Select the **Brand Brief** agent in the sidebar
3. Choose a **Design Topic** from the dropdown (e.g. a category from Desi Originals, or a cultural movement)
4. Click **RUN BRAND BRIEF AGENT** — 3 variations stream in parallel
5. Review each variation, optionally edit, then **APPROVE** one
6. The approved output flows automatically into the next agent as context
7. For **Trend Analysis**: enter your SerpAPI key and click **SEARCH TRENDS** before running the agent
8. For **Creative Brief**: choose a Creative Angle (Minimal, Bold, Narrative, Cultural, or Ironic)
9. Continue through all 7 agents until the CTO issues a go/no-go
10. Use **RUN FULL PIPELINE** in the top bar to auto-advance through agents after each approval

Pipeline state is saved to `localStorage` — you can close the tab and resume where you left off.

---

## Brand Constants

All AI output and visual design must conform to these non-negotiables (enforced in every agent system prompt):

- Background: `#0A0A0A` (near black — not pure black, not grey)
- Accent: `#E8000D` (Drop Red — used sparingly)
- Text: `#F5F5F5` (off-white)
- Headline font: Space Grotesk
- Body font: Inter
- Aesthetic: heavy, matte, pre-washed, raw but refined
- The tee is always 380gsm, oversized, made in Portugal
- The mug is always matte ceramic, made in Japan
- The sticker sheet always has 6 die-cut designs — one is always a little weird
- 200 units per drop. That's it.