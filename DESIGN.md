---
name: The Towner Godpawrents
description: No dog of our own, just everyone else's.
colors:
  paper: "#efe7d8"
  ink: "#1e2019"
  cream: "#f7f2e7"
  slip-fibre: "#fdfaf1"
  lime: "#d8f24e"
  lime-soft: "#e9f7ae"
  tape: "#f7e27a"
  biro: "#b3261e"
  moss: "#4c6b3c"
  muted: "#4a4b41"
  label: "#55564a"
  card-line: "#cdbf9e"
  card-line-dark: "#5b6e50"
  line: "#a99b7f"
  field-line: "#8a7d63"
typography:
  display:
    fontFamily: "Instrument Serif, serif"
    fontSize: "clamp(62px, 19vw, 120px)"
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Instrument Serif, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Instrument Serif, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1
  tagline:
    fontFamily: "Instrument Serif, serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Archivo, Helvetica, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.625
  chip:
    fontFamily: "Archivo, Helvetica, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "Archivo, Helvetica, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.1em"
  script:
    fontFamily: "Caveat, cursive"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1
rounded:
  print-photo: "10px"
  print: "16px"
  thumb: "17px"
  card: "24px"
  hero: "32px"
  pill: "999px"
spacing:
  gutter: "20px"
  page: "700px"
  admin-page: "460px"
  card-pad: "18px"
  print-mat: "7px"
components:
  guest-hero:
    textColor: "{colors.cream}"
    rounded: "{rounded.hero}"
    padding: "26px 24px 18px"
  chip-cream:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
  chip-badge:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    rounded: "0px"
    padding: "7px 11px"
  admin-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "17px 18px"
  admin-field:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "14px"
    padding: "11px 13px"
  nav-pill:
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "6px 13px"
  nav-pill-hover:
    textColor: "{colors.ink}"
  day-chip-active:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4.8px 12.8px"
  diary-entry:
    rounded: "{rounded.card}"
    padding: "18px 19px 20px"
  diary-print:
    backgroundColor: "{colors.cream}"
    rounded: "{rounded.print}"
    padding: "{spacing.print-mat}"
  diary-slip:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    padding: "18px 16px 13px"
---

# Design System: The Towner Godpawrents

## Overview

**Creative North Star: "The Kitchen-Table Scrapbook"**

Every page is something Alan and Weiwen have just put down on the kitchen table: a warm paper ground with a few coloured cards on it, each a little crooked, photos slipped in as prints with a cream mat, notes on slips torn from a pad, and a scrap of post-it yellow tape holding something down. Nothing is aligned the way a template would align it, and nothing is decorated for its own sake either. Each tilt, tear and bit of tape copies something real you'd find in a scrapbook.

Public pages use one narrow column (700px) read on a phone. Private posting and notes pages use a tighter column (460px). Each dog is the main subject. It gets a big serif name, a colour of its own and a cutout photo standing in the hero card. Everything else stays quiet: warm neutrals, one small sans for the functional bits and a single acid-lime accent that means "look here" or "this is live".

Motion is one-shot and physical. Cards arrive as if set down. Hover nudges a card up without straightening it: turning something big looks wonky, so only small things (the wordmark tag, a one-line link card) straighten. Once a card has arrived it stays put, apart from a couple of slow idle drifts on the cutout and the "Here today" tag. Those loops keep the page light. The shared two-dog and three-dog portrait compositions deliberately disable the portrait drift so their collages stay together. The homepage hero also wears the day's weather (see Weather).

On the homepage, a pat sends three cream outline hearts up from that dog's portrait alongside its hop and handwritten reply. Repeated pats replay the same bounded marks. Searching the empty sofa gives it a brief rocking rummage before its found-object note. Hero portraits lean closer on hover or keyboard focus; past-guest portraits tilt within their cards. The diary portrait also answers pats and has occasional thought bubbles, an explicit exception to its quieter treatment. Weather, the sofa rummage and the wordmark peel stay on the homepage. Reduced motion keeps the written replies and removes the new spatial effects. Hero CSS animations rest while offscreen or in a hidden tab and resume when visible.

