import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshPhysicalMaterial,
  Points,
  PointsMaterial,
  Scene,
  TorusKnotGeometry
} from 'three'

export interface HeroScene {
  scene: Scene
  field: Points
  fieldPositions: BufferAttribute
  core: Mesh
  lattice: Group
  dispose: () => void
}

const particleCount = 900

export function createHeroScene(): HeroScene {
  const scene = new Scene()
  scene.fog = null

  const ambientLight = new AmbientLight(0x9fb7ff, 0.7)
  const keyLight = new DirectionalLight(0xffffff, 3)
  const rimLight = new DirectionalLight(0x38c6ff, 2.4)
  keyLight.position.set(4, 6, 7)
  rimLight.position.set(-5, 2, -4)
  scene.add(ambientLight, keyLight, rimLight)

  const coreGeometry = new TorusKnotGeometry(1.72, 0.3, 160, 18, 2, 3)
  const coreMaterial = new MeshPhysicalMaterial({
    color: new Color('#eaf7ff'),
    emissive: new Color('#0f8bbd'),
    emissiveIntensity: 0.22,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 0.75,
    clearcoatRoughness: 0.2
  })
  const core = new Mesh(coreGeometry, coreMaterial)
  core.position.set(2.1, 0.16, 0)
  scene.add(core)

  const lattice = createLattice()
  lattice.position.set(2.1, 0.16, 0)
  scene.add(lattice)

  const fieldGeometry = new BufferGeometry()
  const positions = createParticlePositions()
  const colors = createParticleColors()
  const fieldPositionAttribute = new Float32BufferAttribute(positions, 3)
  fieldPositionAttribute.setUsage(DynamicDrawUsage)
  fieldGeometry.setAttribute('position', fieldPositionAttribute)
  fieldGeometry.setAttribute('color', new Float32BufferAttribute(colors, 3))

  const fieldMaterial = new PointsMaterial({
    size: 0.025,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.74,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const field = new Points(fieldGeometry, fieldMaterial)
  scene.add(field)

  return {
    scene,
    field,
    fieldPositions: fieldPositionAttribute,
    core,
    lattice,
    dispose: () => {
      coreGeometry.dispose()
      coreMaterial.dispose()
      fieldGeometry.dispose()
      fieldMaterial.dispose()
      lattice.traverse((object) => {
        if (object instanceof Line) {
          object.geometry.dispose()
          object.material.dispose()
        }
      })
    }
  }
}

function createParticlePositions() {
  const positions: number[] = []

  for (let index = 0; index < particleCount; index += 1) {
    const radius = 3.5 + Math.random() * 6.8
    const angle = index * 0.24
    const layer = (index % 9) - 4
    positions.push(
      Math.cos(angle) * radius,
      layer * 0.36 + (Math.random() - 0.5) * 0.28,
      Math.sin(angle) * radius - 2.4
    )
  }

  return positions
}

function createParticleColors() {
  const colors: number[] = []
  const cyan = new Color('#66dcff')
  const rose = new Color('#ff587d')
  const white = new Color('#f6fbff')

  for (let index = 0; index < particleCount; index += 1) {
    const mixed = cyan.clone().lerp(index % 3 === 0 ? rose : white, (index % 11) / 12)
    colors.push(mixed.r, mixed.g, mixed.b)
  }

  return colors
}

function createLattice() {
  const group = new Group()
  const geometry = new IcosahedronGeometry(2.55, 1)
  const position = geometry.getAttribute('position')
  const material = new LineBasicMaterial({
    color: 0x7ee4ff,
    transparent: true,
    opacity: 0.28,
    blending: AdditiveBlending
  })

  for (let index = 0; index + 2 < position.count; index += 3) {
    const lineGeometry = new BufferGeometry()
    const coordinates = [
      position.getX(index),
      position.getY(index),
      position.getZ(index),
      position.getX(index + 1),
      position.getY(index + 1),
      position.getZ(index + 1),
      position.getX(index + 2),
      position.getY(index + 2),
      position.getZ(index + 2),
      position.getX(index),
      position.getY(index),
      position.getZ(index)
    ]

    lineGeometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3))
    group.add(new Line(lineGeometry, material.clone()))
  }

  geometry.dispose()
  return group
}
