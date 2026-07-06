#!/usr/bin/env node
/**
 * Sync curated Mantra assets from Mathis-14/mantra-raise-hackathon into public/projects/mantra/.
 *
 * Usage: node scripts/sync-mantra-assets.mjs
 */

import { execFile } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT = join(ROOT, 'public', 'projects', 'mantra')
const REPO = 'Mathis-14/mantra-raise-hackathon'
const REF = 'main'

/** @type {{ repoPath: string; localPath: string }[]} */
const ASSETS = [
  { repoPath: 'docs/screenshots/landing.png', localPath: 'screens/landing.png' },
  { repoPath: 'docs/screenshots/playtest-carousel.png', localPath: 'screens/playtest-carousel.png' },
  { repoPath: 'docs/screenshots/variants.png', localPath: 'screens/variants.png' },
  { repoPath: 'docs/screenshots/ad-creatives.png', localPath: 'screens/ad-creatives.png' },
  { repoPath: 'docs/screenshots/dashboard.png', localPath: 'screens/dashboard.png' }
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

  await execFileAsync('node', [join(ROOT, 'scripts', 'trim-mantra-screenshots.mjs')], {
    cwd: ROOT
  })
  await execFileAsync('node', [join(ROOT, 'scripts', 'reprocess-mantra-card-portrait.mjs')], {
    cwd: ROOT
  })

  manifest.postProcess = ['trim-mantra-screenshots.mjs', 'reprocess-mantra-card-portrait.mjs']
  manifest.files.push({
    repoPath: 'docs/screenshots/landing.png',
    localPath: 'cards/card-hero.png',
    note: '9:14 portrait crop for fan card'
  })

  await writeFile(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.info('manifest written to public/projects/mantra/manifest.json')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