**Key Characteristics:**
- Warm paper ground, ink-green text, one lime accent, post-it yellow tape
- Instrument Serif for names and headings; Archivo for everything functional
- Every dog brings its own colour; the diary derives four skins from it
- Tilt everywhere (±1°–2°), kept on hover; only small things straighten
- Real paper effects: torn slips (SVG turbulence), clipped tape, prints on a cream mat
- Soft, warm-brown shadows; no hard elevation

## Colors

A sun-faded kitchen palette: oatmeal paper, deep olive-black ink one highlighter lime and a post-it yellow for tape, with each guest dog adding its own saturated colour.

### Primary
- **Highlighter Lime** (`lime`): The single accent. It marks what's current or active: the "Here today" and "Sofa's empty" tags, the NEW tag, the current nav page, the active day chip, the skip link and the link to a just-posted entry on the admin page. Nothing else.
- **Pale Lime Wash** (`lime-soft`): The quiet version of lime. It colours the italic tagline on a dark guest hero and the "photo soon" line under a blank print.
- **Post-it Yellow** (`tape`): Every functional piece of tape: calendar sheets and polaroids (85%), the reaction picker's corners (90%), the scrap under a reaction count (75%), the tag behind the italic "Godpawrents" wordmark, and the strip carrying a dog's badge. Tape is translucent paper, so it has square corners. Patterned washi tape is reserved for calendar stay strips and seasonal occasion corners.
- **Red Biro** (`biro`): The pen on the calendar (the ring around today and the "busy sofa" note) and on mistakes: error messages on the admin page. Nowhere else.

### Secondary: the guest colour
Each guest has a `bgColor` in its content frontmatter. The colour fills that dog's hero card. The diary then cycles through four skins mixed from it: a pale tint with ink text, the pure colour with cream text, a 38% ink-deepened version, and a 72% ink-deepened version. On the homepage, when more than one guest is staying, each dog keeps to the first two (pale tint and pure colour) so the merged list stays calm.

Guest colours come from a fixed, reusable palette. Every one is mid-dark and slightly dusty, and cream text on it passes 5:1:

- **Terracotta** `#A34A2E`
- **Eucalyptus** `#3F6655`
- **Dusk Violet** `#755A83`
- **Harbour Blue** `#39617E`
- **Kaya Ochre** `#7A5C24`
- **Rosewood** `#8E4A5C`
- **Canal Teal** `#2F6B6B`
- **Monsoon Slate** `#4F5A66`

Colours repeat across guests. Dates before 13 October 2026 keep the original Sofa Green hero. From that date, when multiple guest groups are staying, the homepage hero chooses a stable colour from Sofa Green `#5F6E4F`, blue `#39617E`, plum `#755A83`, rose `#8E4A5C`, rust `#A34A2E` and ochre `#7A5C24`. The selection excludes palette shades in either guest’s hue family or within 60 degrees of either guest’s own hue, then keeps Sofa Green if it survives, because it is the sofa's own colour and no dog wears it. Only when Sofa Green is too close to a guest (Guapo's Eucalyptus, Hugo & Luffy's ochre) do sorted guest IDs pick a stable shade from the rest. Collection order, dates and returning stays do not change it while guest colours stay the same. If a larger group exhausts the palette, it uses the shade with the greatest minimum hue separation. Different combinations can share a shade. Guapo & Luna prefer rust (`#A34A2E`) from the same cutoff, provided it still passes the hue-separation rule. A single guest group keeps its own colour, including a duo recorded together. On the homepage, a shared diary entry wears the same colour its dogs' hero would on that date (always its pure-colour skin, cream text), so Bobbi & Guapo's shared entries before the cutoff stay Sofa Green. On a dog's own diary page they wear that dog's colour like any other entry, and the "with" label says who else was there.

**The Same-Sofa Rule.** Two dogs whose stays overlap must have different colours, because their entries sit side by side in today's feed. Dogs staying on different dates may share a colour.

