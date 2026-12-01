---
version: 1
slug: "components-trip-calicut-calicutjourney-tsx"
primary_target: "components/trip/calicut/CalicutJourney.tsx"
related_targets: ["lib/calicut.ts","components/trip/calicut/CalicutFX.tsx","components/trip/calicut/calicut.scss"]
---

# Calicut journeys (Plan your trip: Wayanad & Mysuru 7 / 9, Wayanad, Mysuru & Ooty 11)

Mode: Persuade. Visitor: a Gulf family (patients' relatives or leisure travellers) deciding whether to book a private road journey from Calicut with Afiya. Action: message Afiya (WhatsApp / email) about this journey.

Pinned by the user: the scroll choreography, theme and glass effect of the white-desert.com screen recording they supplied; real photographs only (free licences, credited); copy with no AI-sounding filler. Code-first build.

## Direction contract
THESIS: One long, quiet scroll that drives the visitor through the trip in order: mist, the coast road up, the stops, the loop on a map. It refuses the itinerary-template page (hero, icon cards, day list).
OWN-WORLD: Cool white ground, full-bleed real photographs of the actual places, condensed sans display (Oswald) for giant place names and stats, a light high-contrast display serif (Gilda Display) for titles, Albert Sans for text; square-cornered frosted glass: a pale mat around a heavier-blur pane; one forest-green action tab; teal route line on a near-black map.
STORY: Where this is (the place name in mist) → what the trip is, in one plain sentence → when to go → which of three journeys → who arranges it → where you stop each night → the first road → the loop and its numbers → message us.
FIRST VIEWPORT: Full-bleed misty hills; giant condensed place name across the bottom edge; one plain route line and "days · nights · by private car" mid-left/right; glass nav pills with Enquire; fixed green "Plan this journey" tab on the right edge.
FORM: user-pinned reference (white-desert.com recording), position 1 of 1. seed: none (unavailable)
Signature interaction: the stays scene — stripes wipe the valley photo into an aerial tea texture; frosted glass cards travel across it and each card's pane clears into its photograph as it reaches the centre. Motion grammar: Lenis lerp 0.1, scrubbed scenes trailing ~0.1 s.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
- Hotel names per stop are undecided; cards describe the place, not a hotel.
- Founder quote and testimonials do not exist; none are shown.
