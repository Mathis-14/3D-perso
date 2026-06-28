#!/usr/bin/env node
/**
 * Sync CVI plot PNGs from vol-surface-cvi into public/projects/cvi/.
 * Plot art lands in public/projects/cvi/plots/ (tracked for Vercel deploy).
 * Icons stay tracked under public/projects/cvi/icons/.
 *
 * Usage: node scripts/sync-cvi-assets.mjs
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT = join(ROOT, 'public', 'projects', 'cvi')
const REPO = 'Mathis-14/vol-surface-cvi'
const REF = 'main'

/** @type {{ repoPath: string; localPath: string }[]} */
const ASSETS = [
  { repoPath: 'docs/images/btc_surface_3d.png', localPath: 'plots/btc_surface_3d.png' },
  { repoPath: 'docs/images/btc_vol_fit.png', localPath: 'plots/btc_vol_fit.png' },
  { repoPath: 'docs/images/btc_total_variance.png', localPath: 'plots/btc_total_variance.png' },
  { repoPath: 'docs/images/btc_spline_shape.png', localPath: 'plots/btc_spline_shape.png' },
  { repoPath: 'docs/images/btc_pdf.png', localPath: 'plots/btc_pdf.png' },
  { repoPath: 'docs/images/btc_shape_function.png', localPath: 'plots/btc_shape_function.png' }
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
  console.info('manifest written to public/projects/cvi/manifest.json')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
