'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import {
  Color,
  FogExp2,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  TorusKnotGeometry
} from 'three'
import { createRenderer } from '@/three/core/Renderer'
import { Button } from '@/components/ui/Button'
import type { Project } from '@/components/projects/projectsData'
import styles from './ProjectScene.module.css'

interface ProjectSceneProps {
  project: Project
}

export function ProjectScene({ project }: ProjectSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = createRenderer(canvas)
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    renderer.setSize(w, h, false)

    const scene = new Scene()
    scene.background = new Color('#0a0a0c')
    scene.fog = new FogExp2('#0a0a0c', 0.06)

    const camera = new PerspectiveCamera(42, w / h, 0.1, 100)
    camera.position.set(0, 0, 8)

    // Placeholder void: a single slow-rotating torus knot lit with the project's
    // accent color, just enough to confirm the route works and feels alive.
    const knot = new Mesh(
      new TorusKnotGeometry(1.4, 0.42, 180, 24),
      new MeshStandardMaterial({
        color: new Color('#1a1a1f'),
        roughness: 0.45,
        metalness: 0.85
      })
    )
    scene.add(knot)

    const accent = new PointLight(new Color(project.accent), 60, 30, 1.6)
    accent.position.set(3, 2.4, 3)
    scene.add(accent)

    const back = new PointLight(new Color('#7090ff'), 8, 22, 1.4)
    back.position.set(-3, -1.6, -3)
    scene.add(back)

    let frameId = 0
    const start = performance.now() * 0.001
    const animate = () => {
      const t = performance.now() * 0.001 - start
      knot.rotation.x = t * 0.18
      knot.rotation.y = t * 0.22
      camera.position.x = Math.sin(t * 0.12) * 0.6
      camera.position.y = Math.cos(t * 0.09) * 0.4
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(animate)
    }
    frameId = window.requestAnimationFrame(animate)

    const onResize = () => {
      const nw = canvas.clientWidth || window.innerWidth
      const nh = canvas.clientHeight || window.innerHeight
      renderer.setSize(nw, nh, false)
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      knot.geometry.dispose()
      ;(knot.material as MeshStandardMaterial).dispose()
      renderer.dispose()
    }
  }, [project.accent])

  return (
    <div className={styles.root}>
      <canvas ref={canvasRef} className={styles.canvas} />

      <header className={styles.topBar}>
        <Button asChild variant="outline" size="sm" className={styles.backButton}>
          <Link href="/">
            <ArrowLeft className="size-3.5" />
            Back to portfolio
          </Link>
        </Button>
        <span className={styles.crumb}>{project.eyebrow}</span>
      </header>

      <footer className={styles.footer}>
        <h1 className={styles.title}>{project.title}</h1>
        <p className={styles.summary}>{project.summary}</p>
        <div className={styles.actions}>
          {project.live && (
            <a className={styles.actionPrimary} href={project.live} target="_blank" rel="noreferrer">
              Open live
            </a>
          )}
          {project.source && (
            <a className={styles.action} href={project.source} target="_blank" rel="noreferrer">
              Source
            </a>
          )}
        </div>
      </footer>
    </div>
  )
}
