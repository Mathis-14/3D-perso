#!/usr/bin/env node
/**
 * Build 9:14 (900×1400) portrait card heroes from wide OpenAlpha screenshots.
 * Uses macOS `sips` — no extra dependencies. Re-run after updating source PNGs.
 *
 * Usage: node scripts/generate-openalpha-card-hero.mjs
 */

import { execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC_DIR = path.join(ROOT, 'public/projects/openalpha')
const OUT_DIR = path.join(SRC_DIR, 'cards')

/** @type {Record<string, { source: string; cropW: number; cropH: number; left: number; top?: number }>} */
const RECIPES = {
  'card-hero': {
    source: 'quant-alpha-workspace.png',
    cropW: 694,
    cropH: 1080,
    left: 1020,
    top: 0
  },
  'macro-left': {
    source: 'macro-dashboard.png',
    cropW: 1108,
    cropH: 1718,
    left: 120,
    top: 0
  },
  'landing-center': {
    source: 'landing.png',
    cropW: 1108,
    cropH: 1718,
    left: 950,
    top: 0
  }
}

const TARGET_W = 900
const TARGET_H = 1400

function sips(args) {
  execSync(`sips ${args.map((a) => JSON.stringify(a)).join(' ')}`, {
    stdio: 'inherit'
  })
}

mkdirSync(OUT_DIR, { recursive: true })

for (const [name, recipe] of Object.entries(RECIPES)) {
  const input = path.join(SRC_DIR, recipe.source)
  const cropped = path.join(OUT_DIR, `${name}-crop.png`)
  const output = path.join(OUT_DIR, `${name}.png`)

  sips([
    '--cropOffset',
    String(recipe.top ?? 0),
    String(recipe.left),
    '-c',
    String(recipe.cropH),
    String(recipe.cropW),
    input,
    '--out',
    cropped
  ])

  sips(['-z', String(TARGET_H), String(TARGET_W), cropped, '--out', output])
  console.info(`[card-hero] wrote ${path.relative(ROOT, output)}`)
}

console.info('[card-hero] done — set coverImage to /projects/openalpha/cards/card-hero.png')
