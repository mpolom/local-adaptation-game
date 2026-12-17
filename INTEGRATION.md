# Impact example card styling, LCAT pages 26–30

This is a CSS-only update to the current circular Impact Wheel. It does not replace the climate risk cards, modify note data, or affect the connection arrows.

## Install
1. Add `ImpactExampleCards.css` to `src/`.
2. In `src/ImpactWheel.tsx`, after `import './ImpactWheel.css';`, add:

```tsx
import './ImpactExampleCards.css';
```

3. Find the note button inside `resolved.map(n => ...)` and ensure its existing className includes `iw-${n.kind}`:

```tsx
className={`iw-note iw-${n.kind} ${linkMode ? 'iw-connect' : ''} ${source === n.id ? 'iw-source' : ''} ${active === n.id ? 'iw-active' : ''}`}
```

Keep the existing `style`, pointer handlers, click handlers and `{n.text}` unchanged. If you previously installed `ImpactCards.css`, remove that import so its styling does not conflict.

## Design
- Physical impact cards: pale yellow, as on page 27.
- Social impact cards: pale green, following page 28.
- Personal impact and vulnerability cards: pale lavender, following pages 29–30.
- Flat rectangular card, small category heading, bold main text, minimal decoration.

The original examples are category cards with headings and bullet lists. Current wheel notes are free-text entries, so the content is shown as a bold heading. A later enhancement can support an optional card title and bullet list, plus a searchable library of the guide's examples.

## Verify
Add notes to all three categories, drag each across sectors, and confirm the colour/heading updates. Add two connections and confirm the arrows still follow both cards. Refresh to check saved positions and links.

## Limitations
- Icons are simple Unicode approximations, not the guide's original illustrations.
- Dense wheels may need a zoom control or collision avoidance.
- No new dependencies are required.
