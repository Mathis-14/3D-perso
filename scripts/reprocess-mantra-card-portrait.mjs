#!/usr/bin/env node
/**
 * Build 9:14 fan card hero from trimmed Mantra landing screenshot.
 *
 * Usage: node scripts/reprocess-mantra-card-portrait.mjs
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const INPUT = join(ROOT, 'public', 'projects', 'mantra', 'screens', 'landing.png')
const OUTPUT = join(ROOT, 'public', 'projects', 'mantra', 'cards', 'card-hero.png')

const TARGET_W = 900
const TARGET_H = 1400
const CROP_W = 900
const CROP_H = 1400

async function getSize(path) {
  const { stdout } = await execFileAsync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', path])
  const w = Number(stdout.match(/pixelWidth: (\d+)/)?.[1])
  const h = Number(stdout.match(/pixelHeight: (\d+)/)?.[1])
  return { w, h }
}

async function main() {
  await mkdir(dirname(OUTPUT), { recursive: true })
  const { w, h } = await getSize(INPUT)
  const offsetX = Math.max(0, Math.round((w - CROP_W) / 2))
  const offsetY = Math.max(0, Math.round(h * 0.06))

  const cropped = join(ROOT, 'public', 'projects', 'mantra', 'cards', '.card-crop.tmp.png')
  await execFileAsync('sips', [
    '-c',
    String(Math.min(CROP_H, h)),
    String(Math.min(CROP_W, w)),
    '--cropOffset',
    String(offsetY),
    String(offsetX),
    INPUT,
    '--out',
    cropped
  ])

  await execFileAsync('sips', [
    '-z',
    String(TARGET_H),
    String(TARGET_W),
    cropped,
    '--out',
    OUTPUT
  ])

  await execFileAsync('rm', [cropped])

  const { w: ow, h: oh } = await getSize(OUTPUT)
  console.info('card-hero', `${ow}x${oh}`, '→', OUTPUT)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
