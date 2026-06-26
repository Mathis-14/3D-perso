/**
 * Run capture.mjs against three git checkpoints via worktrees + dev servers.
 *
 * Prerequisites: npm install, playwright browsers installed.
 * Usage: node docs/moodboard/baselines/main-audit-v1/run-checkpoints.mjs
 *
 * Spawns ephemeral dev servers on ports 3025–3027 (worktree checkpoints only).
 * By default leaves them running — does not touch the owner's dev server on
 * other ports (e.g. 3004). Opt-in cleanup: KILL_SPAWNED_DEV=1
 */
import { spawn } from 'node:child_process'
import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '../../../..')
const WORKTREE_BASE = path.resolve(REPO_ROOT, '..', '3D-perso-audit-worktrees')

const CHECKPOINTS = [
  { id: 'head-post-hotfix', ref: null, port: 3025, useCurrent: true },
  { id: 'pre-pr15-batch', ref: '852715d', port: 3026, useCurrent: false },
  { id: 'post-b3-golden', ref: '4f7df85', port: 3027, useCurrent: false }
]

const KILL_SPAWNED_DEV = process.env.KILL_SPAWNED_DEV === '1'

function stopSpawnedDev(child, port) {
  if (!KILL_SPAWNED_DEV) {
    console.log(`Leaving spawned dev server on port ${port} running (pid ${child.pid})`)
    return
  }
  child.kill('SIGTERM')
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', shell: false, ...opts })
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exit ${code}`))))
  })
}

function runCapture(port, checkpoint) {
  return run('node', [path.join(__dirname, 'capture.mjs')], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      FIDELITY_URL: `http://localhost:${port}`,
      CHECKPOINT: checkpoint
    }
  })
}

async function ensureWorktree(ref, dir) {
  await mkdir(WORKTREE_BASE, { recursive: true })
  try {
    await run('git', ['worktree', 'add', '--detach', dir, ref], { cwd: REPO_ROOT })
  } catch {
    console.log(`worktree ${dir} may already exist — continuing`)
  }
}

async function startDev(cwd, port) {
  const child = spawn('npm', ['run', 'dev', '--', '-p', String(port)], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env
  })
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`dev server timeout port ${port}`)), 120000)
    const onData = (chunk) => {
      const text = chunk.toString()
      if (text.includes('Ready') || text.includes(`localhost:${port}`)) {
        clearTimeout(timeout)
        child.stdout?.off('data', onData)
        child.stderr?.off('data', onData)
        resolve()
      }
    }
    child.stdout?.on('data', onData)
    child.stderr?.on('data', onData)
    child.on('error', reject)
  })
  return child
}

async function main() {
  const devProcesses = []

  try {
    for (const cp of CHECKPOINTS) {
      let cwd = REPO_ROOT
      if (!cp.useCurrent) {
        cwd = path.join(WORKTREE_BASE, cp.id)
        await ensureWorktree(cp.ref, cwd)
        await run('npm', ['install'], { cwd }).catch(() => {})
      }

      console.log(`\n=== checkpoint ${cp.id} port ${cp.port} ===\n`)
      const dev = await startDev(cwd, cp.port)
      devProcesses.push(dev)
      await new Promise((r) => setTimeout(r, 4000))
      await runCapture(cp.port, cp.id)
      stopSpawnedDev(dev, cp.port)
      if (KILL_SPAWNED_DEV) {
        await new Promise((r) => setTimeout(r, 2000))
      }
    }
  } finally {
    if (KILL_SPAWNED_DEV) {
      for (const p of devProcesses) {
        try {
          p.kill('SIGTERM')
        } catch {}
      }
    } else if (devProcesses.length > 0) {
      const ports = CHECKPOINTS.map((cp) => cp.port).join(', ')
      console.log(
        `\nSpawned dev servers still running on ports ${ports}. Stop with KILL_SPAWNED_DEV=1 or kill PIDs manually.`
      )
    }
  }

  console.log('\nAll checkpoint captures complete.')
}

main().catch(async (err) => {
  console.error(err)
  process.exit(1)
})