### Neutral
- **Oatmeal Paper** (`paper`): The page ground everywhere. It also forms the ring around the timeline dots, so they look punched through.
- **Olive Ink** (`ink`): All primary text, focus outlines and timeline dots. It's the text colour on lime and cream.
- **Cream Card** (`cream`): Card and print mats, caption slips, cream chips, and hero text on guest colours.
- **Slip Fibre** (`slip-fibre`): The 5px paler border on a torn slip, which shows as the rough fibre edge where the paper tore.
- **Moss** (`moss`): Hover colour for plain text links, and the small uppercase labels on the Next up and Last seen cards.
- **Muted Olive** (`muted`) / **Label Olive** (`label`): Secondary text, meta lines, uppercase labels and back links.
- **Kraft Keyline** (`card-line`): The 1.5px edge on cream cards and prints. **Moss Keyline** (`card-line-dark`) is the same edge on the dark diary skins.
- **Pencil Rule** (`line`): Section rules, nav underline, the timeline spine and outlined chips.
- **Field Line** (`field-line`): The darker private-admin field border, distinct from the faint paper keylines. It is local to `src/styles/admin.css`.

### Named Rules
**The One Highlighter Rule.** Lime means "current or active", nothing more. Hovers get inked, badges are tape strips, and tape is post-it yellow. Never use lime as a background panel, heading colour, hover fill or decoration.

**The Dog Owns the Colour Rule.** Saturated colour on a page comes from the guest's `bgColor`. The system itself stays in warm neutrals, so each dog's page looks like that dog.

## Typography

**Display Font:** Instrument Serif (with serif)
**Body Font:** Archivo (with Helvetica, sans-serif)
**Script Font:** Caveat (with cursive)

Fonts are configured in `astro.config.mjs`, fetched at build time and served from the site. Instrument Serif has normal and italic 400; Archivo has 400 and 600; Caveat has 500 and 600.

**Character:** A tall, slightly literary serif carries the names and headings. A plain, sturdy grotesque handles the chips, labels and body text. The serif sets the mood and the sans does the practical work.

### Hierarchy
- **Display** (400, clamp(62px, 19vw, 120px), 0.88, −0.02em): A dog's name in its hero. The two-dog homepage stacks names with line-height 0.95; the three-dog collage uses a balanced headline at clamp(48px, 11vw, 72px) with line-height 1. The diary uses clamp(42px, 12.5vw, 82px) and line-height 0.95 for a grouped guest. Homepage names use `fit-headline`, which keeps each line unbroken and shrinks with fitText() if a long name would overflow.
- **Headline** (400, 32px, 1): Section heads like "The full diary", plus the wordmark at 21–26px.
- **Title** (400, 24px, 1): Diary day labels ("13 Sep") and card names (22–27px).
- **Tagline** (italic 400, 20–22px): A dog's one-liner under its name, in Pale Lime Wash on the hero, and the rotating joke line in the homepage footer, in ink.
- **Body** (400, 16px, 1.625, max ~52ch): Diary notes and intro copy. Slips use 15px text on 24px lines so the writing sits like ruled paper.
- **Chip** (600, 13px): Pills, nav links and day chips.
- **Label** (600, 11–12px, 0.06–0.1em, uppercase): Stay ranges, "Here today", NEW tags and footer meta. Dates use tabular numbers.
- **Script** (500–600, 18–40px, 1–1.15): Caveat, for words Alan or Weiwen have written onto the calendar: month names (40px), the pup-count note (22px), names on polaroids (20px) and on tape (18px).

Chip, Label, caption and slip sizes are written in rem, so they grow when a reader turns up their browser's text size. The px figures above are what they come to at the default 16px. Display sizes stay in px.

### Named Rules
**The Pen on Paper Rule.** Caveat is Alan or Weiwen's own handwriting, so it only goes where one of them could have picked up a pen and written on something. Before using it, check all six:

1. **It's written on a paper object**: a calendar sheet, a polaroid, a strip of tape or a slip. Never directly on the page background (that's the kitchen table), and never on chrome: nav, chips, buttons or uppercase labels.
2. **A person wrote it**: a name, a heading on a sheet, a quick aside. Not text that explains something, and nothing the site itself is saying.
3. **It's one short line, about six words at most.** If it wraps, it's no longer a scribble.
4. **Facts stay in Archivo.** Dates, times, stay ranges and anything that has to be exact are set in Archivo with tabular numbers. The polaroid shows how: the name is handwritten and the dates are printed underneath.
5. **It's never the reading voice.** Diary notes, captions and intro copy are Archivo. One-liners and jokes go in Instrument Serif italic, the same voice as a dog's tagline.
6. **It's 18px or larger, weight 500–600.** A name that runs out of room on a tape strip is cut off with "…"; that's accepted for now.

