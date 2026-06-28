#!/usr/bin/env node
/**
 * Sync curated OpenAlpha assets from Mathis-14/openalpha into public/projects/openalpha/.
 * Screenshots land in public/projects/openalpha/screens/ (tracked for Vercel deploy).
 * Brand SVGs and icons stay tracked.
 *
 * Usage: node scripts/sync-openalpha-assets.mjs
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT = join(ROOT, 'public', 'projects', 'openalpha')
const REPO = 'Mathis-14/openalpha'
const REF = 'main'

/** @type {{ repoPath: string; localPath: string }[]} */
const ASSETS = [
  { repoPath: 'README.assets/landing.png', localPath: 'screens/landing.png' },
  { repoPath: 'README.assets/stock-dashboard.png', localPath: 'screens/stock-dashboard.png' },
  { repoPath: 'README.assets/macro-dashboard.png', localPath: 'screens/macro-dashboard.png' },
  { repoPath: 'README.assets/get-the-data.png', localPath: 'screens/get-the-data.png' },
  { repoPath: 'README.assets/quant-alpha-workspace.png', localPath: 'screens/quant-alpha-workspace.png' },
  { repoPath: 'README.assets/openalpha-logo.svg', localPath: 'brand/openalpha-logo.svg' },
  { repoPath: 'frontend/public/openalpha_logo_light.svg', localPath: 'brand/openalpha-logo-light.svg' },
  { repoPath: 'frontend/public/quant_alpha_logo_v5.svg', localPath: 'brand/quant-alpha-logo.svg' },
  { repoPath: 'frontend/public/globe.svg', localPath: 'icons/globe.svg' },
  { repoPath: 'frontend/public/file.svg', localPath: 'icons/file.svg' },
  { repoPath: 'frontend/public/window.svg', localPath: 'icons/window.svg' },
  { repoPath: 'frontend/public/bitcoin_logo.svg', localPath: 'icons/bitcoin.svg' },
  { repoPath: 'frontend/public/gold.svg', localPath: 'icons/gold.svg' },
  { repoPath: 'frontend/public/ethereum_logo.svg', localPath: 'icons/ethereum.svg' }
]

async function ghRaw(path) {
  const url = `https://raw.githubusercontent.com/${REPO}/${REF}/${encodeURI(path).replace(/%2F/g, '/')}`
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
  console.info('manifest written to public/projects/openalpha/manifest.json')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
