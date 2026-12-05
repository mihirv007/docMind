---
name: Warm Editorial Intelligence
colors:
  surface: '#fdf9f0'
  surface-dim: '#dddad1'
  surface-bright: '#fdf9f0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3ea'
  surface-container: '#f1eee5'
  surface-container-high: '#ece8df'
  surface-container-highest: '#e6e2d9'
  on-surface: '#1c1c17'
  on-surface-variant: '#5a413d'
  inverse-surface: '#31312b'
  inverse-on-surface: '#f4f0e7'
  outline: '#8d706c'
  outline-variant: '#e2bfb9'
  surface-tint: '#b12c1e'
  primary: '#ae291c'
  on-primary: '#ffffff'
  primary-container: '#d04232'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4a8'
  secondary: '#685b60'
  on-secondary: '#ffffff'
  secondary-container: '#eddbe0'
  on-secondary-container: '#6c5f64'
  tertiary: '#326648'
  on-tertiary: '#ffffff'
  tertiary-container: '#4b7f60'
  on-tertiary-container: '#f6fff5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a8'
  on-primary-fixed: '#410000'
  on-primary-fixed-variant: '#8f1009'
  secondary-fixed: '#f0dee3'
  secondary-fixed-dim: '#d3c2c7'
  on-secondary-fixed: '#22191d'
  on-secondary-fixed-variant: '#504448'
  tertiary-fixed: '#b7f0c9'
  tertiary-fixed-dim: '#9bd3ae'
  on-tertiary-fixed: '#002110'
  on-tertiary-fixed-variant: '#1b5034'
  background: '#fdf9f0'
  on-background: '#1c1c17'
  surface-variant: '#e6e2d9'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 56px
    fontWeight: '600'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 38px
    fontWeight: '600'
    lineHeight: 46px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 30px
    letterSpacing: 0em
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 26px
    letterSpacing: -0.01em
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0.005em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system synthesizes the warmth of literary publishing and mid-century editorial illustration with high-precision AI document retrieval (RAG). It rejects the sterile, cold blues, monolithic dark modes, and hyper-synthetic glowing gradients common in enterprise artificial intelligence. Instead, it frames knowledge synthesis as an intimate, scholarly studio experience: thoughtful, tactile, deeply human, and intellectually serene.

The audience consists of researchers, creative directors, legal strategists, and knowledge workers who spend hours synthesizing complex corpora. The visual language balances warmth with absolute rigor:
- **Literary Sophistication:** High-contrast editorial typography conveys curation, authority, and editorial care.
- **Organic Warmth:** Paper-like canvas tones, clay accents, and botanical secondary indicators evoke physical print, ink, and crafted notebooks.
- **Clarity over Flash:** AI generation and retrieval states avoid neon particle effects in favor of quiet highlighter washes, delicate hairline brackets, and calm typographic transitions.

## Colors

The palette draws inspiration from risograph prints, heavy archival paper stocks, and muted botanical dyes. It operates primarily in a natural light mode where high contrast is preserved through deep plum-charcoal inks rather than harsh pure blacks.

### Roles and Balance

- **Canvas & Paper (`#FBF7EE`):** The primary backdrop. A tactile, calming foundation reminiscent of unbleached archival paper. Sub-surfaces, side panels, and stacked card containers step downward to `#F4EFE6` and soft blush `#FDECE8` to build visual hierarchy without cold grays.
- **Ink & Typography (`#2A2024` / `#1E161A`):** Deep plum-charcoal acts as the text and structural anchor. It provides high legibility (AAA contrast against the cream base) while softening the eye strain caused by `#000000`.
- **Terracotta & Coral Accent (`#F25A47` / `#FF6B5B`):** The catalytic focal point. Reserved for high-value user triggers, active AI generation cursors, primary interactive buttons, and critical highlighted citations.
- **Sage Garden (`#5E9372` / `#7AA88B`):** Serves retrieval status indicators, source verification ticks, vector relevance scores, and positive document indexing confirmations.
- **Studio Mustard (`#E8B84B` / `#F4C752`):** Used for synthetic insights, annotation pins, conversational callouts, and multi-document synthesis alerts.

### Interaction States

- **Hover on Primary:** `#E04936` (deepened terracotta).
- **Muted Borders:** `#E8DEC8` at full opacity or `#2A2024` at `10%` alpha.
- **Citation Highlight Overlay:** `#FDECE8` with a 2px left border in `#F25A47`.

## Typography

The typographic hierarchy pairs the literary grace of **Playfair Display** with the clear geometric utility of **Plus Jakarta Sans**. 

- **Playfair Display:** Applied exclusively to page headlines, AI response synthesis summaries, document titles, and narrative query entry points. It invokes the voice of an astute editor. Keep tracking slightly snug (`-0.02em` to `-0.01em`) on large sizes to preserve editorial density.
- **Plus Jakarta Sans:** Governs all interactive UI controls, extracted RAG passage excerpts, metadata, search prompts, and table records. Its open apertures and friendly geometric curves complement the warmth of the palette while ensuring high legibility at 12–14px.
- **Code & Raw Chunk Tokens:** When rendering extracted code or raw chunk embeddings, fallback to a clean system monospace set at 85% relative font size with regular weight.

## Layout & Spacing

