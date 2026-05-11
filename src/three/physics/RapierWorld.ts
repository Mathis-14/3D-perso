// Rapier WASM wrapper. The whole module is dynamically imported so the wasm
// binary lives off the critical path; callers `await initRapier()` once before
// constructing a world.
import type { Vector3 as ThreeVector3, Euler, Quaternion as ThreeQuat } from 'three'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RapierModule = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Body = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type World = any

let _rapier: RapierModule | null = null
let _pending: Promise<RapierModule> | null = null

export async function initRapier(): Promise<RapierModule> {
  if (_rapier) return _rapier
  if (_pending) return _pending
  _pending = (async () => {
    const mod = await import('@dimforge/rapier3d-compat')
    await mod.init()
    _rapier = mod
    return mod
  })()
  return _pending
}

export type ColliderShape =
  | { kind: 'capsule'; halfHeight: number; radius: number }
  | { kind: 'cuboid'; hx: number; hy: number; hz: number }
  | { kind: 'cylinder'; radius: number; halfHeight: number }

export interface BodyOptions {
  shape: ColliderShape
  position: ThreeVector3
  rotation: Euler
  restitution?: number
  friction?: number
  density?: number
  /** principal axis of capsule/cylinder; rotation applied around y to align. */
  capsuleAxis?: 'y' | 'x' | 'z'
}

export interface PhysicsBody {
  body: Body
  syncMesh: (pos: ThreeVector3, quat: ThreeQuat) => void
  setLinvel: (x: number, y: number, z: number) => void
  setAngvel: (x: number, y: number, z: number) => void
  resetTo: (pos: ThreeVector3, rot: Euler) => void
  sleep: () => void
  wake: () => void
}

export interface PhysicsWorld {
  step: (dt: number) => void
  addBody: (opts: BodyOptions) => PhysicsBody
  addGround: (y: number) => void
  reset: () => void
  dispose: () => void
}

const FIXED_DT = 1 / 60

export function createPhysicsWorld(rapier: RapierModule): PhysicsWorld {
  const gravity = { x: 0, y: -14, z: 0 }
  const world: World = new rapier.World(gravity)
  world.timestep = FIXED_DT
  const bodies: { ref: PhysicsBody; restPos: { x: number; y: number; z: number }; restRot: { x: number; y: number; z: number; w: number } }[] = []
  let accumulator = 0

  const step = (dt: number) => {
    accumulator += Math.min(dt, 0.05)
    while (accumulator >= FIXED_DT) {
      world.step()
      accumulator -= FIXED_DT
    }
  }

  const addGround = (y: number) => {
    const body = world.createRigidBody(rapier.RigidBodyDesc.fixed().setTranslation(0, y - 0.5, 0))
    const collider = rapier.ColliderDesc.cuboid(40, 0.5, 40).setRestitution(0.3).setFriction(0.6)
    world.createCollider(collider, body)
  }

  const addBody = (opts: BodyOptions): PhysicsBody => {
    const { shape, position, rotation } = opts
    const restitution = opts.restitution ?? 0.3
    const friction = opts.friction ?? 0.6
    const density = opts.density ?? 1.0

    // Convert Euler to quaternion (Rapier wants {x,y,z,w}).
    const q = eulerToQuat(rotation.x, rotation.y, rotation.z)

    const bodyDesc = rapier.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
      .setCanSleep(true)
      .setLinearDamping(0.05)
      .setAngularDamping(0.1)
    const body: Body = world.createRigidBody(bodyDesc)

    let colliderDesc
    switch (shape.kind) {
      case 'capsule':
        colliderDesc = rapier.ColliderDesc.capsule(shape.halfHeight, shape.radius)
        break
      case 'cylinder':
        colliderDesc = rapier.ColliderDesc.cylinder(shape.halfHeight, shape.radius)
        break
      case 'cuboid':
        colliderDesc = rapier.ColliderDesc.cuboid(shape.hx, shape.hy, shape.hz)
        break
    }
    colliderDesc.setRestitution(restitution).setFriction(friction).setDensity(density)
    world.createCollider(colliderDesc, body)

    // Sleep immediately so the chunk does not fall before detonation.
    body.sleep()

    const physicsBody: PhysicsBody = {
      body,
      syncMesh: (pos, quat) => {
        const t = body.translation()
        const r = body.rotation()
        pos.set(t.x, t.y, t.z)
        quat.set(r.x, r.y, r.z, r.w)
      },
      setLinvel: (x, y, z) => {
        body.setLinvel({ x, y, z }, true)
      },
      setAngvel: (x, y, z) => {
        body.setAngvel({ x, y, z }, true)
      },
      resetTo: (pos, rot) => {
        const qq = eulerToQuat(rot.x, rot.y, rot.z)
        body.setTranslation({ x: pos.x, y: pos.y, z: pos.z }, true)
        body.setRotation({ x: qq.x, y: qq.y, z: qq.z, w: qq.w }, true)
        body.setLinvel({ x: 0, y: 0, z: 0 }, true)
        body.setAngvel({ x: 0, y: 0, z: 0 }, true)
        body.sleep()
      },
      sleep: () => body.sleep(),
      wake: () => body.wakeUp()
    }

    bodies.push({ ref: physicsBody, restPos: { x: position.x, y: position.y, z: position.z }, restRot: q })
    return physicsBody
  }

  const reset = () => {
    for (const entry of bodies) {
      const b = entry.ref.body
      b.setTranslation(entry.restPos, true)
      b.setRotation(entry.restRot, true)
      b.setLinvel({ x: 0, y: 0, z: 0 }, true)
      b.setAngvel({ x: 0, y: 0, z: 0 }, true)
      b.sleep()
    }
    accumulator = 0
  }

  const dispose = () => {
    world.free?.()
  }

  return { step, addBody, addGround, reset, dispose }
}

function eulerToQuat(x: number, y: number, z: number) {
  // ZYX order matches three.js default 'XYZ' Euler convention.
  const c1 = Math.cos(x / 2)
  const c2 = Math.cos(y / 2)
  const c3 = Math.cos(z / 2)
  const s1 = Math.sin(x / 2)
  const s2 = Math.sin(y / 2)
  const s3 = Math.sin(z / 2)
  return {
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 + s1 * s2 * c3,
    w: c1 * c2 * c3 - s1 * s2 * s3
  }
}