The calendar is meant to look handwritten. Private per-dog notes are another literal pen-on-paper surface: editable note lines use Caveat (23px, 1.25). Their handwritten multi-line notes and counts are deliberate exceptions to the short-scribble rule. Public diary prose remains Archivo.

**Portrait and homepage exceptions.** Dogs speak and think in Caveat bubbles on both the homepage and diary portrait (28px, 600; thoughts 500). The homepage sofa note and the "part-time" scribble beneath the wordmark tape also use handwriting. Diary portrait notes are another explicit exception: short chalk-like asides on the hero colour, with natural wrapping beside the photo on screens at least 640px wide. They stay hidden on smaller screens. These are bounded character voices and marginal notes, not the reading voice for the diary.

## Layout

One centred column, 700px max, with a 20px side gutter, built for phones first. Sections are separated by generous vertical space (32–48px) and a 1.5px Pencil Rule with an 18px gap beneath it, never by boxes. The diary is a timeline: a 1px spine on the left, an ink dot punched through the paper at each day heading, and entry cards alternating their tilt (−1° / 1°). From 640px up, every even entry also steps in by 24px, which keeps the pile looking loose. Prints sit in a single column, or in a 2-up grid from 480px when there's a pair or a set of four.

A day strip sticks to the top on long stays. It's a horizontally scrolling row of chips on 92% paper with a 6px backdrop blur, and anchored days scroll to 64px below it. Small targets (chips, reaction badges) get an invisible `::before` hit area so they stay small visually but meet ~44px on touch.

## Elevation & Depth

Depth here is paper lying on paper. Shadows are soft and warm (a brown-olive tint, never neutral grey), and they're paired with tilt, not with lift. Cards cast a low, wide shadow. Prints add a faint inset highlight on top, as if they had a glossy face. Torn slips and the reaction picker cast a drop-shadow through their torn outline, so the shadow follows the tear. Hover nudges a card up 2px with a 4% brightness lift, keeping its tilt; that's the only "elevation change".

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 10px 20px rgb(92 76 41 / 0.1)`): Dog cards on the index and homepage.
- **Card hover** (`box-shadow: 0 16px 26px rgb(70 92 56 / 0.17)`): The same card when picked up; the shadow shifts toward moss.
- **Diary entry** (`box-shadow: 0 9px 17px rgb(92 76 41 / 0.08)`): Entry cards on the timeline.
- **Print** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.44), 0 6px 12px rgb(30 32 25 / 0.12)`): Photo prints on their mat.
- **Torn paper** (`filter: drop-shadow(0 4px 7px rgb(30 32 25 / 0.2))`): Caption slips and the reaction picker, applied after the tear filter.
- **Sticker** (`filter: drop-shadow(0 2px 2px rgb(30 32 25 / 0.28))`): Reaction stickers piled on a card corner.

### Named Rules
**The Paper Not Glass Rule.** No blur-glow shadows, no neutral-grey elevation, no floating cards. If an object wouldn't cast that shadow lying on a table, don't give it that shadow. The day strip's backdrop blur is functional. Comic and thought bubbles intentionally have a hard ink-like offset shadow; this exception belongs to the bubbles, not ordinary cards.

## Shapes

Soft rectangles in stepped radii: 10px on a photo inside its print, 16px on the print mat, 24px on cards, 32px on the guest hero, and full pills for every chip and tag. Anything that's meant to be paper breaks the rectangle. Slips are torn by one of three `feTurbulence` displacement filters (`#torn-slip-0/1/2`, defined once in the layout) and rotated through the diary. Tape and reaction counts are `clip-path` polygons with ragged ends, each rotated −32° to +4°. Everything leans: cards ±1°, prints ±1.5° against their card, slips ±0.4° with their card, the picker −1.5°. Cutout dog photos have no box at all; they stand on the hero colour.

### Named Rules
**The Nothing Sits Square Rule.** Cards, prints, slips, tape and stickers each carry a small rotation. Only functional chrome stays level: nav, chips, day strip and buttons. Video cards and their mats are also level, because a filter or transform on an ancestor makes `<video>` flicker; their caption slip leans 1.5° instead to keep the crooked feel.

