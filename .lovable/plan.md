

# Sophisticated Tinder/Badoo-Level UI Overhaul

## Overview

Transform the app's visual design and UX to match international dating app standards (Tinder, Badoo, Bumble). Focus on premium polish, better visual hierarchy, and fixing reported UI bugs.

---

## Part 1: Discovery Page (Home) - Premium Redesign

**Current:** Generic card layout with gradient placeholders and basic stats.
**Target:** Tinder-like home with profile photo backgrounds, glass-morphism cards, and smoother visual flow.

Changes to `src/pages/Discovery.tsx`:
- Replace the "For You" hero card placeholder gradient with the user's own top match photo (or a curated highlight)
- Add glass-morphism overlays (`backdrop-blur-xl bg-white/5`) on stat cards
- Add subtle shimmer/glow animations on the "Start Swiping" CTA
- Match cards in horizontal scroll get larger thumbnails (w-20 h-20) with name overlay
- Add "Top Picks" section showing daily AI-curated profiles
- Improve spacing and typography hierarchy

---

## Part 2: Explore Page - Complete Visual Overhaul

**Current:** Flat lists with tiny cards, text-heavy sections, overall "plain" appearance.
**Target:** Badoo-style discovery grid with large photo cards, visual categories, and premium feel.

Changes to `src/pages/Explore.tsx`:
- Replace horizontal scroll cards with a **2-column masonry-style grid** for "People Nearby" (alternating tall/short cards like Badoo)
- Each card: full photo background, gradient overlay, name/age/distance, online indicator, verified badge
- Interest categories get colorful icon badges instead of plain text pills
- Add a "Featured Profiles" hero carousel at the top (auto-scrolling)
- Add relationship intent filter chips at the top (Casual, Serious, Hookup, etc.)
- Live streams section gets larger cards with host profile photos
- Better empty states with illustrated SVGs instead of plain icons

---

## Part 3: Encounters/Swiping - Tinder-Level Polish

**Current:** Functional but basic. Stack effect works but feels less polished.
**Target:** Smoother card transitions, richer profile info overlay, better stamp animations.

Changes to `src/pages/Encounters.tsx`:
- Add gradient border glow on the active card
- Improve LIKE/NOPE/SUPER LIKE stamp animations (larger, rotated, with spring physics)
- Add a translucent info bar at the bottom of the card showing bio snippet
- Photo indicators get a more Tinder-like thin bar style
- Action buttons get subtle gradient backgrounds and shadow-glow effects
- Card corners more rounded (rounded-3xl)

---

## Part 4: Discovery Settings (Filter Page) - Fix UI Bugs

**Current issues identified:**
1. "Save Preferences" button is `fixed bottom-0` which gets hidden behind BottomNav
2. Incognito Mode toggle works without paywall (no actual premium check)
3. The Advanced section's last item can be obscured

Changes to `src/pages/DiscoverySettings.tsx`:
- Change the save button from `fixed bottom-0` to `fixed bottom-20` (above BottomNav) or make it sticky within scroll
- Add actual premium gate on Incognito Mode: if not Gold+, show upgrade prompt instead of toggling
- Add `pb-32` to the scrollable content to ensure last items aren't hidden
- Add more filter options: Lifestyle filters (smoking, drinking, pets)

---

## Part 5: Settings Page - Fix Block Button Obstruction

Changes to `src/pages/Settings.tsx`:
- Add `pb-24` to the main scrollable container to ensure the Danger Zone section (Delete Account, Sign Out) and Blocked Users are fully visible above BottomNav

---

## Part 6: Global CSS Polish

Changes to `src/index.css`:
- Add glass-morphism utility classes
- Add card hover/press states with subtle scale transforms
- Improve the swipe card shadow depth
- Add shimmer animation keyframes for premium elements
- Refine the color scheme: slightly warmer purples, more vibrant gradients

---

## Part 7: Branding Consistency

Update remaining "LinkUp" references across auth pages:
- `src/pages/Login.tsx`
- `src/pages/Signup.tsx`
- `src/pages/ForgotPassword.tsx`
- `src/components/Logo.tsx`

All should display "Meet&Fvck" consistently.

---

## Files Modified

| File | Changes |
|------|---------|
| `src/pages/Discovery.tsx` | Premium redesign with glass cards, top picks |
| `src/pages/Explore.tsx` | Masonry grid, featured carousel, intent filters |
| `src/pages/Encounters.tsx` | Better stamps, card glow, info bar |
| `src/pages/DiscoverySettings.tsx` | Fix save button position, premium gate, padding |
| `src/pages/Settings.tsx` | Fix bottom padding for BottomNav |
| `src/index.css` | Glass-morphism, shimmer, refined colors |
| `src/pages/Login.tsx` | Branding update |
| `src/pages/Signup.tsx` | Branding update |
| `src/pages/ForgotPassword.tsx` | Branding update |
| `src/components/Logo.tsx` | Branding update |

## Implementation Order
1. Global CSS polish (foundation for everything else)
2. Discovery page redesign
3. Explore page overhaul
4. Encounters polish
5. Filter page & Settings fixes
6. Branding consistency

