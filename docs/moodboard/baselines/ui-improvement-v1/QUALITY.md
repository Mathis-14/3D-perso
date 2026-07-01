# ui-improvement-v1 — Quality

**Verdict:** SHIP

- Layer discipline preserved (WebGL boot in `src/three`, interaction in components)
- Reduced motion: slower hold tick; no forced orb scale animation beyond CSS (disabled under `prefers-reduced-motion`)
- Lite tier: immediate `hero:assets-ready`
- No new dependencies
- Coil no-touch honored