**The Real Tear Rule.** Torn edges come from the SVG filters on the paper layer only, never on the text. Where filters aren't supported, fall back to a 14px-radius keylined card rather than a hard rectangle.

## Components

### Guest Hero
The dog's own card. Its background is resolved from the guest's `bgColor`. It has a 32px radius and cream text, with a display-size name, a Pale Lime Wash italic tagline, a row of chips and the cutout photo standing at the bottom edge (280px tall on the guest page). On live guest pages the title leaves 112px of right clearance for the "Here today" tag. A lime "Here today" tag sits top-right; on the homepage it wiggles slowly and the hero pops in with a small rotate-and-scale.

### Shared Portraits and Drop-ins
Two guest groups share a portrait row with matching height, bottom-aligned cutouts, opposing 3-degree tilts and soft cutout shadows. A guest may supply `sharedPhoto` when its solo portrait is a close headshot; the diary keeps its normal portrait. Three groups form an overlapping collage, with a taller composition at widths up to 450px. These arrangements keep their resting tilts and disable the usual portrait drift.

A drop-in is tucked below the homepage hero as a separate card in that guest's colour. It has a dashed inset edge, an offset tilt and a small portrait. Pulling it out expands the card from 200px to 256px; reduced motion removes the transition. Calendar and diary stay ranges use a small house mark instead. This treatment describes location, not availability.

### Portrait Speech and Thoughts
Pats create a cream comic bubble with an ink border and tail. Idle thoughts use a fitted ink-cloud outline with trailing dots. Both are positioned near the dog's head, bounded to 70% of the hero or 240px. They ignore pointer events. The shared `dog-bubbles.ts` behavior is used on both homepage and diary; reduced motion removes their spatial pop while keeping the words.

