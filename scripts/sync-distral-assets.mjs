#!/usr/bin/env node
/**
 * Sync curated Distral assets from Hackathon-Mistral-Distral into public/distral/.
 * Heavy scene PNGs/GIFs land in public/distral/scenes/ (gitignored).
 * Fonts, brand SVGs, and icons stay tracked.
 *
 * Usage: node scripts/sync-distral-assets.mjs
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT = join(ROOT, 'public', 'distral')
const REPO = 'Mathis-14/Hackathon-Mistral-Distral'
const REF = 'main'

/** @type {{ repoPath: string; localPath: string }[]} */
const ASSETS = [
  { repoPath: 'Distral_AI/public/VCR_OSD_MONO_1.001.ttf', localPath: 'VCR_OSD_MONO_1.001.ttf' },
  { repoPath: 'Distral_AI/public/windows_xp.png', localPath: 'scenes/windows_xp.png' },
  { repoPath: 'Distral_AI/public/kitchen.png', localPath: 'scenes/kitchen.png' },
  { repoPath: 'Distral_AI/public/city.png', localPath: 'scenes/city.png' },
  { repoPath: 'Distral_AI/public/school.png', localPath: 'scenes/school.png' },
  { repoPath: 'Distral_AI/public/grandma.png', localPath: 'scenes/grandma.png' },
  { repoPath: 'Distral_AI/public/student.png', localPath: 'scenes/student.png' },
  { repoPath: 'Distral_AI/public/flower.png', localPath: 'scenes/flower.png' },
  { repoPath: 'Distral_AI/public/Distral.png', localPath: 'scenes/distral-ui.png' },
  { repoPath: 'Distral_AI/public/distral-brand-assets/d/d-orange.svg', localPath: 'brand/d-orange.svg' },
  { repoPath: 'Distral_AI/public/distral-brand-assets/d-boxed/d-boxed-orange.svg', localPath: 'brand/d-boxed-orange.svg' }
]

async function ghRaw(path) {
  const url = `https://raw.githubusercontent.com/${REPO}/${REF}/${path}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed ${url}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

async function main() {
  const manifest = {
    syncedAt: new Date().toISOString(),
    source: `https://github.com/${REPO}`,
    files: []
  }

  for (const { repoPath, localPath } of ASSETS) {
    const dest = join(OUT, localPath)
    await mkdir(dirname(dest), { recursive: true })
    const buf = await ghRaw(repoPath)
    await writeFile(dest, buf)
    manifest.files.push({ repoPath, localPath, bytes: buf.length })
    console.info('synced', localPath)
  }

  await writeFile(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.info('manifest written to public/distral/manifest.json')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
