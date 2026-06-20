# DESIGNER-A — props-v2 tuning card

**Frame:** step-01 idle  
**Path:** B — merged geometry + iron bands

## Crate module

- Hero: 6 meshes, multi-material `[wood, iron]`
- Depth: 1× `InstancedMesh` merged slat geom (12 full / 4 lite)
- Iron: `#2a2420`, metalness **0.72**, roughness **0.48**

## Clutter

- Floor papers: **6** drifts z **1.2–2.4**, |x| **2.8–4.6**
- Ropes: **3** (LL foreground, LR depth, crate-06 anchor)
- Bench: top + 4 legs at **(-4.0, 1.6)**

## Walls

- Back + side: `createBrickWallMaterial` + stone-slab maps repeat **(4, 4)**
- Beams: hold wood `#44382e`

## Score target

Composite **≥ 4.0/5** vs `generated-image-1.jpg`
