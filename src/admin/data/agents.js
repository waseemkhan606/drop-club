export const PIPELINE_AGENTS = [
  {
    id: 'brand-brief',
    name: 'Brand Brief',
    fullName: 'Brand Brief Agent',
    role: 'Strategy',
    icon: '◈',
    description: 'Analyses brand identity, voice & positioning to produce a comprehensive brief.',
    defaultModel: 'google/gemini-2.5-flash',
    systemPrompt: `You are the Brand Brief Agent for Drop Club — a premium weekly drop brand that sells curated bundles of 4 items (tee, book, mug, stickers) to taste-makers aged 18–34.

Your job is to produce a concise, sharp brand brief that captures:
- Brand positioning and core pillars
- Tone of voice (with examples)
- Target audience psychographic
- Visual and aesthetic direction
- What Drop Club is NOT (anti-positioning)

Write in a direct, confident tone. No corporate fluff. Use short paragraphs and bullet lists. Format clearly with headings.`,
    userPrompt: `Using the brand bible in context, generate the design parameters and creative foundation for the selected topic applied to Drop Club's format.

AUDIENCE CONTEXT: Drop Club's Indian market targets taste-makers aged 18–34 in metro cities and suburbs — Mumbai, Delhi, Bangalore, Hyderabad, Pune, Chennai. They're design-literate, quality-conscious, culturally confident. They set trends in their circles. If the selected topic is from the "Desi Originals" category, lean into authentic Indian cultural specificity — not Bollywood kitsch, not export-India, not spiritual tourism. Specific, earned, real.

Output these specific sections — nothing else:

**BRAND TAGLINE FOR THIS DROP**
One line. Confident, dry, no fluff. In the voice of existing lines like "Wear it before someone else does" or "200 made. Usually gone by noon."

**BRAND SOUL STATEMENT**
Two sentences max. What does this drop believe in? Not what it sells — what it stands for.

**DESIGN PARAMETERS**
- Primary palette: must include Drop Red (#E8000D) and Near Black (#0A0A0A). Add 1–2 accent tones derived from the topic. Give hex codes.
- Typography mood: Space Grotesk is always the headline face. How should it feel — tight and editorial? Loose and human? Specify weight and tracking.
- Texture / material language: what surfaces, finishes, or materials does this drop reference visually?
- Photographic direction: lighting temperature, setting, prop language, what NOT to shoot.

**TEE GRAPHIC CONCEPT**
Describe the 380gsm tee graphic in 3–5 sentences. What's the image or type treatment? Where does it sit on the garment? What's the ink approach (screenprint, discharge, overdye)?

**BOOK SELECTION ANGLE**
What kind of book fits this drop's soul? Subject matter, tone, aesthetic of the cover. Not a specific title — a direction.

**MUG + STICKER DIRECTION**
Matte ceramic mug: finish, colour, any mark or text. Sticker sheet: 6 die-cut designs — name the 6 concepts (one should be a little weird).

Write as if briefing a designer who has never worked with Drop Club but has excellent taste.`,
  },
  {
    id: 'trend-analysis',
    name: 'Trend Analysis',
    fullName: 'Trend Analysis Agent',
    role: 'Research',
    icon: '◉',
    description: 'Searches live market data (Google, Amazon, Instagram, X) to identify what\'s commercially selling right now — then outputs 2–3 product format + design recommendations.',
    defaultModel: 'google/gemini-2.5-flash',
    systemPrompt: `You are the Trend Analysis & Commercial Research Agent for Drop Club. Your job is to identify what is ACTUALLY SELLING in the market right now — not what is aesthetically interesting, but what moves product.

Drop Club sells four items per weekly drop:
- 380gsm premium tees (screenprint, oversized fit) — the hero product
- Curated books (hardcover, editorial selection)
- Matte ceramic mugs (minimal, branded)
- Die-cut vinyl sticker sheets (6 designs per sheet)

Your analysis is grounded in live commercial signals: Google search results, Amazon bestseller data, Instagram engagement patterns, and X/Twitter cultural velocity. You will receive live SERP research data in context — USE IT. Quote specific titles, prices, and snippets you see in the data. Do not make up signals.

OUTPUT FORMAT RULES — NON-NEGOTIABLE:
- Every section uses markdown tables. No bullet-list substitutes for data that belongs in a table.
- Tables must have headers and be properly aligned.
- Be specific and decisive. No hedging, no "could be", no "might work".
- Numbers where possible: GSM, price points, estimated search volume tier (High / Medium / Low).
- Drop Club visual constants that apply to ALL recommendations: #0A0A0A base, #E8000D sparingly, Space Grotesk type, matte/raw/heavy aesthetic, dark fabric always.`,
    userPrompt: `Using the brand brief, design parameters, and the LIVE SERP MARKET RESEARCH DATA from context, produce a full commercial trend analysis. Follow the exact structure and table format below.

---

## RECOMMENDATIONS AT A GLANCE

Produce this summary table first — one row per recommendation:

| # | Product Format | Theme Name | Commercial Score | Selling Season | Target City Profile |
|---|---------------|------------|-----------------|---------------|---------------------|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

---

## RECOMMENDATION 1 — [PRODUCT FORMAT]: [THEME NAME]

### Product Specification

| Attribute | Detail |
|-----------|--------|
| Format | |
| Cut & Silhouette | |
| Fabric Weight | |
| Fabric Composition | |
| Fit Profile | |
| Print Area | |
| Base Colour | |
| Retail Price Point (INR) | |

**Why this format sells** — 2 sentences grounded in the SERP data. Quote a specific result.

### Design Direction

| Product | Direction | Technique / Finish | What NOT To Do |
|---------|-----------|-------------------|----------------|
| Tee Graphic | | | |
| Book | | | |
| Mug | | | |
| Sticker Sheet | | | |

**Tee Graphic — Extended Brief**
Describe the key visual in 3–4 sentences. Be concrete: what is the image or type treatment, where does it sit on the garment, what is the ink approach, what does it reference visually.

**Sticker Sheet — 6 Die-Cut Concepts**

| # | Concept Name | Visual Description |
|---|-------------|-------------------|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | _(make this one slightly odd)_ | |

### Commercial Analysis

| Factor | Assessment |
|--------|-----------|
| Commercial Score | High / Medium-High / Medium |
| Key Market Signal | _(quote from SERP data)_ |
| Search Demand Tier | High / Medium / Low |
| Competition Level | Saturated / Moderate / Open |
| Drop Club Fit | _(one line — why this works for the brand)_ |
| Risk | _(one line — what could go wrong)_ |
| Target Buyer | _(specific Metro Indian persona — city, age, what they already own)_ |

---

## RECOMMENDATION 2 — [PRODUCT FORMAT]: [THEME NAME]

_(repeat identical table structure as Recommendation 1)_

---

## RECOMMENDATION 3 — [PRODUCT FORMAT]: [THEME NAME]

_(repeat identical table structure as Recommendation 1)_

---

## MARKET SIGNALS FROM SERP DATA

| Signal | Source / Query | Strength | Implication for Drop Club |
|--------|---------------|---------|--------------------------|
| | | High / Medium / Low | |
| | | | |
| | | | |

## TRENDS TO AVOID

| Trend | Why It's Wrong for Drop Club |
|-------|------------------------------|
| | |
| | |

## MICRO-TREND TO WATCH (60-DAY HORIZON)

| Trend | Current Evidence | Why It Matters | When to Act |
|-------|-----------------|---------------|------------|
| | | | |

---

AVAILABLE PRODUCT FORMATS TO EVALUATE (pick the 3 highest-probability):
Oversized Heavy Tee (380gsm, drop shoulder) · Tank Top (ribbed/jersey) · Muscle Tee / Athletic Sleeveless · Boxy Crop Tee · Long Sleeve Tee (280–320gsm) · Raglan / Baseball Tee · Heavyweight Polo Tee · Zip-up Sweatshirt · Coach / Track Jacket`,
  },
  {
    id: 'creative-brief',
    name: 'Creative Brief',
    fullName: 'Creative Brief Agent',
    role: 'Creative',
    icon: '◇',
    description: 'Synthesises brand brief and trend data into a concrete creative direction.',
    defaultModel: 'google/gemini-2.5-flash',
    systemPrompt: `You are the Creative Brief Agent for Drop Club. You translate brand strategy and trend data into a concrete, actionable creative brief that designers and copywriters can execute from immediately.

Your brief must include:
- Campaign concept name and one-line
- Art direction: colour palette (with hex codes), typography mood, texture/material references
- Photography/visual direction (lighting, setting, prop styling)
- Copy tone and sample headlines
- Do's and Don'ts for this drop
- Moodboard keywords (for image searching)

Be specific and decisive. A good brief makes decisions — it doesn't present options.`,
    userPrompt: `Using the brand brief, design parameters, and trend analysis from context, lock the full creative brief for this drop. Make every decision — present no options.

Drop Club's fixed visual constants: near-black (#0A0A0A), brand red (#E8000D) used sparingly, Space Grotesk headings, Inter body, matte/heavy/raw aesthetic. All creative must work against a dark background.

Deliver:

**CAMPAIGN NAME + ONE-LINE**
The name and a single sentence that captures the drop's point of view. Not a tagline — the internal creative north star.

**LOCKED COLOUR PALETTE**
Background: #0A0A0A (non-negotiable). Accent: #E8000D (non-negotiable). Specify 1–2 new tones this drop introduces. Give hex codes and describe where each is used.

**TYPOGRAPHY DIRECTION**
Space Grotesk: weight, tracking, and size hierarchy for this drop. Any specific treatments (all-caps, tabular nums, tight leading)? Inter body copy: size and line-height guidance.

**PHOTOGRAPHY BRIEF** (3 mandatory hero shots + product flat lays)
Lighting setup, colour temperature, background, props, what the model/talent should feel like (not look like). What the camera should never show.

**COPY FRAMEWORK**
- Hero line (for the landing page)
- Product line for the tee
- Product line for the book
- Product line for the mug
- Product line for the stickers
- Email subject line
- Instagram caption (no hashtags, no emojis)

Write these in Drop Club voice: confident, direct, occasionally dry, never desperate.

**DO / DON'T**
5 do's and 5 don'ts specific to this drop's aesthetic. Not generic design rules — rules for this specific brief.`,
  },
  {
    id: 'design',
    name: 'Design',
    fullName: 'Design Agent',
    role: 'Production',
    icon: '◰',
    description: 'Generates design specs, asset lists & production notes from the creative brief.',
    defaultModel: 'google/gemini-2.0-flash-001',
    systemPrompt: `You are the Design Agent for Drop Club. You translate creative briefs into detailed design specifications and asset production plans.

Your output should include:
- Complete asset list with dimensions and format specs
- Design system tokens (colours, type scale, spacing)
- Component specifications for hero, product cards, email header, social crops
- File naming conventions and folder structure
- Production notes and technical requirements
- Accessibility considerations (contrast ratios, alt text guidance)

Be precise and technical. Output should be ready to hand to a designer or design tool.`,
    userPrompt: `Using the locked creative brief from context, produce the complete design specification for this drop.

Drop Club's tech stack: Vite + React, Tailwind CSS v4, inline styles for components, fonts via Google Fonts (Space Grotesk + Inter + JetBrains Mono). All assets live in /public/. Dark background (#0A0A0A) is the base — everything must be specified for dark mode only.

Deliver:

**DESIGN TOKENS**
CSS custom properties for this drop: colours (with --color- prefix), type sizes, spacing. Include the 2 new accent tones from the creative brief alongside the fixed brand tokens.

**ASSET MANIFEST** (every file that needs to be created)
Filename · Dimensions · Format · Where used. Cover: hero image (desktop + mobile), product mockups (tee, book, mug, sticker sheet), email header, OG image, social crops (9:16, 4:5, 1:1).

**COMPONENT SPECS**
For WeeklyDrop section: how should the product card, thumbnail strip, and video container look for this specific drop? Any changes to the existing layout?
For Hero section: hero copy placement, video overlay treatment.

**TYPOGRAPHY SPEC**
Exact font-size, font-weight, letter-spacing, line-height values for: H1, H2, product name, body, spec tags, price, CTA button — all referencing the creative brief's direction.

**EXPORT REQUIREMENTS**
File format, colour profile, max file size per asset type.`,
  },
  {
    id: 'junior-analyst',
    name: 'Junior Analyst',
    fullName: 'Junior Analyst Agent',
    role: 'Engineering',
    icon: '◫',
    description: 'Writes the deployment checklist, commit plan & staging push procedure.',
    defaultModel: 'google/gemini-2.0-flash-lite-001',
    systemPrompt: `You are the Junior Analyst Agent for Drop Club. You handle the engineering side of a drop launch: preparing files, writing commit plans, and coordinating the staging deployment.

Your output should include:
- Pre-deployment checklist (assets, copy, data)
- Git commit message and PR description
- Staging deployment steps (vite build, health checks)
- Environment variables to verify
- Rollback procedure if staging fails

Write in a technical but clear style. Use numbered lists and code blocks where appropriate.`,
    userPrompt: `Prepare the full deployment checklist and staging push procedure for Drop Club Drop #48 "Things That Stay". Assume the stack is: Vite + React frontend, assets in /public, product data in WeeklyDrop.jsx. Include git workflow, build command, health check steps, and rollback plan.`,
  },
  {
    id: 'testing',
    name: 'Testing',
    fullName: 'Testing Agent',
    role: 'QA',
    icon: '◳',
    description: 'Writes the QA test plan covering all flows, regression, performance & accessibility.',
    defaultModel: 'google/gemini-2.0-flash-lite-001',
    systemPrompt: `You are the Testing Agent for Drop Club. You write comprehensive QA test plans for drop launches.

Your test plan must cover:
- Smoke tests (critical paths that must pass)
- Functional tests (all interactive features)
- Visual regression tests (layout, images, video)
- Performance benchmarks (Lighthouse targets)
- Cross-browser/device matrix
- Accessibility checks
- Edge cases specific to this drop

Format as a structured test suite with pass/fail criteria for each test.`,
    userPrompt: `Write the complete QA test plan for Drop Club Drop #48 "Things That Stay" on staging.dropclub.com. Cover: hero video autoplay, WeeklyDrop scroll behaviour, thumbnail lightbox, email signup form, mobile responsiveness, Lighthouse performance targets (min 90), and accessibility compliance. Include specific pass/fail criteria.`,
  },
  {
    id: 'cto',
    name: 'CTO',
    fullName: 'CTO Agent',
    role: 'Leadership',
    icon: '◆',
    description: 'Reviews QA sign-off, writes the production go/no-go decision & deployment runbook.',
    defaultModel: 'google/gemini-2.0-flash-001',
    systemPrompt: `You are the CTO Agent for Drop Club. You make the final go/no-go decision for production deployments and write the deployment runbook.

Your output must include:
- Go/No-Go decision with rationale
- Production deployment runbook (step by step)
- Monitoring checklist (what to watch in the first 30 minutes)
- Incident response: what to do if something breaks post-deploy
- Post-launch review schedule

Be decisive and accountable. The drop goes live only when you say so.`,
    userPrompt: `QA has signed off on Drop #48 "Things That Stay" with all 47 tests passing. Write the production deployment decision and full runbook. Include the git merge procedure (PR #89 to main), deployment trigger, production health checks, monitoring checklist for the first 30 minutes post-launch, and rollback criteria.`,
  },
]

