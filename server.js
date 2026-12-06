// server.ts
import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import express from "express";
import { createServer as createViteServer } from "vite";

// src/data/seedData.ts
var SEED_DATABASE = {
  version: "5.0.0",
  pages: [
    {
      id: "page-home",
      slug: "/",
      title: "Home \u2014 Studio Showcase",
      status: "published",
      updatedAt: "2026-12-04T10:30:00Z",
      blocks: [
        {
          id: "blk-hero",
          type: "hero",
          label: "Kinetic Hero",
          visible: true,
          eyebrow: "Independent Practice \xB7 London E2",
          heading: "Crafting digital products people remember.",
          subheading: "Brand identity, editorial web systems, and custom software built directly by senior partners. Transparent scopes, zero templates.",
          ctaLabel: "Start a project",
          imageUrl: "/src/assets/images/hero_studio_atelier_1796461039515.jpg",
          imageAlt: "Northfield Studio architectural workspace with travertine table",
          accentStyle: "default",
          paddingY: "generous"
        },
        {
          id: "blk-marquee",
          type: "marquee",
          label: "Client Index Marquee",
          visible: true,
          eyebrow: "Client Roster",
          heading: "Selected Collaborations",
          accentStyle: "default",
          paddingY: "compact"
        },
        {
          id: "blk-spotlight",
          type: "service-spotlight",
          label: "01 Dark Discipline Monolith",
          visible: true,
          eyebrow: "01 \u2014 Brand Identity",
          heading: "Strategy, naming and a complete visual system.",
          subheading: "From wordmark to spatial motion. Built to hold up across every surface you touch \u2014 print, screen, packaging, and product.",
          ctaLabel: "Explore Identity Systems",
          accentStyle: "dark",
          paddingY: "generous"
        },
        {
          id: "blk-services",
          type: "services-columns",
          label: "02\u201304 Services Columns",
          visible: true,
          eyebrow: "Disciplines",
          heading: "Three more disciplines.",
          subheading: "One accountable team. The senior designers you meet on day one are the people who build the work.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-work",
          type: "work-gallery",
          label: "Featured Work Gallery",
          visible: true,
          eyebrow: "Selected Work \xB7 2025\u20132026",
          heading: "Recent projects.",
          subheading: "End-to-end brand and product engagements with measurable outcomes.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-stats",
          type: "stats-band",
          label: "Monumental Practice Stats",
          visible: true,
          eyebrow: "By the numbers",
          heading: "Nine years in independent practice.",
          subheading: "Studio metrics across client cohorts since 2017.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-testimonials",
          type: "testimonials",
          label: "Editorial Quote Slider",
          visible: true,
          eyebrow: "In their words",
          heading: "Client Perspectives",
          accentStyle: "default",
          paddingY: "generous"
        },
        {
          id: "blk-pricing",
          type: "pricing",
          label: "Fixed Scopes & Cobalt Event",
          visible: true,
          eyebrow: "Transparent Pricing",
          heading: "Fixed scopes. No surprises.",
          subheading: "Every project is scoped and priced in writing before kickoff. Real starting points, never teaser rates.",
          ctaLabel: "Book a call",
          accentStyle: "accent",
          paddingY: "normal"
        },
        {
          id: "blk-faq",
          type: "faq",
          label: "Typographic FAQ Accordion",
          visible: true,
          eyebrow: "Questions",
          heading: "Answered, plainly.",
          subheading: "No sales theatre. If your timeline or budget does not fit, we will tell you honestly.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-about",
          type: "about-split",
          label: "Sticky Studio & Team Split",
          visible: true,
          eyebrow: "The Practice",
          heading: "Small by design. Senior by default.",
          subheading: "Founded in East London, Northfield operates without account managers or junior hand-offs.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-blog",
          type: "blog-preview",
          label: "Asymmetric Studio Journal",
          visible: true,
          eyebrow: "Journal \xB7 2026",
          heading: "From the studio.",
          subheading: "Field notes on editorial typography, performance, and durable systems.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "blk-newsletter",
          type: "newsletter",
          label: "Rotated Cobalt Poster",
          visible: true,
          eyebrow: "The studio note \xB7 monthly",
          heading: "One useful email a month.",
          subheading: "Design and engineering notes from our desk. No spam, no course funnels.",
          ctaLabel: "Subscribe",
          accentStyle: "accent",
          paddingY: "normal"
        },
        {
          id: "blk-contact",
          type: "contact-form",
          label: "Domain & Project Brief Form",
          visible: true,
          eyebrow: "New Enquiries",
          heading: "Have a project in mind?",
          subheading: "Share your domain, problem, and target window. We reply within one working day.",
          ctaLabel: "Send message",
          accentStyle: "default",
          paddingY: "generous"
        }
      ]
    },
    {
      id: "page-services",
      slug: "/services",
      title: "Services & Engagement Models",
      status: "published",
      updatedAt: "2026-12-02T14:15:00Z",
      blocks: [
        {
          id: "svc-blk-1",
          type: "service-spotlight",
          label: "01 Dark Discipline Monolith",
          visible: true,
          eyebrow: "01 \u2014 Brand Identity",
          heading: "Strategy, naming and a complete visual system.",
          subheading: "Comprehensive brand architecture built to scale across print and digital.",
          accentStyle: "dark",
          paddingY: "generous"
        },
        {
          id: "svc-blk-2",
          type: "services-columns",
          label: "02\u201304 Services Columns",
          visible: true,
          eyebrow: "Full Capability Index",
          heading: "Web, Product & Editorial Strategy.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "svc-blk-3",
          type: "pricing",
          label: "Fixed Scopes",
          visible: true,
          eyebrow: "Investment",
          heading: "Fixed scopes. No surprises.",
          accentStyle: "accent",
          paddingY: "normal"
        }
      ]
    },
    {
      id: "page-about",
      slug: "/about",
      title: "About Northfield Studio",
      status: "published",
      updatedAt: "2026-11-28T09:00:00Z",
      blocks: [
        {
          id: "abt-blk-1",
          type: "about-split",
          label: "Studio Philosophy & Team",
          visible: true,
          eyebrow: "Practice",
          heading: "Built for longevity over trend.",
          accentStyle: "default",
          paddingY: "generous"
        },
        {
          id: "abt-blk-2",
          type: "stats-band",
          label: "Practice Numbers",
          visible: true,
          eyebrow: "Track Record",
          heading: "Nine years in practice.",
          accentStyle: "default",
          paddingY: "normal"
        }
      ]
    },
    {
      id: "page-work",
      slug: "/portfolio",
      title: "Selected Work Archive",
      status: "published",
      updatedAt: "2026-12-03T11:00:00Z",
      blocks: [
        {
          id: "wrk-blk-1",
          type: "work-gallery",
          label: "Featured Work Gallery",
          visible: true,
          eyebrow: "Archive \xB7 Selected Studio Commissions",
          heading: "Selected work.",
          subheading: "End-to-end brand identity, web systems, and digital product engagements.",
          accentStyle: "default",
          paddingY: "normal"
        },
        {
          id: "wrk-blk-2",
          type: "testimonials",
          label: "Client Perspectives",
          visible: true,
          eyebrow: "In their words",
          heading: "Client Perspectives",
          accentStyle: "default",
          paddingY: "normal"
        }
      ]
    },
    {
      id: "page-contact",
      slug: "/contact",
      title: "Contact & Project Scope Intake",
      status: "published",
      updatedAt: "2026-12-03T11:00:00Z",
      blocks: [
        {
          id: "cnt-blk-1",
          type: "contact-form",
          label: "Domain & Project Brief Form",
          visible: true,
          eyebrow: "Studio Desk Intake",
          heading: "Have a project in mind?",
          subheading: "Include your current or desired domain name, target budget, and timeline. Submissions appear immediately in the Studio Desk Leads CRM.",
          ctaLabel: "Send message",
          accentStyle: "default",
          paddingY: "generous"
        },
        {
          id: "cnt-blk-2",
          type: "faq",
          label: "Intake FAQ Accordion",
          visible: true,
          eyebrow: "Questions",
          heading: "Answered, plainly.",
          accentStyle: "default",
          paddingY: "normal"
        }
      ]
    }
  ],
  pageVersions: [
    {
      id: "ver-initial",
      pageId: "page-home",
      label: "v5.0 Launch Baseline",
      createdAt: "2026-12-04T10:30:00Z",
      blocks: []
    }
  ],
  sectionTemplates: [
    {
      id: "tpl-dark-spotlight",
      name: "Dark Monolith Feature",
      description: "High-contrast graphite section with giant numeral and single offer.",
      block: {
        type: "service-spotlight",
        label: "Monolith Spotlight",
        visible: true,
        eyebrow: "01 \u2014 Signature Offer",
        heading: "Focused transformation in six weeks.",
        subheading: "A dedicated senior pair focused on one flagship product or brand launch.",
        ctaLabel: "Scope a Sprint",
        accentStyle: "dark",
        paddingY: "generous"
      }
    },
    {
      id: "tpl-poster-newsletter",
      name: "Tilted Cobalt Poster",
      description: "Editorial offset newsletter capture block.",
      block: {
        type: "newsletter",
        label: "Studio Dispatch Poster",
        visible: true,
        eyebrow: "Monthly Dispatch",
        heading: "Notes on clarity & craft.",
        subheading: "Twelve thoughtful essays a year. Zero growth hacks.",
        ctaLabel: "Subscribe",
        accentStyle: "accent",
        paddingY: "normal"
      }
    },
    {
      id: "tpl-pricing-band",
      name: "Fixed-Scope Pricing Tier",
      description: "Ruled lines paired with one high-intent accent band.",
      block: {
        type: "pricing",
        label: "Scope Matrix",
        visible: true,
        eyebrow: "Clear Terms",
        heading: "Fixed scopes. No surprises.",
        subheading: "Transparent pricing agreed prior to kickoff.",
        ctaLabel: "Book a call",
        accentStyle: "accent",
        paddingY: "normal"
      }
    }
  ],
  services: [
    {
      id: "srv-1",
      number: "01",
      title: "Brand Identity",
      summary: "Strategy, naming, typographic systems, and comprehensive visual guidelines built to hold up across print, spatial signage, and screen.",
      deliverables: ["Brand architecture & positioning", "Custom wordmark & monogram", "Variable typography & token kit", "48-page digital guidelines"],
      startingPrice: "$4,500",
      timeline: "4\u20135 weeks",
      featured: true
    },
    {
      id: "srv-2",
      number: "02",
      title: "Website Design",
      summary: "Fast, accessible editorial websites engineered to convert. Real typography, semantic markup, and clean CMS authoring.",
      deliverables: ["Information architecture", "Custom art direction & motion", "React / TypeScript build", "WCAG AA & Core Web Vitals audit"],
      startingPrice: "$6,000",
      timeline: "5\u20137 weeks"
    },
    {
      id: "srv-3",
      number: "03",
      title: "Product Design",
      summary: "Research-led interfaces for SaaS platforms and internal studio tools. Systems that engineers can ship cleanly without guesswork.",
      deliverables: ["Workflow audit & wireframes", "Interactive Figma token library", "Component specs & edge states", "Design QA with engineering"],
      startingPrice: "$8,000",
      timeline: "6\u201310 weeks"
    },
    {
      id: "srv-4",
      number: "04",
      title: "Content Strategy",
      summary: "Messaging hierarchy, editorial voice, and technical copywriting. The words that make complex products obvious in five seconds.",
      deliverables: ["Positioning narrative", "Homepage & product copy", "Case study interviews", "Editorial calendar"],
      startingPrice: "$2,500",
      timeline: "2\u20133 weeks"
    }
  ],
  pricingTiers: [
    {
      id: "tier-starter",
      badge: "Identity Only",
      name: "Starter",
      priceAmount: 4500,
      priceSuffix: "/ project",
      summary: "Focused brand identity system built for seed-stage launches and rapid turnarounds.",
      features: [
        "Wordmark & bespoke visual mark",
        "Typography scale & color tokens",
        "48-page guidelines specification",
        "2 structured revision rounds"
      ],
      ctaLabel: "Scope Starter",
      highlighted: false,
      prefillTopic: "Brand identity"
    },
    {
      id: "tier-studio",
      badge: "Most Chosen",
      name: "Studio",
      priceAmount: 12e3,
      priceSuffix: "/ project",
      summary: "Complete brand identity, bespoke multi-page editorial website, CMS & launch engineering.",
      features: [
        "Everything in Starter Identity",
        "5\u20138 page bespoke editorial website",
        "CMS setup & Studio Desk training",
        "Technical SEO + Open Graph metadata",
        "3 structured revision milestones",
        "30-day post-launch engineering care"
      ],
      ctaLabel: "Book a discovery call",
      highlighted: true,
      prefillTopic: "Studio ($12,000)"
    },
    {
      id: "tier-partner",
      badge: "Ongoing Retainer",
      name: "Partner",
      priceAmount: 3200,
      priceSuffix: "/ month",
      summary: "Dedicated senior product, brand, and engineering velocity on predictable monthly cadence.",
      features: [
        "Monthly product & brand design",
        "Editorial campaign & landing builds",
        "Core Web Vitals & SEO audits",
        "Priority async Slack / Desk channel"
      ],
      ctaLabel: "Enquire Retainer",
      highlighted: false,
      prefillTopic: "Product design"
    }
  ],
  estimatorAddons: [
    { id: "add-motion", label: "Bespoke Scroll & Micro-Motion System", priceDelta: 2200, weeksDelta: 1 },
    { id: "add-cms", label: "White-Label CMS & Team Training", priceDelta: 1800, weeksDelta: 1 },
    { id: "add-pages", label: "4 Extra Custom Campaign Pages", priceDelta: 1600, weeksDelta: 1 },
    { id: "add-rush", label: "Priority 3-Week Sprint Delivery", priceDelta: 2500, weeksDelta: -2 }
  ],
  heroMetrics: {
    launchesLabel: "120+ launches \xB7 9 years independent",
    referralRate: 94,
    referralLabel: "Client Referral Rate",
    slotsOpenLabel: "2 slots open",
    allocationTitle: "Studio Allocation \xB7 Q1 Capacity",
    allocationItems: [
      { id: "alloc-1", label: "Identity", pct: 35, tone: "dark" },
      { id: "alloc-2", label: "Systems", pct: 45, tone: "accent" },
      { id: "alloc-3", label: "Open", pct: 20, tone: "hatched" }
    ]
  },
  caseStudies: [
    {
      id: "cs-1",
      slug: "northstar-wayfinding",
      client: "Northstar",
      title: "Northstar \u2014 a clearer way to see.",
      discipline: "Identity",
      tags: ["Identity", "Spatial", "Web"],
      year: "2026",
      featured: true,
      image: "/src/assets/images/work_northstar_identity_1796461040504.jpg",
      imageAlt: "Cobalt blue and cream architectural wayfinding monoliths and stationery for Northstar",
      summary: "Reimagining architectural wayfinding and digital presence for an urban transit and civic signage consultancy.",
      challenge: "Northstar had outgrown a fragmented 2018 identity that failed at small mobile sizes and lacked rigor across physical civic signage bids.",
      approach: "We established a modular directional grid anchored by a crisp stencil-cut N monogram, paired with high-contrast cobalt and warm stone print and web tokens.",
      outcomeMetric: "+110% qualified inbound RFPs in 90 days",
      deliverables: ["Visual Identity", "Signage Grid System", "Editorial Website", "Bid Deck Templates"],
      isSamplePlaceholder: false
    },
    {
      id: "cs-2",
      slug: "fieldwork-platform",
      client: "Fieldwork",
      title: "Fieldwork \u2014 calm precision for architecture teams.",
      discipline: "Web",
      tags: ["Web", "Product"],
      year: "2026",
      featured: false,
      image: "/src/assets/images/work_fieldwork_platform_1796461041535.jpg",
      imageAlt: "Matte anodized desktop monitor on travertine plinth showing geometric grid layout",
      summary: "A unified marketing site and project-tracking interface for an engineering and architectural specification platform.",
      challenge: "Engineers spent hours hunting through nested PDFs; the legacy site looked indistinguishable from generic SaaS templates.",
      approach: "Replaced generic rounded-card marketing copy with an interactive specification preview and tabular comparison architecture.",
      outcomeMetric: "38% faster demo-to-trial conversion",
      deliverables: ["Product UI Architecture", "Design Token System", "Marketing Flagship"],
      isSamplePlaceholder: false
    },
    {
      id: "cs-3",
      slug: "common-ground-monograph",
      client: "Common Ground",
      title: "Common Ground \u2014 print rigor meets digital archive.",
      discipline: "Strategy",
      tags: ["Strategy", "Editorial"],
      year: "2025",
      featured: false,
      image: "/src/assets/images/work_commonground_editorial_1796461041785.jpg",
      imageAlt: "Open uncoated paper architectural monograph and vermilion-spined print book on dark stone",
      summary: "Editorial strategy, monograph publication design, and searchable digital archive for an urban housing research collective.",
      challenge: "Ten years of civic housing research was locked inside unindexed print essays and scattered blog posts.",
      approach: "Designed a dual print/web monograph framework sharing one typographic scale, pairing vermilion print indexing with instant faceted digital search.",
      outcomeMetric: "14,000+ Q1 monograph downloads",
      deliverables: ["Editorial Strategy", "240-Page Print Monograph", "Digital Research Index"],
      isSamplePlaceholder: false
    },
    {
      id: "cs-4",
      slug: "lumen-calibration-console",
      client: "Lumen",
      title: "Lumen \u2014 hardware-grade software calibration.",
      discipline: "Product",
      tags: ["Product", "Systems"],
      year: "2025",
      featured: false,
      image: "/src/assets/images/work_lumen_interface_1796461041928.jpg",
      imageAlt: "Matte black calibration hardware console next to illuminated glass alignment grid",
      summary: "Operator console UI and optical alignment iconography for an architectural lighting studio instrument.",
      challenge: "Stage and gallery lighting technicians needed zero-glare dark interfaces readable in pitch-dark venues without losing precision.",
      approach: "Engineered a high-legibility charcoal-and-moss token palette with strict tabular numerals and zero-latency keyboard stepping.",
      outcomeMetric: "59% faster field calibration setup",
      deliverables: ["Console Interface", "Custom Icon Set", "Dark-Environment Palette"],
      isSamplePlaceholder: false
    }
  ],
  posts: [
    {
      id: "post-1",
      slug: "why-your-homepage-needs-one-job",
      title: "Why your homepage needs one job.",
      category: "Design",
      publishedAt: "12 Nov 2026",
      readTime: "6 min read",
      featured: true,
      image: "/src/assets/images/journal_editorial_feature_1796461042055.jpg",
      imageAlt: "Brass dividers, typography specimen sheets, and linen-bound studio notebook on oak desk",
      excerpt: "A homepage that tries to explain every feature to every buyer ends up convincing nobody. Pick one primary action and orchestrate the page around it.",
      body: [
        "Most studio and SaaS homepages fail before the first scroll because they treat the hero section like an airport departures board: four competing CTAs, a rotating carousel of vague promises, and a floating stat pill begging for trust.",
        "At Northfield, every site begins with a single diagnostic question: what is the one irreversible action a qualified visitor should feel confident taking after ninety seconds of reading?",
        "When you anchor a page around one job, rhythm appears naturally. Heavy monolithic statements alternate with quiet typographic proof. Instead of repeating the same three-column rounded card grid five times down the page, each section earns its own structural layout.",
        "Typography carries the emotional weight; whitespace separates claims; and concrete pricing removes the guesswork that stalls serious buyers."
      ],
      author: "Clara Vance",
      published: true
    },
    {
      id: "post-2",
      slug: "accessible-by-default",
      title: "Accessible by default, crisp at every DPI.",
      category: "Web",
      publishedAt: "28 Oct 2026",
      readTime: "4 min read",
      featured: false,
      excerpt: "Contrast, optical font sizing, and keyboard navigation are not post-launch checklists. They are the structural baseline of serious front-end craft.",
      body: [
        "Blurry or pixelated text usually traces back to three silent mistakes: missing font smoothing, micro-labels set below 12px in non-hinted static webfonts, and lingering CSS transforms left active after a scroll animation finishes.",
        "Self-hosting variable fonts with optical sizing axes ensures that a 160px Fraunces display headline and a 13px caption each draw with calibrated stroke contrast.",
        "Combine that with 4.5:1 minimum WCAG AA ratios and true keyboard focus management, and accessibility stops feeling like a constraint\u2014it becomes why the interface feels solid."
      ],
      author: "Marcus Sterling",
      published: true
    },
    {
      id: "post-3",
      slug: "notes-on-a-quieter-dark-mode",
      title: "Notes on a quieter dark mode.",
      category: "Design",
      publishedAt: "02 Oct 2026",
      readTime: "5 min read",
      featured: false,
      excerpt: "Pure #000000 creates harsh halation for bright typography. Comfortable dark themes live in warm charcoal and calibrated ink.",
      body: [
        "Inverting a warm paper layout into #000000 black destroys hierarchy and fatigues the eye within minutes. Instead, we step our dark surfaces into deep graphite (#121317) and lifted slate (#1a1c22).",
        "We also compensate text weight slightly upward in dark mode (+20 weight units in variable Manrope) so light ink against dark stone retains the exact perceived authority of dark ink on archival paper."
      ],
      author: "Clara Vance",
      published: true
    },
    {
      id: "post-4",
      slug: "the-brief-is-the-product",
      title: "The brief is half the finished product.",
      category: "Strategy",
      publishedAt: "14 Sep 2026",
      readTime: "5 min read",
      featured: false,
      excerpt: "Why two days spent sharpening constraints saves six weeks of visual revisions.",
      body: [
        "Before opening a design canvas or writing a single token, we align on audience, scope boundaries, and what we are explicitly choosing not to build.",
        "Clarity upfront makes creative execution fast, decisive, and remarkably calm."
      ],
      author: "Hannah Sato",
      published: true
    }
  ],
  faqs: [
    {
      id: "faq-1",
      label: "Timeline",
      question: "How long does a typical studio project take?",
      answer: "Most engagements run 4\u20138 weeks from signed brief to launch. We publish milestone dates in writing before kickoff so neither side guesses.",
      order: 1
    },
    {
      id: "faq-2",
      label: "Investment",
      question: "What does a website or brand system cost?",
      answer: 'Identity systems start at $4,500, bespoke editorial websites start at $6,000, and combined Studio launches are fixed at $12,000. We never hide behind vague "contact us" pricing.',
      order: 2
    },
    {
      id: "faq-3",
      label: "Fit",
      question: "Do you work with early-stage teams and small businesses?",
      answer: "Yes\u2014roughly half our clients are seed-to-Series-B teams and independent practices. If your budget is below $4,500, we will say so honestly and refer you to a trusted solo specialist.",
      order: 3
    },
    {
      id: "faq-4",
      label: "Control",
      question: "Can our team edit pages and publish articles without engineers?",
      answer: "Yes. ATELIER v5 ships with the Studio Desk visual block builder, content manager, and version snapshots so your team can update copy, swap photography, and reorder sections safely.",
      order: 4
    },
    {
      id: "faq-5",
      label: "Existing Brand",
      question: "What if we already have an identity and only need the web platform?",
      answer: "We audit your existing typography, colour tokens, and photography first. If the foundation is strong, we extend it cleanly into web tokens rather than forcing an unnecessary rebrand.",
      order: 5
    }
  ],
  testimonials: [
    {
      id: "tst-1",
      quoteLines: ["They shipped in six weeks", "and our enquiries"],
      highlightWord: "doubled.",
      author: "Maya Chen",
      company: "Northstar Studio (Sample)",
      role: "Managing Director",
      isSamplePlaceholder: true
    },
    {
      id: "tst-2",
      quoteLines: ["Rare to find a senior team", "this calm and this"],
      highlightWord: "decisive.",
      author: "Oliver Grant",
      company: "Fieldwork Co. (Sample)",
      role: "VP Product",
      isSamplePlaceholder: true
    },
    {
      id: "tst-3",
      quoteLines: ["The new platform finally", "explains what we"],
      highlightWord: "build.",
      author: "Priya Nair",
      company: "Common Ground (Sample)",
      role: "Editorial Lead",
      isSamplePlaceholder: true
    }
  ],
  clients: [
    { id: "cl-1", name: "Northstar", sector: "Architecture & Wayfinding", year: "2026", isSamplePlaceholder: true },
    { id: "cl-2", name: "Fieldwork", sector: "Construction Software", year: "2026", isSamplePlaceholder: true },
    { id: "cl-3", name: "Common Ground", sector: "Urban Research", year: "2025", isSamplePlaceholder: true },
    { id: "cl-4", name: "Lumen", sector: "Lighting Systems", year: "2025", isSamplePlaceholder: true },
    { id: "cl-5", name: "Studio Form", sector: "Industrial Design", year: "2025", isSamplePlaceholder: true },
    { id: "cl-6", name: "Atlas Co.", sector: "Logistics Telemetry", year: "2024", isSamplePlaceholder: true },
    { id: "cl-7", name: "Halcyon", sector: "Climate Analytics", year: "2024", isSamplePlaceholder: true },
    { id: "cl-8", name: "Tidewater", sector: "Marine Engineering", year: "2024", isSamplePlaceholder: true }
  ],
  team: [
    {
      id: "tm-1",
      name: "Clara Vance",
      role: "Principal & Art Direction",
      permissionRole: "Principal",
      bio: "Twelve years leading brand architecture and editorial web direction in London and Zurich.",
      email: "clara@northfield.studio",
      initials: "CV",
      accentHue: "#1f3fd6",
      active: true
    },
    {
      id: "tm-2",
      name: "Marcus Sterling",
      role: "Design Systems & Front-End",
      permissionRole: "Developer",
      bio: "Specialises in variable typography, WCAG accessibility, and design-token engineering.",
      email: "marcus@northfield.studio",
      initials: "MS",
      accentHue: "#c93b1a",
      active: true
    },
    {
      id: "tm-3",
      name: "Hannah Sato",
      role: "Product & Content Strategy",
      permissionRole: "Design Lead",
      bio: "Turns technical product complexity into clear editorial positioning and usable workflows.",
      email: "hannah@northfield.studio",
      initials: "HS",
      accentHue: "#2c5e3b",
      active: true
    }
  ],
  media: [
    {
      id: "med-1",
      title: "Northfield Studio Interior",
      url: "/src/assets/images/hero_studio_atelier_1796461039515.jpg",
      alt: "Architectural design studio interior with travertine table and cobalt ceramic vessel",
      dimensions: "1408 \xD7 768",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    },
    {
      id: "med-2",
      title: "Northstar Identity Monoliths",
      url: "/src/assets/images/work_northstar_identity_1796461040504.jpg",
      alt: "Cobalt blue and cream architectural wayfinding monoliths and stationery for Northstar",
      dimensions: "1408 \xD7 768",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    },
    {
      id: "med-3",
      title: "Fieldwork Platform Display",
      url: "/src/assets/images/work_fieldwork_platform_1796461041535.jpg",
      alt: "Matte anodized desktop display on travertine plinth showing geometric grid layout",
      dimensions: "1280 \xD7 960",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    },
    {
      id: "med-4",
      title: "Common Ground Monograph",
      url: "/src/assets/images/work_commonground_editorial_1796461041785.jpg",
      alt: "Open architectural monograph book with vermilion spine on dark graphite stone",
      dimensions: "1280 \xD7 960",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    },
    {
      id: "med-5",
      title: "Lumen Calibration Console",
      url: "/src/assets/images/work_lumen_interface_1796461041928.jpg",
      alt: "Matte black calibration console beside illuminated architectural glass grid",
      dimensions: "1280 \xD7 960",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    },
    {
      id: "med-6",
      title: "Journal Specimen Desk",
      url: "/src/assets/images/journal_editorial_feature_1796461042055.jpg",
      alt: "Brass divider, typography specimen sheets, and linen-bound studio notebook on oak desk",
      dimensions: "1280 \xD7 960",
      license: "Generated Studio Asset (Local)",
      category: "Photography",
      uploadedAt: "2026-12-01"
    }
  ],
  leads: [
    {
      id: "ld-1",
      name: "Elena Rostova",
      company: "Vektor Robotics (Sample)",
      email: "elena@vektor-sample.io",
      domain: "vektor-robotics.io",
      topic: "Studio ($12,000)",
      budget: "$12,000 \u2013 $18,000",
      message: "We are launching our Series A industrial inspection platform in Q1 and need a cohesive brand system plus flagship site.",
      status: "Qualified",
      notes: "Discovery call scheduled for Tuesday 14:00 GMT.",
      createdAt: "2026-12-03T11:20:00Z"
    },
    {
      id: "ld-2",
      name: "Julian Mercer",
      company: "Kestrel Architecture (Sample)",
      email: "j.mercer@kestrel-sample.co.uk",
      domain: "kestrelarch.co.uk",
      topic: "Website design",
      budget: "$6,000 \u2013 $10,000",
      message: "Looking to replace our slow WordPress portfolio with a crisp editorial archive our partners can update easily.",
      status: "Proposal Sent",
      notes: "Sent 6-week fixed-scope proposal.",
      createdAt: "2026-12-01T16:45:00Z"
    },
    {
      id: "ld-3",
      name: "Nadia Lindqvist",
      company: "Nordic BioGrid (Sample)",
      email: "nadia@biogrid-sample.se",
      domain: "nordicbiogrid.se",
      topic: "Product design",
      budget: "$8,000+",
      message: "Need senior product design help overhauling our energy grid telemetry console in dark mode.",
      status: "New",
      notes: "",
      createdAt: "2026-12-04T08:10:00Z"
    },
    {
      id: "ld-4",
      name: "David Thorne",
      company: "Alder Publishing (Sample)",
      email: "david@alder-sample.org",
      domain: "alderpress.org",
      topic: "Brand identity",
      budget: "$4,500",
      message: "Independent architectural imprint seeking monogram, spine templates, and micro-site.",
      status: "Won",
      notes: "Deposit cleared. Kickoff Monday.",
      createdAt: "2026-11-24T13:00:00Z"
    }
  ],
  activity: [
    {
      id: "act-1",
      action: "Lead received",
      detail: "Nadia Lindqvist (nordicbiogrid.se) submitted Product design enquiry",
      actor: "Public Contact Form",
      timestamp: "2026-12-04T08:10:00Z"
    },
    {
      id: "act-2",
      action: "Page published",
      detail: "Updated Home \u2014 Studio Showcase block order and pricing spotlight",
      actor: "Clara Vance",
      timestamp: "2026-12-04T10:30:00Z"
    },
    {
      id: "act-3",
      action: "Proposal sent",
      detail: "Sent 6-week editorial archive scope to Kestrel Architecture",
      actor: "Hannah Sato",
      timestamp: "2026-12-01T17:00:00Z"
    }
  ],
  notifications: [
    {
      id: "notif-1",
      title: "New enquiry: nordicbiogrid.se",
      detail: "Nadia Lindqvist requested a Product design engagement.",
      timestamp: "2026-12-04T08:10:00Z",
      read: false
    },
    {
      id: "notif-2",
      title: "Alt-text check passed (6/6)",
      detail: "All generated photography assets include descriptive WCAG alt text.",
      timestamp: "2026-12-03T15:00:00Z",
      read: false
    }
  ],
  analytics: {
    routeHits: {
      "/": 142,
      "/portfolio": 58,
      "/services": 47,
      "/about": 31,
      "/journal": 29,
      "/contact": 22
    },
    dailyStats: [
      { date: "Day 1", views: 34, events: 9, inquiries: 1 },
      { date: "Day 2", views: 48, events: 14, inquiries: 2 },
      { date: "Day 3", views: 41, events: 11, inquiries: 1 },
      { date: "Day 4", views: 63, events: 18, inquiries: 2 },
      { date: "Day 5", views: 59, events: 17, inquiries: 1 },
      { date: "Day 6", views: 44, events: 12, inquiries: 0 },
      { date: "Today", views: 40, events: 15, inquiries: 1 }
    ],
    events: [
      {
        id: "ev-seed-1",
        type: "lead",
        path: "/contact",
        label: "Brief logged: nordicbiogrid.se",
        timestamp: "2026-12-04T08:10:00Z"
      }
    ]
  },
  brand: {
    studioName: "Northfield",
    location: "London E2",
    email: "hello@northfield.studio",
    greetingName: "Studio Partner",
    tagline: "Reusable Website & Brand Studio Kit",
    announcementText: "Booking Q1 2027 \xB7 2 studio slots remaining"
  },
  theme: {
    mode: "light",
    preset: "atelier-indigo",
    fontMode: "grotesk",
    radius: "architectural"
  },
  seo: {
    siteTitle: "ATELIER v5 \u2014 Northfield Studio | Identity, Web & Product Design",
    metaDescription: "Independent design studio for brand identity, editorial web, and digital product design. Small senior team. Booking Q1 2027.",
    ogTitle: "Northfield Studio \u2014 Identity, web and product design",
    ogDescription: "Independent studio. Small senior team. Zero templates. Booking Q1 2027.",
    canonicalDomain: "https://northfield.studio",
    robotsRule: "index, follow"
  },
  flags: {
    customCursor: true,
    chatbotDemo: true,
    newsletterPoster: true,
    keyboardShortcuts: true,
    maintenanceBanner: false,
    aiTools: true
  },
  newsletterSubscribers: ["archive@northfield.studio"],
  auth: {
    currentUser: null,
    registeredUsers: [
      {
        id: "usr-demo",
        name: "Clara Vance",
        email: "clara@northfield.studio",
        role: "Principal Partner",
        createdAt: "2026-01-15T09:00:00Z"
      }
    ]
  }
};