The layout model is anchored in a 12-column adaptive fluid grid engineered for multi-pane split workflows: Corpus Navigation, Document Viewport, and Conversational Synthesis Workspace.

- **Desktop (1280px+):** Tri-pane layout utilizing `gutter` (1.5rem) and generous canvas margins (`margin`: 2.5rem). The central document and reasoning sidecar can be resized along defined grid ratios (4:8, 5:7, or 6:6).
- **Tablet (768px - 1279px):** Switches to an 8-column system with a slide-over drawer for source citations and document inspection. Gutters tighten to 1rem.
- **Mobile (< 768px):** Collapses into a single 4-column flow with persistent bottom-sheet query interactions. Margins drop to 1rem (`margin-mobile`), ensuring maximal reading width for dense document prose.

Spacing rhythm relies on multiples of `0.25rem` (4px baseline). Internal card and chat bubble padding favor generous negative space (`space-lg` to `space-xl`) to counteract cognitive fatigue when reading dense information.

## Elevation & Depth

Depth is established primarily through **tonal layering** and **delicate ambient warmth**, avoiding harsh dropped shadows or synthetic neon luminescence.

- **Tonal Stepping:** Surfaces elevate by layering warm paper tones. The background starts at Canvas Cream (`#FBF7EE`), rises to Panel Card (`#FFFFFF` or `#FCFAF6`), and nests into Active Item wells (`#F4EFE6` or `#FDECE8`).
- **Ambient Paper Shadows:** When floating elements require physical lift (e.g., popover citation cards, dropdown menus, context inspectors), use ultra-soft, warm-tinted shadows:
  - *Resting Card:* `0 2px 8px -2px rgba(42, 32, 36, 0.04), 0 1px 2px rgba(42, 32, 36, 0.02)`
  - *Floating Inspector / Modal:* `0 16px 36px -6px rgba(42, 32, 36, 0.08), 0 4px 12px -2px rgba(42, 32, 36, 0.03)`
- **Hairline Framing:** All elevated panels, tooltips, and floating sheets carry a crisp `1px` border tinted in deep plum at `8%` to `12%` opacity (`rgba(42, 32, 36, 0.08)`). This preserves the look of pressed paper edges.

## Shapes

The shape system employs roundedness level **2**, striking a balance between modern product architecture and friendly studio objects.

- **Base Radius (0.5rem / 8px):** Form fields, citation popovers, code containers, and dropdown items.
- **Intermediate Radius (1rem / 16px):** Document cards, synthesized answer panels, side drawers, and modal sheets.
- **Fully Rounded (Pill / 9999px):** Status chips, source index badges, floating query input bars, and call-to-action buttons. Pill containers soften the technical nature of RAG indexing and invite exploration.

## Components

### Buttons
- **Primary:** Filled terracotta (`#F25A47`) with white text (`#FFFFFF`) and pill geometry (`rounded-full`). Padding: `0.75rem 1.5rem`. Smooth hover transition to `#E04936`.
- **Secondary / Studio:** Soft cream base (`#F4EFE6`) with dark plum text (`#2A2024`) and a `1px` subtle border (`rgba(42, 32, 36, 0.1)`). On hover: `#EFE8DC`.
- **Ghost:** Transparent background, dark plum text, revealing `#F4EFE6` on hover with an active press scale of `0.98`.

### Input Fields & Prompt Bar
- **Conversational Omnibar:** A floating pill container cushioned with `space-md` padding, a `1px` border (`rgba(42, 32, 36, 0.12)`), and an ambient resting shadow. Focused state transitions border color to terracotta (`#F25A47`) with an outer ring of `rgba(242, 90, 71, 0.15)`.
- **Standard Inputs:** Squared-pill corners (`0.5rem`), cream fill (`#FFFFFF`), with subtle placeholder text in plum at 40% opacity.

### Citation Chips & Badges
- **Source Badges:** Small pills (`rounded-full`, `0.25rem 0.65rem`) with sage green tint (`#EDF4F0`), sage text (`#436C53`), and `label-sm` typography. 
- **Active Grounding Pin:** Mustard tint (`#FDF6E2`) with `#A37B24` ink for inferred points or cross-document matches.
- **Click State:** Instantly triggers an inline anchor highlight in the document viewer pane using a blush background wash (`#FDECE8`).

### Cards & Synthesis Panels
- **Document Viewport Card:** Minimalist, book-like styling with white or off-white paper fill, bordered by `1px solid rgba(42, 32, 36, 0.08)`. Headlines set in `Playfair Display` with high-comfort line spacing for prolonged reading.
- **AI Synthesis Bubble:** Not a conventional message bubble; rendered as an editorial manuscript note with a subtle vertical terracotta spine (`3px solid #F25A47`) on the left edge.

### Checkboxes & Radios
- **Control Element:** Soft rounded squares (checkbox: 4px radius) or circular discs (radio).
- **Selected State:** Filled terracotta (`#F25A47`) bearing a white hand-drawn style checkmark or inner core. Unchecked state: `1.5px solid rgba(42, 32, 36, 0.25)` over a paper canvas.

### Lists & Document Outlines
- **Tree Nav & TOC:** Clean list items with `space-sm` vertical spacing. Active document nodes are highlighted with soft blush pills (`#FDECE8`) and a bold plum label, complemented by an organic ink-dot icon.