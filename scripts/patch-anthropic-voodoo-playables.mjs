#!/usr/bin/env node
/**
 * Portfolio patches for synced Anthropic × Voodoo playables.
 * Strips background music from Castle Clashers; SFX remain.
 *
 * Usage: node scripts/patch-anthropic-voodoo-playables.mjs
 */

import { readFile, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const CASTLE = join(__dirname, '..', 'public', 'projects', 'anthropic-voodoo', 'playables', 'castle_clashers.html')

const NOOP_MUSIC = `<script>
      // Music disabled for portfolio embed — SFX only.
      (function () {
        window.startMusic = function () {};
        window.stopMusic = function () {};
        window.setMusicVolume = function () {};
      })();
    </script>`

const MUSIC_OVERRIDE = /<script>\s*\/\/ Override the synth-bassline startMusic\/stopMusic[\s\S]*?<\/script>/
const PROCEDURAL_START = /function startMusic\(\) \{\s*const ctx = _initAudio\(\);[\s\S]*?_scheduleNextMusicNote\(\);\s*\}/

export async function patchCastleClashersMusic(html) {
  if (html.includes('Music disabled for portfolio embed')) {
    return { html, changed: false }
  }

  let next = html.replace(MUSIC_OVERRIDE, NOOP_MUSIC)
  if (next === html) {
    throw new Error('castle_clashers.html: music override block not found')
  }

  const patched = next.replace(
    PROCEDURAL_START,
    'function startMusic() { /* music disabled — SFX only */ }'
  )
  if (patched === next) {
    throw new Error('castle_clashers.html: procedural startMusic block not found')
  }

  return { html: patched, changed: true }
}

async function main() {
  const raw = await readFile(CASTLE, 'utf8')
  const { html, changed } = await patchCastleClashersMusic(raw)
  if (!changed) {
    console.info('castle_clashers.html already patched')
    return
  }
  await writeFile(CASTLE, html)
  console.info('patched castle_clashers.html (music removed, SFX kept)')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