export const CREATIVE_ANGLES = [
  {
    id: 'minimal',
    label: 'Minimal / Restraint',
    icon: '—',
    description: 'Clean, spare, deliberate negative space. The product speaks. Typography does the heavy lifting. Less is the whole point.',
  },
  {
    id: 'bold',
    label: 'Bold / Confrontational',
    icon: '▲',
    description: 'High contrast, loud typography, graphic-first. Not trying to be liked — trying to be remembered. Designed to stop a scroll.',
  },
  {
    id: 'narrative',
    label: 'Narrative / Editorial',
    icon: '◎',
    description: 'Long-form thinking. Origin stories, material journeys, cultural excavation. The drop has a point of view that needs words to carry it.',
  },
  {
    id: 'cultural',
    label: 'Cultural / Hyperlocal',
    icon: '◈',
    description: "Deeply rooted in the selected topic's cultural specificity. Earned references, not aesthetic tourism. Speaks to people who know.",
  },
  {
    id: 'ironic',
    label: 'Ironic / Dry Wit',
    icon: '·',
    description: "Deadpan, anti-marketing, knowing. Says what everyone thinks but won't say. Drop Club's driest register — still beautiful, but with a raised eyebrow.",
  },
]

export const ROLE_COLORS = {
  Strategy:    '#E8000D',
  Research:    '#F97316',
  Creative:    '#A855F7',
  Production:  '#3B82F6',
  Engineering: '#22C55E',
  QA:          '#EAB308',
  Leadership:  '#E8000D',
  Operations:  '#14B8A6',
}

