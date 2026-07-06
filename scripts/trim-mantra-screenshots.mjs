#!/usr/bin/env node
/**
 * Trim empty margin from Mantra showcase PNGs.
 * Uses macOS sips with per-file top/bottom trims tuned for README screenshots.
 *
 * Usage: node scripts/trim-mantra-screenshots.mjs
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const SCREENS = join(ROOT, 'public', 'projects', 'mantra', 'screens')
const SIPS = '/usr/bin/sips'

/**
 * Pixels removed from top and bottom of the current file.
 * Full width is always kept. Showcase tabs must show the full UI (log panel, phone row).
 */
const CROP_TRIM = {
  'landing.png': { trimTop: 0, trimBottom: 0, targetHeight: 1800 },
  'playtest-carousel.png': { trimTop: 0, trimBottom: 0, targetHeight: 1800 },
  'variants.png': { trimTop: 0, trimBottom: 0, targetHeight: 1800 },
  'ad-creatives.png': { trimTop: 0, trimBottom: 0, targetHeight: 1800 },
  'dashboard.png': { trimTop: 0, trimBottom: 0, targetHeight: 1800 }
}

async function getSize(path) {
  const { stdout } = await execFileAsync(SIPS, ['-g', 'pixelWidth', '-g', 'pixelHeight', path])
  const w = Number(stdout.match(/pixelWidth: (\d+)/)?.[1])
  const h = Number(stdout.match(/pixelHeight: (\d+)/)?.[1])
  return { w, h }
}

async function cropRegion(path, cropH, cropW, offsetY) {
  const tmp = `${path}.tmp.png`
  await execFileAsync(SIPS, [
    '-c',
    String(cropH),
    String(cropW),
    '--cropOffset',
    '0',
    String(offsetY),
    path,
    '--out',
    tmp
  ])
  const buf = await readFile(tmp)
  await writeFile(path, buf)
  await execFileAsync('rm', [tmp])
}

async function main() {
  const files = await readdir(SCREENS)
  const trimmed = []

  for (const name of files.filter((f) => f.endsWith('.png'))) {
    const path = join(SCREENS, name)
    const { w, h } = await getSize(path)
    const rule = CROP_TRIM[name]
    if (!rule) {
      console.info('skip', name, '(no crop rule)')
      continue
    }

    const { trimTop, trimBottom, targetHeight } = rule
    const cropH = Math.min(targetHeight, h - trimTop - trimBottom)
    const offsetY = trimTop

    if (cropH >= h - 8 && trimTop === 0 && trimBottom === 0) {
      console.info('skip', name, `(h=${h}, already ${cropH}px)`)
      continue
    }

    if (cropH <= 0 || cropH > h) {
      console.warn('skip', name, `(invalid crop h=${h} trimTop=${trimTop} trimBottom=${trimBottom})`)
      continue
    }

    if (cropH === h && offsetY === 0) {
      console.info('skip', name, `(h=${h}, no change)`)
      continue
    }

    await cropRegion(path, cropH, w, offsetY)
    trimmed.push({
      name,
      from: h,
      to: cropH,
      width: w,
      trimTop,
      trimBottom,
      offsetY
    })
    console.info('trimmed', name, `${w}x${h} → ${w}x${cropH}`, `(top=${trimTop}, bottom=${trimBottom})`)
  }

  const manifestPath = join(ROOT, 'public', 'projects', 'mantra', 'manifest.json')
  try {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    manifest.trimmedAt = new Date().toISOString()
    manifest.trimmed = trimmed
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  } catch {
    // manifest optional if sync not run yet
  }

  if (trimmed.length === 0) {
    console.info('No files trimmed — update mantraContent.ts imageHeight if dimensions already match.')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
