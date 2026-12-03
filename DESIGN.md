---
name: Afiya Medi-Travels: Calicut journeys
description: One long, quiet scroll through a private road loop from Calicut, told in real photographs, mist and square frosted glass.
colors:
  ink: "#16202a"
  ink-2: "#48535c"
  mute: "#5e676e"
  paper: "#ffffff"
  sand: "#ebe8e1"
  forest: "#183e34"
  forest-deep: "#22574a"
  teal: "#8ed6cb"
  map-night: "#0e1314"
  tea-ground: "#1d2a24"
typography:
  display:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(96px, 21.5vw, 420px)"
    fontWeight: 500
    lineHeight: 0.82
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Gilda Display, Georgia, serif"
    fontSize: "clamp(36px, 4vw, 76px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "0.01em"
  statement:
    fontFamily: "Gilda Display, Georgia, serif"
    fontSize: "clamp(30px, 3.2vw, 60px)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "0.005em"
  title:
    fontFamily: "Gilda Display, Georgia, serif"
    fontSize: "clamp(26px, 2.3vw, 42px)"
    fontWeight: 400
    lineHeight: 1.08
  stat:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(24px, 2vw, 34px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.02em"
  body:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1
  coord:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0.04em"
  home-display:
    fontFamily: "Krona One, sans-serif"
    fontWeight: 400
  home-headline:
    fontFamily: "Flight Expanded, Krona One, sans-serif"
    fontSize: "clamp(56px, 6.1vw, 104px)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.07em"
  home-body:
    fontFamily: "Flight Extended, Encode Sans Expanded, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.6
  home-text:
    fontFamily: "Encode Sans Expanded, sans-serif"
    fontWeight: 500
  home-arabic:
    fontFamily: "Noto Sans Arabic, Geeza Pro, Tahoma, sans-serif"
    fontWeight: 400
rounded:
  none: "0px"
spacing:
  gutter: "clamp(20px, 4vw, 72px)"
  pill-gap: "6px"
  stack-sm: "8px"
  stack-md: "18px"
  stack-lg: "26px"
  footer-col: "32px"
components:
  nav-pill:
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 18px"
  side-tab:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "22px 13px"
  side-tab-hover:
    backgroundColor: "{colors.forest-deep}"
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
  button-glass:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
  glass-card:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "clamp(14px, 1.45vw, 28px)"
    width: "min(48vw, 940px)"
    height: "min(56vh, 600px)"
  footer:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
---

# Design System: Afiya Medi-Travels, Calicut journeys

> **Surface scope.** This file documents one visual world: the Calicut-to-Calicut journey pages (`/plan-your-trip/wayanad-mysuru/{7,9,11}-days`), built in `components/trip/calicut/` with every token scoped under the `.cj` root in `calicut.scss`. It does not describe or override the rest of the site. Two older, separate systems stay where they are as out-of-scope incumbents: the homepage (`components/Sections.tsx` and `app/globals.scss`) and the Kerala journey pages built from Figma frames (`components/trip/frames/*` and `app/plan-your-trip/trip*.scss`). Use this system for new Calicut journey surfaces, or for a new surface only when it is deliberately joining this world. The homepage's type is recorded under "Homepage typography" at the end of this file so the fonts it ships are declared, but its layout and colour are not specified here.

## Overview

**Creative North Star: "The Road Through the Mist"**

The page is one long, quiet scroll that takes the visitor through the trip in the order it happens: the place name sinking into morning cloud, the trip in one plain sentence, when to go, the three lengths of the loop, who arranges it, the stops, the first ghat road, and the loop drawn on a night map. The ground is cool white paper. Most of the colour comes from full-bleed real photographs of the actual places, set between big blocks of white space. Type does the structural work. Condensed Oswald, set very large, carries place names, airport codes and numbers. A light uppercase Gilda Display serif carries titles and the one-sentence statement. Albert Sans carries the plain facts.

Material comes from square frosted glass and atmosphere, not from boxes. The signature object is a pale frosted mat around a heavier-blur pane, with square corners. Motion is scroll-driven and slightly lagging (Lenis lerp 0.1, GSAP scrub about 0.1 s), with pinned scenes on desktop. Every scene still reads as a plain stacked page without JavaScript, below 1024px, or under reduced motion.

Density is low and the pace is cinematic. Each section owns at least a full viewport, and copy sits in short columns pinned to photo edges. Accent colour is rare. Forest green appears only on the one action (the side tab and the primary close button), and teal appears only on the route line and focus ring.

**Key Characteristics:**
- Cool white ground, real full-bleed photography, white mist as the transition material.
- Three typefaces, each with one job: condensed display for giant names and figures, uppercase light serif for titles, humanist sans for text.
- Square-cornered frosted glass everywhere; no radius anywhere in the world.
- One forest-green action; teal reserved for the route and focus.
- Scrubbed, pinned scroll scenes on desktop that collapse into a plain stacked page.

## Colors

The palette is cool and almost colourless: blue-black ink on white, with one forest green for action and one pale teal for the route.

### Primary
- **Ghat Forest** (forest): the single action colour. Used for the fixed "Plan this journey" side tab, the first (WhatsApp) close button and text selection. Nothing decorative uses it.
- **Deep Ghat Forest** (forest-deep): hover state of the forest action only.

### Secondary
- **Route Teal** (teal): the drawn road loop on the night map (with a soft teal drop-shadow glow), the halo around map stops, and the 2px focus outline. It is never used as a fill behind text.

### Neutral
- **Monsoon Ink** (ink): headings and primary text on white and sand.
- **Slate Ink** (ink-2): secondary copy (season note, founder body, route intro, footer columns).
- **Mist Grey** (mute): small metadata only, such as map coordinates under the route heading. Below AA for body text, so it is not a text colour for sentences (see Do's and Don'ts).
- **Paper White** (paper): page ground, the white route header band, and all text set over photographs.
- **Sand** (sand): the footer ground, the only warm neutral, closing the page.
- **Map Night** (map-night): the near-black ground of the route map scene.
- **Tea Ground** (tea-ground): the dark green behind the stays scene while its photograph and tea texture load.

Photographs carry every other colour. Scrims over them are cool blue-black gradients (around rgba(10–14, 18–24, 24–30, .2–.6)), never flat black and never tinted with brand colour.

### Named Rules
**The One Action Rule.** Forest green marks the thing that sends a message to Afiya and nothing else. If a forest-green element isn't an enquiry action, it's wrong.

**The Route Owns Teal Rule.** Teal belongs to the road (route line, stop halos, the travelling dot) and to keyboard focus. It does not appear as a decorative accent.

## Typography

**Display Font:** Oswald 400/500 (with Arial Narrow, sans-serif), loaded via next/font as `--cj-display`
**Title Font:** Gilda Display 400 (with Georgia, serif), loaded via next/font as `--cj-serif`
**Body Font:** Albert Sans (with system-ui, sans-serif), the site's `--f-albert`

**Character:** A tall condensed sans set at enormous sizes, paired with a light high-contrast serif set in uppercase capitals. The sans reads as signage and survey data; the serif reads as quiet editorial. Albert Sans stays small and plain beneath both.

### Hierarchy
- **Display** (Oswald 500, up to 21.5vw, line-height .82, uppercase): the hero place name across the bottom edge, the "CCJ — CCJ" airport codes (19vw, soft-light blend), and the footer wordmark (10.6vw). One per scene, edge to edge.
- **Headline** (Gilda Display 400, clamp 36–76px, 1.02, uppercase, +.01em): section titles ("From Calicut", "Where you stop", "Calicut to Calicut", the close). Stop names on glass cards use the same face at clamp 34–60px.
- **Statement** (Gilda Display 400, clamp 30–60px, 1.06, uppercase, balanced wrap): the one-sentence description of the trip, revealed word by word.
- **Title** (Gilda Display 400, 19–44px, mixed case): journey card names, the founder lead, the season and footer headings.
- **Stat** (Oswald 400, clamp 24–34px, uppercase): route figures (hours, km, temperatures) and leg names (15px, +.06em).
- **Body** (Albert Sans 400, 14–15px, 1.55–1.65): all running copy, held to 44–46ch columns.
- **Label** (Albert Sans 500, 13px, line-height 1): nav pills, "7 days · 6 nights" meta lines, button text (14px), the founder sign-off.
- **Coord** (Oswald 400, 13–14px, +.04em): bracketed latitude/longitude, "[ 11.25° N, 75.78° E ]", on glass cards and the route header.

### Named Rules
**The Three Voices Rule.** Oswald is for names and numbers, Gilda Display is for titles and the statement, and Albert Sans is for facts. A face never borrows another's job: no Oswald paragraphs, no serif buttons.

**The Uppercase Serif Rule.** Section headlines and the statement are uppercase serif with slight positive tracking. Mixed-case serif is kept for smaller titles (cards, founder lead, footer).

## Layout

The page is one vertical column of full-viewport scenes. There is no centred content container. Copy is positioned against the photograph using one fluid gutter (clamp(20px, 4vw, 72px)). Text columns are narrow, min(320–360px, 25–28vw) on desktop, and sit mid-left or right of centre. Right-hand copy clears the side tab by gutter plus 52px.

Rhythm is set in viewport units, not a spacing scale. Text sections are padded generously (statement 16vh/14vh, founder 22vh, route header 11vh/9vh, journeys heading 18vh above). Photo scenes are 100vh, and pinned scenes run longer (hero 175vh, ghat 200vh, stays and map pinned for about 1.8 viewport heights). Small internal steps are 6, 8, 12–18 and 26px. The footer uses an 80px mark column plus four equal columns with 32px gaps.

Desktop (1024px and up) gets the staged layout: sticky hero, horizontal journey track with flex-grow focus, pinned stays track travelling right to left, pinned route map with stats bottom-left and legs top-left. Below 1024px everything stacks. The nav collapses to logo plus Enquire, the side tab hides, the journey cards become an 82vw scroll-snap strip, the glass cards stack with photos already clear, and the map flows inline at full width. The same stacked page is served at desktop width without the motion class (no JS) and under reduced motion.

### Named Rules
**The Plain Page Rule.** Every scene must read correctly as static, stacked content. Motion staging is layered on through the `cj--motion` class and the 1024px media query, never required for comprehension.

## Elevation & Depth

Depth comes from atmosphere and frosted glass, not from shadows. Layers are photograph, cool gradient scrim, glass, then text. White mist (stacked radial gradients blurred 8–40px) is the transition material between the hero and the white ground. Shadows are used sparingly and only to separate glass or type from a photograph.

### Shadow Vocabulary
- **Glass lift** (`box-shadow: 0 30px 60px -30px rgba(6, 20, 14, .45)`): under the travelling stay cards only, a long soft drop that grounds the glass on the tea texture.
- **Photo text halo** (`text-shadow: 0 1px 14px rgba(8, 18, 24, .55), 0 0 2px rgba(8, 18, 24, .35)`): small hero copy over bright cloud, for legibility.
- **Route glow** (`filter: drop-shadow(0 2px 6px rgba(142, 214, 203, .45))`): the teal route line; the travelling dot uses a stronger 10px teal glow.

### Named Rules
**The Frost Not Shadow Rule.** To lift something off a photograph, frost it (backdrop blur 8–26px with slight saturate) before reaching for a shadow. The only box-shadow in the world is the glass lift.

## Shapes

Every edge is square (0px radius). Nav pills, the side tab, buttons, glass mats and panes, journey cards, the stats panel and photographs all have hard corners. Silhouettes come from photographs bleeding off the viewport, from gradient masks (the season photo fades in from the white ground through a 0–34% mask), and from eight vertical stripes that wipe the valley into the aerial tea texture. Dividers are 1px hairlines at low white opacity. The only circles are the logo mark (ring and ellipse, stroked) and the map stops.

### Named Rules
**The Square Glass Rule.** Glass has square corners. Rounding a pane turns this world into a generic UI kit.

## Components

### Buttons
Quiet, rectangular and flat. Their colour comes from the forest action or from glass.
- **Shape:** square (0px).
- **Primary:** forest ground, white Albert Sans 500 14px, 16px 24px padding. Only the first close action (WhatsApp) uses it.
- **Glass:** rgba(255,255,255,.16) with backdrop blur 14px and saturate 120%, white text, same padding. Used for secondary actions over photographs (email).
- **Hover / Focus:** a 0.25s background ease (glass rises to .28 white; primary deepens to forest-deep). Focus is a 2px teal outline at 3px offset, shared by every interactive element.

### Navigation
- **Style:** fixed 76px bar, three columns: on-page links left, logo mark plus spaced Oswald "AFIYA" (14px, +.24em) centred, "Other lengths" and Enquire right.
- **Pills:** square glass pills tinted from currentColor (12%, 22% on hover) with blur 12px. They follow the text colour, so they invert automatically.
- **Theme:** white over dark scenes and ink over light scenes, switched per section via `data-nav`. The bar slides away on scroll down and returns on scroll up or when it holds focus.
- **Mobile:** logo plus Enquire only.

### Side Tab (signature action)
A fixed forest-green tab on the right edge, vertical text "Plan this journey" with a small arrow, 22px 13px padding. On hover it deepens and grows (padding-block 30px). Hidden below 1024px, where the close section carries the action.

### Glass Stay Card (signature component)
A pale frosted mat (white .17, blur 8px, saturate 115%, brightness 1.06, padding clamp 14–28px) around a heavier-blur pane (green-tinted .14, blur 26px, brightness .94). Inside, centred: the stop name in uppercase serif, a label meta line, one plain line at 44ch, and the bracketed coordinate pinned to the bottom. As the card reaches the centre of the pinned track, its pane clears into its photograph (`--photo` 0 to 1, image scale 1.06 to 1, a cool top-and-bottom scrim fades in). The photo starts fully visible on mobile and without motion.

### Journey Cards
Full-height photo panels in one flex row with no gaps. The focused card grows (flex-grow) while the others blur and dim their text, and snapping moves between them. Serif name top-left, meta, line and an underlined link bottom-left, over a cool top-and-bottom gradient. On mobile it becomes a scroll-snap strip.

### Route Map
A hand-built SVG on map-night: a radial-shaded land mass with a faded edge mask, a hairline coast, faint lat/long grid, wide-tracked uppercase region names, a dashed ghost of the loop under the teal route that draws itself on scroll, white stop dots with teal halos and Oswald labels, and a glowing travelling dot. Stops not yet reached dim to .28. Alongside it sit a glass stats panel (white .05, blur 10px, hairline dividers, Oswald figures) and the leg list (Oswald leg names, small sans details, an "approximate" note).

### Footer
Sand ground, ink text, serif column headings, the stroked logo mark, a collapsible photo-credits list in three columns, and the edge-to-edge Oswald wordmark at the bottom.

## Do's and Don'ts

### Do:
- **Do** use real, licensed photographs of the actual places, full-bleed, with provenance recorded and credited in the footer list.
- **Do** keep forest green (#183e34) for enquiry actions only, and teal (#8ed6cb) for the route and focus only.
- **Do** keep every corner square (0px), including glass, buttons and cards.
- **Do** lift elements off photographs with frosted glass (blur 8–26px) and cool blue-black scrims instead of shadows or flat black overlays.
- **Do** set giant names and numbers in Oswald, titles in uppercase Gilda Display, and facts in Albert Sans at 14–15px within 44–46ch.
- **Do** drive scenes with Lenis (lerp 0.1) and GSAP scrub (about 0.1 s), and make sure each scene also works as a stacked static page below 1024px, without JS and under prefers-reduced-motion.
- **Do** align copy to the fluid gutter (clamp(20px, 4vw, 72px)) and clear the side tab by gutter + 52px on the right.

### Don't:
- **Don't** round corners or add card borders; square frosted glass is the material.
- **Don't** use forest green or teal as decoration, section backgrounds or text highlights.
- **Don't** go lighter than Mist Grey (#5e676e) for any text: at 5.8:1 on white and 4.7:1 on sand it is the floor that still passes AA. Keep it for metadata (coordinates, legal lines), never for sentences people need to read.
- **Don't** add box-shadows beyond the single glass lift.
- **Don't** apply this system to the homepage or the Kerala journey pages. They keep their own incumbent styles.

## Homepage typography (reference only)

The homepage (`app/globals.scss`, `components/Sections.tsx`) is a separate, older system. Its type is declared here so the fonts it ships are on record; it is not part of the Calicut world above and does not follow the Three Voices Rule.

- **Headline** (`home-headline`): Flight Expanded 500, self-hosted from `/assets/flight/expanded-medium.woff2`, set large with tight negative tracking (about -0.07 to -0.08em). Used for the hero ("Treat in Kerala."), the "Fly to Kerala" title and the journey titles. Falls back to Krona One.
- **Body and labels** (`home-body`): Flight Extended 500 and 700, self-hosted from `/assets/flight/extended-*.woff2`. Used for the hero paragraph, buttons, callout labels, the Flight section and the floating pill. Falls back to Encode Sans Expanded.
- **Display and text** (`home-display`, `home-text`): Krona One (`--display`) and Encode Sans Expanded 500/700 (`--text`), loaded through next/font in `app/layout.tsx`. These are the defaults across the rest of the homepage.
- **Arabic** (`home-arabic`): `/ar` swaps every voice above for Noto Sans Arabic with tracking reset to zero, since none of the Latin faces have Arabic glyphs and tracking breaks joined letters.
