# Local Adaptation Workshop Studio

React + TypeScript prototype for a shared-screen facilitator, based on *Local-Adaptation-Workshop-Guide.pdf* (activities on pages 5–18, printable resources on pages 21–45).

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually http://localhost:5173).

## Included

- Workshop dashboard and session metadata
- Guided climate risk selection and local-context questions
- Three-area impact board with editable notes
- Impact interconnections and reflections
- Adaptation sorting board with 24 selected example actions, priority, achievability, responsibilities, next steps and links to impacts
- Browser autosave, JSON import/export and reset

## Deliberate limitations of this first prototype

- Shared-screen single facilitator only. No live collaboration or server.
- The impact wheel is a responsive three-area board rather than the final circular drag-and-drop design.
- Sorting uses category dropdowns, not drag-and-drop.
- Action library is a representative subset of the guide, not a full transcription of all cards/descriptions.
- Priority scale 1–5 is an optional prototype convention, not a score prescribed by the guide.
- JSON import is intended for trusted session files; validate thoroughly before production deployment.
- Browser storage is per browser/device; export backups before clearing site data.

## Next iteration

Build a true circular impact canvas with direct note positioning and visual links; implement card drag-and-drop, complete action library and printable workshop summary.
