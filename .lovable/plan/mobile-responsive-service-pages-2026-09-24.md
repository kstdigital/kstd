# Mobile-responsive service pages

## Scope
Improve the shared layout used by Maritime, Logistics, Oil & Gas, and Construction without changing their content or desktop visual identity.

## Changes
- Recompose the service hero for narrow screens with safe title sizing, readable spacing, and a compact facts grid.
- Make the editorial image, featured-service rows, capability cards, related links, and closing action area scale cleanly from small phones through tablets.
- Prevent long service names, contact details, and buttons from clipping or forcing horizontal scrolling.
- Preserve the existing premium blue editorial style and reuse the same shared layout across all four pages.

## Verification
- Check all four pages at a mobile viewport for horizontal overflow, text clipping, image framing, and usable actions.
- Confirm the current build remains error-free.

## Technical details
- Update only the shared service-page presentation component unless testing identifies a shared-header issue.
- Use existing design tokens and responsive utility classes; no copy, data, or business-logic changes.
