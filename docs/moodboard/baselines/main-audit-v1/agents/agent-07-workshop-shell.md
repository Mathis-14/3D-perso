## Feature: Workshop shell & environment assembly
**Score (1-5):** 2
**MANIFEST steps:** step-01 (workshop volume readable: back wall + window glow), step-03 (perimeter architecture for railing reveal), step-04/05 (room holds overload context)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-full.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/environment/WorkshopShell.ts`, `src/three/scenes/environment/createWorkshopEnvironment.ts`, `src/three/scenes/environment/WorkshopFloor.ts`, `src/three/scenes/environment/workshopMaterials.ts`, `src/three/scenes/environment/stageConstants.ts`
**Fix complexity:** L
**Recommendation:** fix
**Notes:**
- `createWorkshopEnvironment` correctly composes shell + floor + props + lighting with tick/dispose wiring; architecture layer is clean — problem is visual read, not module shape.
- Shell geometry is present on paper: 24×20×10 room, back wall, full-tier side walls, dual framed windows at x=±4.2, four ceiling beams, translucent window light shafts (`opacity: 0.04`).
- Idle capture fails step-01 composition acceptance: workshop volume is **not readable**. Back wall/side walls are swallowed by darkness; windows appear as flat grey rectangles with crosshair mullions, not the ref's tall grimy multi-pane industrial windows.
- Floor is the dominant environmental read and it is wrong: capture shows a stark dark checker/tile grid across the entire ground plane. Ref shows a solid dark stone/wood floor with a raised circular dais — no checkerboard. Root cause likely `createFloorMaterial` tile joints (`tileSize 1.75`, `tileJoint` groove) reading as a game-dev grid at camera distance, compounded by underexposure.
- Ref Victorian lab has brick/stone texture, heavy timber posts, workbenches along perimeter, and a cavernous ceiling; implementation is flat `PlaneGeometry` + procedural grain shader — no depth cues, no silhouette variety, no perimeter furniture blocking.
- Ceiling beams exist in code (`beamY = ROOM_HEIGHT - 1.35`) but are invisible in captures — either fog/contrast eats them or wood shader lacks edge lighting to separate from void.
- `createWorkshopEnvironment.ts` does not own fog/IBL (lives in `Stage.ts`); shell audit must be paired with lighting/fog fixes for volume to land.