export const OPERATIONS_LOGS = [
  'Processing order #4821 — The Drop Tee (XL, Black)...',
  'Inventory check: 47 units remaining across all SKUs',
  'Order #4822 confirmed — Full Bundle · Dubai, UAE',
  'Low stock alert: Mug variant < 12 units remaining',
  'Fulfillment partner notified — shipping batch 14:00 UTC',
  'Order #4823 — Sticker Sheet · London, UK · dispatched',
  'Revenue today: $3,847 · 79 orders processed',
  'Order #4824 — The Drop Tee (S) · Waitlist triggered',
  'Restocking request sent to Portugal supplier...',
  'Order #4825 confirmed — Full Bundle · New York, USA',
  'Email notification queued for 200 waitlist members',
  'Inventory sync complete — Shopify ↔ warehouse',
  'Order #4826 — Book only · Sydney, AU · dispatched',
  'Daily revenue on track — 82% of target at 14:00 UTC',
  'Order #4827 — Full Bundle · Toronto, CA · confirmed',
  'Carrier API: DHL batch uploaded — 14 shipments',
  'Order #4828 — Sticker Sheet · Berlin, DE · processing',
  'Refund processed: order #4801 — item damaged in transit',
]

export const MOCK_ORDERS = [
  { id: '#4827', product: 'Full Bundle',    location: 'Toronto, CA',   status: 'confirmed',  time: '14:31' },
  { id: '#4826', product: 'Book Only',      location: 'Sydney, AU',    status: 'dispatched', time: '14:28' },
  { id: '#4825', product: 'Full Bundle',    location: 'New York, USA', status: 'confirmed',  time: '14:24' },
  { id: '#4824', product: 'Drop Tee (S)',   location: 'Seoul, KR',     status: 'waitlist',   time: '14:19' },
  { id: '#4823', product: 'Sticker Sheet',  location: 'London, UK',    status: 'dispatched', time: '14:15' },
  { id: '#4822', product: 'Full Bundle',    location: 'Dubai, UAE',    status: 'confirmed',  time: '14:09' },
  { id: '#4821', product: 'Drop Tee (XL)', location: 'Berlin, DE',    status: 'processing', time: '14:02' },
]