// src/data/storage.ts
import JSZip from "jszip";
var STORAGE_KEY = "atelier.v7.studio.db";
function mergeWithSeed(parsed) {
  const base = structuredClone(SEED_DATABASE);
  if (!parsed) return base;
  return {
    ...base,
    ...parsed,
    brand: { ...base.brand, ...parsed.brand ?? {} },
    theme: { ...base.theme, ...parsed.theme ?? {} },
    seo: { ...base.seo, ...parsed.seo ?? {} },
    flags: { ...base.flags, ...parsed.flags ?? {} },
    heroMetrics: {
      ...base.heroMetrics,
      ...parsed.heroMetrics ?? {},
      allocationItems: parsed.heroMetrics?.allocationItems?.length ? parsed.heroMetrics.allocationItems : base.heroMetrics.allocationItems
    },
    pricingTiers: parsed.pricingTiers?.length ? parsed.pricingTiers : base.pricingTiers,
    estimatorAddons: parsed.estimatorAddons?.length ? parsed.estimatorAddons : base.estimatorAddons,
    analytics: {
      routeHits: parsed.analytics?.routeHits ?? base.analytics.routeHits,
      dailyStats: parsed.analytics?.dailyStats?.length ? parsed.analytics.dailyStats : base.analytics.dailyStats,
      events: parsed.analytics?.events ?? base.analytics.events
    },
    auth: {
      currentUser: null,
      registeredUsers: parsed.auth?.registeredUsers ?? base.auth?.registeredUsers ?? []
    }
  };
}
function createCleanClientDatabase(current) {
  const brandName = current.brand?.studioName?.trim() || "Studio Name";
  const brandEmail = current.brand?.email?.trim() || "hello@yourstudio.com";
  const brandLocation = current.brand?.location?.trim() || "Your City";
  const base = structuredClone(SEED_DATABASE);
  return {
    ...base,
    brand: {
      studioName: brandName,
      location: brandLocation,
      email: brandEmail,
      greetingName: current.brand?.greetingName || "Studio Owner",
      tagline: "Clear brand systems and bespoke digital products.",
      announcementText: `Now booking new client projects \xB7 ${brandEmail}`
    },
    theme: structuredClone(current.theme),
    flags: structuredClone(current.flags),
    seo: {
      siteTitle: `${brandName} \u2014 Design & Digital Studio`,
      metaDescription: `${brandName} crafts distinct visual identities, websites, and digital products.`,
      ogTitle: `${brandName} \u2014 Design & Digital Studio`,
      ogDescription: `${brandName} crafts distinct visual identities, websites, and digital products.`,
      canonicalDomain: current.seo?.canonicalDomain || "https://yourstudio.com",
      robotsRule: "index, follow"
    },
    clients: [
      { id: "cl-new-1", name: "Client Partner 01", sector: "Technology", year: "2026", isSamplePlaceholder: true },
      { id: "cl-new-2", name: "Client Partner 02", sector: "Architecture", year: "2026", isSamplePlaceholder: true },
      { id: "cl-new-3", name: "Client Partner 03", sector: "Commerce", year: "2025", isSamplePlaceholder: true },
      { id: "cl-new-4", name: "Client Partner 04", sector: "Editorial", year: "2025", isSamplePlaceholder: true }
    ],
    caseStudies: base.caseStudies.slice(0, 2).map((cs, idx) => ({
      ...cs,
      id: `cs-starter-${idx + 1}`,
      slug: `project-${idx + 1}`,
      client: `Client ${idx + 1}`,
      title: `Featured Project 0${idx + 1} \u2014 Ready for case study copy.`,
      summary: "Replace this starter summary inside Content Manager or Visual Builder with real project outcomes.",
      isSamplePlaceholder: true
    })),
    testimonials: [
      {
        id: "tst-clean-1",
        quoteLines: ["Clear thinking from day one", "and an effortless launch"],
        highlightWord: "throughout.",
        author: "Client Partner",
        company: `${brandName} Client`,
        role: "Founder",
        isSamplePlaceholder: true
      }
    ],
    leads: [],
    newsletterSubscribers: [],
    notifications: [
      {
        id: `notif-clean-${Date.now()}`,
        title: "Clean client workspace initialized",
        detail: `Sample commissions cleared for ${brandName}. Ready for your custom copy and photography.`,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        read: false
      }
    ],
    activity: [
      {
        id: `act-clean-${Date.now()}`,
        action: "Clean starter applied",
        detail: `Initialized clean white-label starter for ${brandName}`,
        actor: current.auth?.currentUser?.name || "Studio Owner",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    ],
    analytics: {
      routeHits: { "/": 1 },
      dailyStats: [
        { date: "Day 1", views: 0, events: 0, inquiries: 0 },
        { date: "Day 2", views: 0, events: 0, inquiries: 0 },
        { date: "Day 3", views: 0, events: 0, inquiries: 0 },
        { date: "Day 4", views: 0, events: 0, inquiries: 0 },
        { date: "Day 5", views: 0, events: 0, inquiries: 0 },
        { date: "Day 6", views: 0, events: 0, inquiries: 0 },
        { date: "Today", views: 1, events: 0, inquiries: 0 }
      ],
      events: []
    }
  };
}
var LocalStorageAdapter = class {
  constructor() {
    this.driverName = "localStorage";
  }
  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const cloned = structuredClone(SEED_DATABASE);
        this.save(cloned);
        return cloned;
      }
      const parsed = JSON.parse(raw);
      return mergeWithSeed(parsed);
    } catch {
      return structuredClone(SEED_DATABASE);
    }
  }
  save(db) {
    try {
      const sanitized = {
        ...db,
        auth: {
          currentUser: null,
          registeredUsers: db.auth?.registeredUsers ?? []
        }
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
    }
  }
  reset() {
    const fresh = structuredClone(SEED_DATABASE);
    this.save(fresh);
    return fresh;
  }
};
var dataAdapter = new LocalStorageAdapter();

