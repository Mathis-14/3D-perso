#!/usr/bin/env node
/**
 * Sync Anthropic × Voodoo assets from GitHub into public/projects/anthropic-voodoo/.
 * Self-contained HTML playables from slides/public/ (tracked for Vercel deploy).
 *
 * Usage: node scripts/sync-anthropic-voodoo-assets.mjs
 */

import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { patchCastleClashersMusic } from './patch-anthropic-voodoo-playables.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, '..', 'public', 'projects', 'anthropic-voodoo')
const REPO = 'eliottvalette/Anthropic-Voodoo-Hackathon'
const REF = 'main'

/** @type {{ repoPath: string; localPath: string }[]} */
const PLAYABLES = [
  { repoPath: 'slides/public/castle_clashers.html', localPath: 'playables/castle_clashers.html' },
  { repoPath: 'slides/public/playable.html', localPath: 'playables/playable.html' },
  {
    repoPath: 'slides/public/airplane-evolution.html',
    localPath: 'playables/airplane-evolution.html'
  }
]

/** @type {{ repoPath: string; localPath: string }[]} */
const SCENES = [
  { repoPath: 'ui/public/logo.png', localPath: 'brand/icon.png' },
  {
    repoPath: 'ressources/Castle Clashers/Assets/inside.png',
    localPath: 'scenes/castle-inside.png'
  },
  {
    repoPath: 'ui/public/demo-fixtures/blockblast/finals/game_grid_8x8.png',
    localPath: 'scenes/blockblast-grid.png'
  }
]

const LOCAL_BRAND = [
  { from: 'anthropic-wordmark.svg', to: 'brand/anthropic-wordmark.svg' },
  { from: 'voodoo-wordmark.svg', to: 'brand/voodoo-wordmark.svg' }
]

async function ghRaw(path) {
  const url = `https://raw.githubusercontent.com/${REPO}/${REF}/${encodeURI(path)}`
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

  for (const asset of [...PLAYABLES, ...SCENES]) {
    const dest = join(OUT, asset.localPath)
    await mkdir(dirname(dest), { recursive: true })
    const buf = await ghRaw(asset.repoPath)
    let out = buf
    if (asset.localPath === 'playables/castle_clashers.html') {
      const { html } = await patchCastleClashersMusic(buf.toString('utf8'))
      out = Buffer.from(html, 'utf8')
      console.info('patched music off', asset.localPath)
    }
    await writeFile(dest, out)
    manifest.files.push({ ...asset, bytes: out.length, source: 'github' })
    console.info('synced', asset.localPath)
  }

  for (const { from, to } of LOCAL_BRAND) {
    const src = join(OUT, from)
    const dest = join(OUT, to)
    await mkdir(dirname(dest), { recursive: true })
    try {
      await copyFile(src, dest)
      manifest.files.push({ repoPath: `(local) ${from}`, localPath: to, source: 'local' })
      console.info('copied local', to)
    } catch {
      console.warn('skip local brand (missing):', from)
    }
  }

  await writeFile(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.info('manifest written')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