### Chips
- **Cream chip:** cream on the hero, ink text, 13px/600, 7px 13px, pill. Used for breed, stay range and stay day.
- **Diary link chip:** homepage cream chips that open a diary include a small ink right-arrow after the existing wording, with a 6px gap and 11px right padding. The arrow is always visible and nudges 2px on hover with a mouse. Fact-only chips have no arrow.
- **Badge tape:** the dog's badge (and the "N dogs, one sofa" chip) is a nickname stuck on the dog, not a fact, so it's a strip of Post-it Yellow tape rather than a chip: square corners, tilted −2°, same Chip type in ink. It sits last in the row, after the cream fact chips.
- **Outlined chip:** 1.5px Pencil Rule, pill, no fill. On hover it gets inked: an ink line is drawn round it by hand (the `inked` class, wobbled by the calendar's `#pencil-rule` filter), a little off the pencil. Text stays ink, never moss. A press pushes it in, and a tap inks it for a moment. Used for the nav links, "See all" and day chips.
- **NEW tag:** lime pill, 11px uppercase, 0.06em tracking.

### Diary Entry Card
A 24px-radius card in one of the four guest-colour skins, with a 1.5px keyline (Kraft on light skins, Moss on dark), 18px 19px 20px padding, the alternating tilt and the diary-entry shadow. The timestamp and note sit inside, with prints and slips below. Each entry fades and rises into place once as it scrolls into view. Today uses the compact variant with 17px 19px padding and no diary shadow; the full diary keeps its timeline spacing and shadow. Captions and prints stay the same in both.

Homepage cards have plain timestamps and backgrounds. When two guests share the day, or on a shared entry, each guest's name links to that moment in their own diary. With one guest staying, their own entries show no name. Names keep the header's colour without an underline, with a visible keyboard focus outline. Prints, clips and reactions keep their own controls.

### Guest Card
A past guest on /guests and the homepage: a 24px card in the dog's `bgColor` with the cutout standing in it, a cream strip below for the name (22px serif) and dates, and the 1.5px keyline (Kraft on light coats, Moss on dark). Cards alternate −1° / +1° and keep the tilt when they lift on hover. On the homepage, the Next up card has no fill, just a dashed Pencil Rule outline on the paper, like the calendar's upcoming stays: the spot is marked out but the dog hasn't arrived. Last seen stays solid cream.

### Print
A photo on a 7px cream mat with a Kraft keyline and 16px radius; the photo inside has a 10px radius. The mat edge turns 72% white against coloured skins so it stays quiet. It leans against its card's tilt. Tapping opens a full-screen viewer on an 88% ink backdrop with a cream circular close button.

### Empty Polaroid
Stands in for a cut-out when a guest has no photo yet: one cream Polaroid per dog (88 × 107 proportions, print shadow), tilted −3° and +2.5° so a pair leans apart. The photo area is ruled in a dashed pencil line (`--color-line`) with "photo soon" in small Archivo label grey (dropped on prints under 90px wide). When the box is tall enough (200px, whatever its width, so a pair sharing the hero on a phone still gets it), the dog's name goes on the strip in Instrument Serif italic and a lime-soft italic line sits underneath: "Still waiting for them to sit still long enough." Smaller (chips, past-guest cards), just the blank prints. Where a frame is already drawn around it (the calendar polaroid and bar dot), only the dashed cream slot shows.

### Caption Slip
A note too long for a print's mat goes on a torn cream slip. It's two layers: the torn, shadowed paper layer and the text layer, which is never distorted. The paper has a 5px Slip Fibre border that the tear cuts through. The text is 15px Archivo with 24px lines, inset 8px plus 16px from the edges so the writing clears the ragged edge.

### Reaction Badge and Picker
The empty badge is a faint (65% opacity) add-reaction icon in the card's top-right corner that comes to full strength on hover or focus. It's faint on purpose, and so is the photo credit under a print (70% opacity): the words and photos are the point, and neither of these should pull the eye from them. Once an entry has reactions, the badge becomes up to three stickers (2.1rem) piled −8° / 6° / −4° and overlapping by 0.85rem, with the most-used on top. The total sits on a Post-it Yellow tape scrap in one of three clip-path cuts. The picker is a torn cream strip hanging under the badge, taped at both corners with Post-it Yellow scraps. Its stickers sit 0.4rem apart in 2.75rem slots, so a thumb lands on the right one, and they scale up and tilt on hover. A sticker you left yourself is ringed in ink, off-round like the biro ring on the calendar, and a second tap takes it back. Errors appear as a small italic cream note under the badge.

### Navigation
The Dog Bed wordmark sits on the left: "The Towner" lettering with a sleeping dog curled above a Post-it Yellow "Godpawrents" tape strip. On the homepage, hovering gives the tape corner a slight peel peek (2.5deg), and tapping peels the tape clear of the nav divider to wake the dog and reveal a handwritten Caveat scribble underneath ("part-time", or the current occasion's peel line) while announcing it to screen readers. On the right are two outlined pills, Calendar and Guests; each gets inked on hover, and lime with the ink line already drawn marks the current page. Below them is a 1.5px Pencil Rule. Focus shows a 2px ink ring offset onto paper.

### Day Strip
A sticky, horizontally scrolling row of outlined day chips on translucent paper. Hover inks the chip like any outlined chip; the active day turns lime with a lime border. In a diary of more than one day, each day's rule ends with its entry count in Label type, and the diary closes with two outlined chips: "Back to the top" and "Everyone who's stayed".

The exit chip (`day-chip--exit`) is the same pill filled with ink, paper text, a size up (14px). It's the homepage's way into a dog's full diary, sitting under today's entries, and it hovers moss.

### Calendar Sheets
Months are taped cream planner sheets with 26px / 20px / 24px padding. The paper has a pale fibre border and a soft shadow, but deliberately no SVG torn-edge filter: those filters caused iPhone scrolling blanks. Week rules keep their own filtered layer, with wobble disabled on 1x screens. Stays are washi strips tinted from the guest's colour: stripes mean here now, dots mean gone home, dashed outlines mean coming up. Today gets an off-round red biro ring. The calendar does not lift on hover.

### Private Posting and Notes
`/admin` and `/admin/notes` share the site's palette, fonts and a 460px column. Their controls prioritize phone input: cream fields with darker Field Line borders, 14px corners and 16px Archivo; labels use 12px/600 uppercase Archivo. Focus is a 2px ink outline. Primary actions are ink pills with cream type; secondary actions are outlined or plain text. Disabled controls lower their opacity and use the waiting cursor. Errors are red biro text.

The post composer has selectable guest chips, photo/clip previews, a review area and an ink confirmation panel. Selected guest chips use lime for the active state. Private notes use taped cream slips and handwriting for editable note text; guests not staying today fold into plain disclosure rows. These forms belong to the private admin surface, not the public diary.

### Dog portrait paper

Alan likes the visibly crinkled cream paper and sharper, angular torn edge on Guapo's `guapo-collage-v6.png` and wants this treatment considered for other dogs too. Keep the photographic dog clear, with creases on the paper margin and a fine outline.

### Diary Portrait Notes
The tagline introduces the dog. Optional `portraitNotes` are the "by the way" asides: specific little habits, placed around the portrait rather than a second introduction. A dog may have a note on either side or no notes at all. Diary headers with notes omit the personality badge; their tagline, name, breed and stay dates remain. Homepage badges and taglines are unchanged, and the homepage does not render these notes.

Notes are cream Caveat (600, 19–24px, line-height 0.98), with a slight chalk edge. Notes mix loose arrows with underlined phrases. An underlined note has no arrow; `portraitNotes.leftUnderline` or `rightUnderline` selects the phrase. Arrows point toward the visible dog, with a clear gap from its torn-paper outline. Per-portrait insets compensate for transparent image margins so notes sit near the silhouette. Notes wrap naturally beside the portrait from 640px up and stay hidden on smaller screens. These marks are readable text, ignore pointer events and leave the pat interaction intact. There are no awards, laurels, dropdowns, paper backing or separate awards page. The approved examples on Ebi are "Devours her food in seconds" and "Can hold a stay forever".

### Weather
The homepage hero wears one weather at a time, read from NEA for Kallang (which covers Towner). The diary and every other page stay dry.

- **Haze** when the central 24-hour PSI is over 100: three layers of grey smog (`--smog: 192 195 198`) drift across the dogs and thin out before the chips, so the name stays clear. It thickens with the reading, from 0.4 just over 100 to full strength at about 230.
- **Rain** when the 2-hour forecast says showers: streaks and drops drawn on a canvas over the hero, heavier when the forecast says heavy or thundery. Thundery showers add a pale double flash (`#f4f6ff`) every 7 seconds.
- **Heat** at 34°C or more: cream heat lines rise from the dogs, with a warm glow below and drifting sun glare above. This replaced the SVG-filter shimmer for iOS compatibility.

Haze wins over rain, and rain over heat. A small tilted tag in the hero's bottom-right corner says which it is ("PSI 170", "Thundery Showers", "34°C"): haze grey, rain `#b9cdd6`, storm `#e4e0a6`, heat `#f3bf7e`, always ink text. These colours belong to the sky and are used nowhere else.

Homepage weather effects pause offscreen or in a hidden tab. Under `prefers-reduced-motion`, the smog and sun hold still, heat lines remain static and the lightning is off. `?psi=170`, `?sky=Thundery Showers` and `?temp=34` preview each one.

### Occasions
During six Singapore holidays (Christmas, New Year, Chinese New Year, Hari Raya Puasa, National Day and Deepavali), the homepage hero picks up one interactive Singaporean scrapbook toy (plus a supporting accent) that the dog reacts to:
- **Christmas**: taped fairy lights draped across the top edge (tapping cycles steady glow, twinkle and a flickering chewed wire) plus a crookedly wrapped kraft present that shreds open in three taps into a dusty-blue squirrel plushie.
- **New Year**: a red-and-white tear-off wall calendar pad (physically tearing off sheets from 31 Dec to 1 Jan) plus quiet canvas fireworks bursts when tapping the upper sky, alongside the faded Towner postmark.
- **Chinese New Year**: a Singapore red-lid pineapple tart tub that pops open to an open tart jar (triggering the dog's snack radar) plus a tappable ang bao that slides out a dog voucher slip.
- **Hari Raya Puasa**: a royal-blue Danish butter cookie tin playing biscuit roulette (opening to reveal either a sewing kit or real kuih bangkit and kuih kapit) plus a swinging woven ketupat.
- **National Day**: the vintage HDB postage stamp with postal cancel and striped washi tape; tapping launches five RSAF jets trailing red-and-white smoke ribbons with a brief Towner window-rattle tremor and dog reaction.
- **Deepavali**: three unlit clay diyas flanking the hero edges; tapping each lights its flickering flame and builds a warm candlelight wash, blooming two chalk kolams behind the dog when all three are lit.

The wordmark tape stays Post-it Yellow while its hidden peel word changes for the occasion, the day row names the holiday on core days, pat marks and first pats pick up seasonal lines, and the empty sofa turns up one stray leftover the day after an occasion ends. Diary pages and the footer stay untouched (ADR 0007). Under `prefers-reduced-motion`, shakes, flying scraps, tears, flames and flypast motion disable while every state swap and written reply stays intact. `?festive=<id>` and `?festive=off` preview or hide the layer alongside `?date=` and weather params.

### Implementation Reference

`src/styles/global.css` owns the shared paper objects. Use these classes in Astro markup and browser-generated homepage markup alike:

| Object | Shared class | Variant |
| --- | --- | --- |
| Cream fact | `fact-chip` | None |
| Nickname tape | `badge-tape` | None |
| Current status | `status-tag` | `status-tag--compact` on guest cards |
| Entry spacing | `entry-surface` | `entry-surface--compact` on today |
| Print mat and media | `diary-print`, `print-media` | Width and tilt come from the existing diary helpers |
| Mat caption | `print-caption` | 13.5px, centered |
| Torn caption | `slip-caption` inside `diary-slip` / `diary-note` | 15px, 24px lines |
| Day chip | `day-chip` | `day-chip--exit` for the homepage's link into a full diary |
| Sky tag | `sky-tag` | `sky-tag--rain`, `sky-tag--storm`, `sky-tag--heat`; plain is haze |
| Multiple prints | `diary-prints` | `diary-prints--pair` or `diary-prints--quad` |

Two and four prints use equal-width columns from 480px up and one column below it. Mixed landscape and portrait pairs stay in one column at every screen size, with each photo shown in full. Three prints remain a single column. Video cards and mats stay level. The dark diary link hovers moss, keeping lime for current state. The calendar's red biro ring around today and red busy-sofa annotation are intentional pen-on-paper accents.

The unlisted, noindex `/design` page shows these shared classes using real diary photos. It is a reference for changes, not another visitor destination. This document and the implementation are the design sources. `.impeccable/design.json` is the generated companion for component previews and metadata; token primitives remain in this file's frontmatter.

Refreshed against the current working tree on 14 November 2026, including the approved diary portrait notes. Sources: `src/styles/global.css`, `src/styles/admin.css`, `src/components/`, `src/pages/`, and `astro.config.mjs`.

## Do's and Don'ts

### Do:
- **Do** build new surfaces from the established paper vocabulary: cards, matted prints, torn slips, tape and stickers. Diary portrait notes are a deliberate exception, written directly beside the cut-out without an extra paper object.
- **Do** give every new card or print a small tilt (±0.4°–2°) and keep it on hover. Straighten only small things, with the 200ms `cubic-bezier(0.16, 1, 0.3, 1)` ease; a big card turning looks wonky. The calendar doesn't move on hover at all, since its sheets and polaroids are taped down. A focus ring still shows. A tape strip opens that dog's diary on a tap, and the first sheet with a stay prints a key in Label type under its weeks: Here now, Coming up, Gone home.
- **Do** take saturated colour from the guest's `bgColor` and derive tints with `diarySkin()` instead of inventing new colours.
- **Do** keep entrances one-shot (520–620ms, same ease, 90ms stagger), and turn every animation off under `prefers-reduced-motion`.
- **Do** give small controls an invisible `::before` hit area rather than enlarging them.
- **Do** put hover movement inside `@media (hover: hover)`, so a lift doesn't stick after a tap on a phone.
- **Do** use tabular numbers for dates, counts and stay ranges.

### Don't:
- **Don't** use lime for anything other than current/active state. Tape is post-it yellow.
- **Don't** use grey or blue-black shadows, glows or glassmorphism. Shadows are warm and low.
- **Don't** put a transform or filter on an ancestor of a `<video>`; video entries stay level.
- **Don't** add a fourth typeface, or use Caveat anywhere the Pen on Paper Rule doesn't allow.
- **Don't** add buttons, forms or sections that look like a service site (CTA bars, pricing cards, testimonial blocks). Public interactions serve reading or the established playful touches; private posting and notes controls stay in admin.
- **Don't** apply the tear filter to text; tear the paper layer only.
- **Don't** make the photo credit or the empty reaction icon louder, and don't end the wiggle or the cutout drift. They're faint, and looping, on purpose.