// server.ts
var AiConfigError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "AiConfigError";
  }
};
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiConfigError(
      "AI features require a GEMINI_API_KEY configured in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function handleAiError(res, err) {
  if (err instanceof AiConfigError) {
    res.status(503).json({ error: err.message, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const message = err instanceof Error ? err.message : "AI request failed.";
  const statusMatch = /\b(400|403|404|429)\b/.exec(message);
  const status = statusMatch ? Number(statusMatch[1]) : 502;
  res.status(status).json({ error: message });
}
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
var SESSION_SECRET = process.env.ATELIER_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString("hex");
var ENV_ADMIN_PASSCODE = process.env.ATELIER_ADMIN_PASSCODE?.trim() || "";
var LEAD_WEBHOOK_URL = process.env.ATELIER_LEAD_WEBHOOK_URL?.trim() || "";
var DATA_DIR = path.resolve(process.cwd(), ".atelier-data");
function resolveSafeDataPath(filename) {
  const safeBase = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeBase);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error("Invalid storage path");
  }
  return resolved;
}
var DB_FILE = resolveSafeDataPath("db.json");
var USERS_FILE = resolveSafeDataPath("users.json");
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 448 });
  }
}
function readDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = structuredClone(SEED_DATABASE);
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return mergeWithSeed(JSON.parse(raw));
  } catch {
    return structuredClone(SEED_DATABASE);
  }
}
function writeDb(db) {
  ensureDataDir();
  const sanitized = {
    ...db,
    auth: {
      currentUser: null,
      registeredUsers: []
    }
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(sanitized, null, 2), { encoding: "utf8", mode: 384 });
}
function readUsers() {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) return [];
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function writeUsers(users) {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), { encoding: "utf8", mode: 384 });
}
function toPublicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt
  };
}
function hashPassword(password, existingSalt) {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}
function verifyPassword(password, salt, expectedHash) {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
function verifyConstantString(a, b) {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
function signSessionToken(user) {
  const payload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1e3 * 60 * 60 * 24 * 7
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifySessionToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  if (!verifyConstantString(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired session." });
    return;
  }
  req.sessionUser = payload;
  next();
}
function buildPublicShowcasePayload(db) {
  return {
    version: db.version,
    pages: db.pages,
    services: db.services,
    pricingTiers: db.pricingTiers,
    estimatorAddons: db.estimatorAddons,
    heroMetrics: db.heroMetrics,
    caseStudies: db.caseStudies,
    posts: db.posts.filter((p) => p.published),
    faqs: db.faqs,
    testimonials: db.testimonials,
    clients: db.clients,
    team: db.team.filter((t) => t.active).map((t) => ({ ...t, email: "" })),
    media: db.media,
    brand: db.brand,
    theme: db.theme,
    seo: db.seo,
    flags: db.flags
  };
}
function isSafeWebhookUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "169.254.169.254" || host.startsWith("10.") || host.startsWith("192.168.") || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "4mb" }));
  readDb();
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, mode: IS_PROD ? "production" : "development" });
  });
  app.get("/api/auth/status", (_req, res) => {
    const users = readUsers();
    res.json({
      bootstrapRequired: users.length === 0 && !ENV_ADMIN_PASSCODE,
      envPasscodeActive: Boolean(ENV_ADMIN_PASSCODE)
    });
  });
  app.post("/api/auth/bootstrap", (req, res) => {
    const users = readUsers();
    if (users.length > 0 || ENV_ADMIN_PASSCODE) {
      res.status(409).json({ error: "Workspace administrator has already been initialized." });
      return;
    }
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const workspaceName = String(req.body?.workspaceName || "").trim();
    if (name.length < 2) {
      res.status(400).json({ error: "Full name must be at least 2 characters." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid work email." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Choose an admin password of at least 6 characters." });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const adminUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: "Principal Owner",
      salt,
      passwordHash: hash,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    writeUsers([adminUser]);
    const db = readDb();
    const updatedDb = {
      ...db,
      brand: {
        ...db.brand,
        greetingName: name,
        studioName: workspaceName || db.brand.studioName
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Admin initialized",
          detail: `${name} claimed studio administrator access`,
          actor: "Workspace Setup",
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        ...db.activity
      ]
    };
    writeDb(updatedDb);
    const publicUser = toPublicUser(adminUser);
    res.status(201).json({ token: signSessionToken(publicUser), user: publicUser });
  });
  app.post("/api/auth/register", (req, res) => {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const workspaceName = String(req.body?.workspaceName || "").trim();
    if (name.length < 2) {
      res.status(400).json({ error: "Full name must be at least 2 characters." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid work email." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Choose a password of at least 6 characters." });
      return;
    }
    const users = readUsers();
    if (users.some((u) => u.email === email)) {
      res.status(409).json({ error: "An account with this email already exists. Please sign in." });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const created = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: users.length === 0 ? "Principal Owner" : "Studio Editor",
      salt,
      passwordHash: hash,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    writeUsers([...users, created]);
    const db = readDb();
    writeDb({
      ...db,
      brand: {
        ...db.brand,
        greetingName: name,
        studioName: workspaceName || db.brand.studioName
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Account registered",
          detail: `${name} created a workspace account`,
          actor: "Auth Service",
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        ...db.activity
      ]
    });
    const publicUser = toPublicUser(created);
    res.status(201).json({ token: signSessionToken(publicUser), user: publicUser });
  });
  app.post("/api/auth/login", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (!password) {
      res.status(400).json({ error: "Please enter your password." });
      return;
    }
    const users = readUsers();
    const matched = users.find((u) => u.email === email);
    let verifiedUser = null;
    if (matched && verifyPassword(password, matched.salt, matched.passwordHash)) {
      verifiedUser = toPublicUser(matched);
    } else if (ENV_ADMIN_PASSCODE && verifyConstantString(password, ENV_ADMIN_PASSCODE)) {
      verifiedUser = {
        id: "usr-env-admin",
        name: email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        role: "Workspace Administrator",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    if (!verifiedUser) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    const db = readDb();
    writeDb({
      ...db,
      brand: { ...db.brand, greetingName: verifiedUser.name },
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Workspace sign-in",
          detail: `${verifiedUser.name} signed in to Studio Desk`,
          actor: "Verified Session",
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        ...db.activity
      ]
    });
    res.json({ token: signSessionToken(verifiedUser), user: verifiedUser });
  });
  app.get("/api/auth/me", requireAuth, (req, res) => {
    const s = req.sessionUser;
    res.json({
      user: {
        id: s.userId,
        name: s.name,
        email: s.email,
        role: s.role,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  });
  app.get("/api/public", (_req, res) => {
    const db = readDb();
    res.json(buildPublicShowcasePayload(db));
  });
  app.get("/api/desk", requireAuth, (req, res) => {
    const db = readDb();
    const users = readUsers().map(toPublicUser);
    res.json({
      ...db,
      auth: {
        currentUser: {
          id: req.sessionUser.userId,
          name: req.sessionUser.name,
          email: req.sessionUser.email,
          role: req.sessionUser.role,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        registeredUsers: users
      }
    });
  });
  app.put("/api/desk/state", requireAuth, (req, res) => {
    const incoming = req.body;
    if (!incoming || !Array.isArray(incoming.pages) || !incoming.theme) {
      res.status(400).json({ error: "Invalid workspace payload." });
      return;
    }
    const nextDb = mergeWithSeed(incoming);
    writeDb(nextDb);
    res.json({ ok: true, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.post("/api/desk/reset", requireAuth, (_req, res) => {
    const fresh = structuredClone(SEED_DATABASE);
    writeDb(fresh);
    res.json(fresh);
  });
  app.post("/api/desk/clean-starter", requireAuth, (req, res) => {
    const current = readDb();
    const clean = createCleanClientDatabase({
      ...current,
      auth: {
        currentUser: {
          id: req.sessionUser.userId,
          name: req.sessionUser.name,
          email: req.sessionUser.email,
          role: req.sessionUser.role,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        registeredUsers: []
      }
    });
    writeDb(clean);
    res.json(clean);
  });
  app.post("/api/leads", async (req, res) => {
    const name = String(req.body?.name || "").trim();
    const company = String(req.body?.company || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const domain = String(req.body?.domain || "").trim().replace(/^https?:\/\//i, "").split("/")[0];
    const topic = String(req.body?.topic || "General Enquiry").trim();
    const budget = String(req.body?.budget || "Custom").trim();
    const message = String(req.body?.message || "").trim();
    if (name.length < 2) {
      res.status(400).json({ error: "Name is required (2+ characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Valid email is required." });
      return;
    }
    if (domain && !/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(domain)) {
      res.status(400).json({ error: "Invalid domain format." });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: "Please include at least 10 characters in your message." });
      return;
    }
    const created = {
      id: `ld-${Date.now()}`,
      name,
      company,
      email,
      domain,
      topic,
      budget,
      message,
      status: "New",
      notes: "",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const db = readDb();
    const dailyStats = [...db.analytics.dailyStats];
    if (dailyStats.length > 0) {
      const last = dailyStats[dailyStats.length - 1];
      dailyStats[dailyStats.length - 1] = {
        ...last,
        inquiries: last.inquiries + 1,
        events: last.events + 1
      };
    }
    writeDb({
      ...db,
      leads: [created, ...db.leads],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `New enquiry: ${created.domain || created.name}`,
          detail: `${created.name} submitted a ${created.topic} inquiry.`,
          timestamp: created.createdAt,
          read: false
        },
        ...db.notifications
      ],
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Lead submitted",
          detail: `${created.name} (${created.domain || "no domain"}) \u2014 ${created.topic}`,
          actor: "Live Site Form",
          timestamp: created.createdAt
        },
        ...db.activity
      ],
      analytics: {
        ...db.analytics,
        dailyStats,
        events: [
          {
            id: `ev-${Date.now()}`,
            type: "lead",
            path: "/contact",
            label: `${created.name} (${created.topic})`,
            timestamp: created.createdAt
          },
          ...db.analytics.events.slice(0, 49)
        ]
      }
    });
    if (LEAD_WEBHOOK_URL && isSafeWebhookUrl(LEAD_WEBHOOK_URL)) {
      fetch(LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(created)
      }).catch(() => {
      });
    }
    res.status(201).json({ ok: true, id: created.id });
  });
  app.post("/api/newsletter", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Valid email is required." });
      return;
    }
    const db = readDb();
    if (!db.newsletterSubscribers.includes(email)) {
      writeDb({
        ...db,
        newsletterSubscribers: [email, ...db.newsletterSubscribers],
        activity: [
          {
            id: `act-${Date.now()}`,
            action: "Newsletter signup",
            detail: `${email} subscribed to The Studio Note`,
            actor: "Live Site Poster",
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          },
          ...db.activity
        ]
      });
    }
    res.status(201).json({ ok: true });
  });
  app.post("/api/events", (req, res) => {
    const type = String(req.body?.type || "pageview");
    const routePath = String(req.body?.path || "/").slice(0, 120);
    const label = String(req.body?.label || routePath).slice(0, 120);
    const allowed = /* @__PURE__ */ new Set(["pageview", "cta", "estimator", "case-study", "lead"]);
    if (!allowed.has(type)) {
      res.status(400).json({ error: "Unsupported event type." });
      return;
    }
    const db = readDb();
    const routeHits = { ...db.analytics.routeHits };
    if (type === "pageview") {
      routeHits[routePath] = (routeHits[routePath] || 0) + 1;
    }
    const dailyStats = [...db.analytics.dailyStats];
    if (dailyStats.length > 0) {
      const last = dailyStats[dailyStats.length - 1];
      dailyStats[dailyStats.length - 1] = {
        ...last,
        views: type === "pageview" ? last.views + 1 : last.views,
        events: type !== "pageview" ? last.events + 1 : last.events
      };
    }
    writeDb({
      ...db,
      analytics: {
        routeHits,
        dailyStats,
        events: [
          {
            id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            type,
            path: routePath,
            label,
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          },
          ...db.analytics.events.slice(0, 49)
        ]
      }
    });
    res.status(201).json({ ok: true });
  });
  app.get("/api/ai/status", (_req, res) => {
    res.json({ available: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });
  app.post("/api/ai/client-kit", requireAuth, async (req, res) => {
    const businessName = String(req.body?.businessName || "").trim().slice(0, 80);
    const industry = String(req.body?.industry || "").trim().slice(0, 120);
    const audience = String(req.body?.audience || "").trim().slice(0, 160);
    const location = String(req.body?.location || "").trim().slice(0, 80);
    const tone = String(req.body?.tone || "Editorial & assured").trim().slice(0, 80);
    if (businessName.length < 2 || industry.length < 2) {
      res.status(400).json({ error: "Please enter a business name and industry." });
      return;
    }
    try {
      const ai = getGeminiClient();
      const prompt = [
        `Create a cohesive, modern white-label website & agency starter kit for a new client project.`,
        `Business Name: ${businessName}`,
        `Industry / Niche: ${industry}`,
        `Target Audience: ${audience || "Modern B2B and ambitious consumer buyers"}`,
        `Location: ${location || "Remote / Global"}`,
        `Brand Voice: ${tone}`,
        `Keep copy concise, high-craft, specific to the industry, and avoid clich\xE9 buzzwords.`
      ].join("\n");
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: "You are a senior brand strategist and conversion copywriter creating clean, production-ready website copy for a modular agency & studio template. Return strict JSON matching the schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              studioName: { type: Type.STRING },
              tagline: { type: Type.STRING },
              announcementText: { type: Type.STRING },
              heroEyebrow: { type: Type.STRING },
              heroHeading: { type: Type.STRING },
              heroSubheading: { type: Type.STRING },
              heroCtaLabel: { type: Type.STRING },
              siteTitle: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              services: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    startingPrice: { type: Type.STRING },
                    timeline: { type: Type.STRING },
                    deliverables: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                }
              },
              pricingTiers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    badge: { type: Type.STRING },
                    priceAmount: { type: Type.INTEGER },
                    priceSuffix: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    features: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                }
              },
              faqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });
  app.post("/api/ai/copy", requireAuth, async (req, res) => {
    const mode = String(req.body?.mode || "seo");
    const topic = String(req.body?.topic || "").trim().slice(0, 300);
    const brandName = String(req.body?.brandName || "Studio").trim().slice(0, 80);
    const currentTagline = String(req.body?.tagline || "").trim().slice(0, 160);
    if (topic.length < 3) {
      res.status(400).json({ error: "Please provide a brief topic or focus prompt." });
      return;
    }
    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Mode: ${mode}
Brand: ${brandName}
Tagline: ${currentTagline}
Prompt: ${topic}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: mode === "blog" ? "Write a sharp, authoritative 3-paragraph journal essay (with title, excerpt, category Design|Web|Strategy, readTime, and 3 concise paragraphs) for a modern studio template." : "Generate crisp SEO metadata (siteTitle under 60 chars, metaDescription 135-155 chars, ogTitle, ogDescription) and a headline/subheading pair tailored to the prompt.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              category: { type: Type.STRING },
              readTime: { type: Type.STRING },
              siteTitle: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              ogTitle: { type: Type.STRING },
              ogDescription: { type: Type.STRING },
              paragraphs: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });
  app.post("/api/ai/lead-reply", requireAuth, async (req, res) => {
    const leadName = String(req.body?.name || "").trim().slice(0, 80);
    const company = String(req.body?.company || "").trim().slice(0, 80);
    const topic = String(req.body?.topic || "").trim().slice(0, 80);
    const budget = String(req.body?.budget || "").trim().slice(0, 60);
    const message = String(req.body?.message || "").trim().slice(0, 1200);
    const brandName = String(req.body?.brandName || "Northfield").trim().slice(0, 80);
    if (!leadName || !message) {
      res.status(400).json({ error: "Lead name and brief are required." });
      return;
    }
    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [
          `Sender studio: ${brandName}`,
          `Lead Name: ${leadName} (${company || "Independent"})`,
          `Requested Scope: ${topic} | Stated Budget: ${budget}`,
          `Client Message: ${message}`
        ].join("\n"),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: "You are a senior agency partner reviewing an inbound project inquiry. Summarize scope risk/complexity, suggest the best engagement tier and timeline, and write a warm, concise, plain-spoken discovery call reply email (no hype).",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              qualificationSummary: { type: Type.STRING },
              suggestedTier: { type: Type.STRING },
              estimatedTimeline: { type: Type.STRING },
              emailSubject: { type: Type.STRING },
              emailDraft: { type: Type.STRING }
            }
          }
        }
      });
      res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });
  app.post("/api/ai/polish-brief", async (req, res) => {
    const notes = String(req.body?.notes || "").trim().slice(0, 1e3);
    const brandName = String(req.body?.brandName || "Studio").trim().slice(0, 80);
    const db = readDb();
    if (!db.flags.aiTools) {
      res.status(403).json({ error: "AI tools are disabled in workspace settings." });
      return;
    }
    if (notes.length < 8) {
      res.status(400).json({ error: "Enter at least 8 characters of rough notes to refine." });
      return;
    }
    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Target Agency: ${brandName}
Client's rough notes: ${notes}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Rewrite the client's rough notes into a clear, first-person 3-sentence project brief ("We are...", "We need...") addressed to the agency covering objective, deliverables, and timeline. Do not claim the agency itself is launching the project. Also pick the closest suggestedTopic from ["Brand identity", "Website design", "Product design", "Content strategy", "Studio ($12,000)"] and suggestedBudget from ["$4,500 (Starter)", "$6,000 \u2013 $10,000", "$12,000 (Studio)", "$15,000+", "$3,200 (Partner)"].`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              refinedBrief: { type: Type.STRING },
              suggestedTopic: { type: Type.STRING },
              suggestedBudget: { type: Type.STRING }
            }
          }
        }
      });
      res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });
  app.post("/api/ai/concierge", async (req, res) => {
    const message = String(req.body?.message || "").trim().slice(0, 500);
    const db = readDb();
    if (!db.flags.aiTools) {
      res.status(403).json({ error: "AI concierge is disabled in workspace settings." });
      return;
    }
    if (!message) {
      res.status(400).json({ error: "Please enter a question." });
      return;
    }
    try {
      const ai = getGeminiClient();
      const contextSnapshot = {
        studioName: db.brand.studioName,
        location: db.brand.location,
        email: db.brand.email,
        tagline: db.brand.tagline,
        announcement: db.brand.announcementText,
        services: db.services.map((s) => ({
          title: s.title,
          price: s.startingPrice,
          timeline: s.timeline,
          summary: s.summary
        })),
        pricingTiers: db.pricingTiers.map((t) => ({
          name: t.name,
          price: `$${t.priceAmount} ${t.priceSuffix}`,
          summary: t.summary,
          features: t.features
        })),
        faqs: db.faqs.map((f) => ({ q: f.question, a: f.answer }))
      };
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Workspace Knowledge:
${JSON.stringify(contextSnapshot)}

Visitor question: ${message}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: "You are the concise Studio Partner Guide. Answer strictly using the provided Workspace Knowledge JSON in 2-4 crisp sentences. Never invent unavailable services or prices; invite the visitor to use the Contact page or Scope Estimator if custom."
        }
      });
      res.json({ reply: (response.text ?? "").trim() });
    } catch (err) {
      handleAiError(res, err);
    }
  });
  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ATELIER v5 server running at http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
