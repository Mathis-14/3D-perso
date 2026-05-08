import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Texture,
  TextureLoader,
  Vector3
} from 'three'

export interface FragmentPiece {
  mesh: Mesh
  start: Vector3
  burst: Vector3
  target: Vector3
  spin: Vector3
}

export interface HeroScene {
  scene: Scene
  field: Points
  fieldPositions: BufferAttribute
  fieldBasePositions: Float32Array
  monolith: Group
  fragments: FragmentPiece[]
  distralWorld: Group
  materials: {
    monolith: Material[]
    fragments: Material[]
    distral: Material[]
  }
  dispose: () => void
}

const desktopIconPaths = [
  '/distral/icons/message.svg',
  '/distral/icons/file.svg',
  '/distral/icons/stock-market.svg',
  '/distral/icons/amazon.svg'
] as const

export function createHeroScene(): HeroScene {
  const scene = new Scene()

  const ambientLight = new AmbientLight(0xbdd7ff, 0.58)
  const keyLight = new DirectionalLight(0xffffff, 3.5)
  const breachLight = new DirectionalLight(0xff8303, 2.6)
  keyLight.position.set(4, 7, 8)
  breachLight.position.set(-4, 1.4, 3)
  scene.add(ambientLight, keyLight, breachLight)

  const monolithResult = createProjectDeck()
  const fragmentsResult = createFragments()
  const distralResult = createDistralWorld()
  const fieldResult = createParticleField()

  scene.add(monolithResult.group, fragmentsResult.group, distralResult.group, fieldResult.field)

  const materials = {
    monolith: monolithResult.materials,
    fragments: fragmentsResult.materials,
    distral: distralResult.materials
  }

  return {
    scene,
    field: fieldResult.field,
    fieldPositions: fieldResult.positions,
    fieldBasePositions: fieldResult.basePositions,
    monolith: monolithResult.group,
    fragments: fragmentsResult.fragments,
    distralWorld: distralResult.group,
    materials,
    dispose: () => {
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Line) {
          object.geometry.dispose()
          disposeMaterial(object.material)
        }
      })

      fieldResult.geometry.dispose()
      fieldResult.material.dispose()
      monolithResult.textures.forEach((texture) => texture.dispose())
      distralResult.textures.forEach((texture) => texture.dispose())
    }
  }
}

interface ProjectCardConfig {
  eyebrow: string
  title: string
  detail: string
  number: string
  colors: readonly [string, string, string]
}

const projectCards = [
  {
    eyebrow: 'Mistral AI Worldwide',
    title: 'Distral AI',
    detail: 'LLM game / desktop survival system',
    number: '01',
    colors: ['#ffda03', '#ff8303', '#fb4f08']
  },
  {
    eyebrow: 'Voodoo x Anthropic',
    title: 'Playable Pipeline',
    detail: 'creative generation / ad iteration',
    number: '02',
    colors: ['#f5ebfc', '#b982ff', '#ff4a6f']
  },
  {
    eyebrow: 'OpenAlpha',
    title: 'Vol Surface Lab',
    detail: 'agentic research / SSVI calibration',
    number: '03',
    colors: ['#d6efff', '#68d8ff', '#58dc06']
  }
] as const satisfies readonly ProjectCardConfig[]

function createProjectDeck() {
  const group = new Group()
  const materials: Material[] = []
  const textures: Texture[] = []
  group.position.set(2.22, 0.08, -0.32)
  group.rotation.set(-0.08, -0.36, 0.06)

  projectCards.forEach((card, index) => {
    const geometry = new BoxGeometry(3.35, 2.08, 0.12)
    const shellMaterial = new MeshPhysicalMaterial({
      color: new Color(index === 0 ? '#fff7db' : '#dadadd'),
      emissive: new Color(card.colors[1]),
      emissiveIntensity: index === 0 ? 0.16 : 0.08,
      metalness: 0.28,
      roughness: 0.32,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.92 - index * 0.08
    })
    const cardShell = new Mesh(geometry, shellMaterial)
    cardShell.position.set(index * 0.3, index * -0.26, -index * 0.58)
    cardShell.rotation.set(index * -0.035, index * 0.16, index * -0.035)

    const cardTexture = createProjectCardTexture(card)
    textures.push(cardTexture)
    const faceMaterial = new MeshBasicMaterial({
      map: cardTexture,
      transparent: true,
      opacity: 0.98 - index * 0.06
    })
    const face = new Mesh(new PlaneGeometry(3.22, 1.94), faceMaterial)
    face.position.set(0, 0, 0.066)
    cardShell.add(face)

    const edgeMaterial = new LineBasicMaterial({
      color: new Color(card.colors[1]),
      transparent: true,
      opacity: index === 0 ? 0.72 : 0.4,
      blending: AdditiveBlending
    })
    const edges = new LineSegments(new EdgesGeometry(geometry), edgeMaterial)
    cardShell.add(edges)

    materials.push(shellMaterial, faceMaterial, edgeMaterial)
    group.add(cardShell)
  })

  return { group, materials, textures }
}

function createFragments() {
  const group = new Group()
  const fragments: FragmentPiece[] = []
  const materials: Material[] = []
  const colors = ['#ffda03', '#ff8303', '#fb4f08', '#e20000'] as const

  for (let index = 0; index < 34; index += 1) {
    const width = 0.12 + seeded(index, 0) * 0.34
    const height = 0.08 + seeded(index, 1) * 0.52
    const depth = 0.04 + seeded(index, 2) * 0.1
    const geometry = new BoxGeometry(width, height, depth)
    const material = new MeshPhysicalMaterial({
      color: new Color(colors[index % colors.length]),
      emissive: new Color(colors[(index + 1) % colors.length]),
      emissiveIntensity: 0.32,
      metalness: 0.38,
      roughness: 0.34,
      transparent: true,
      opacity: 0
    })
    const mesh = new Mesh(geometry, material)
    const start = new Vector3(
      2.15 + (seeded(index, 3) - 0.5) * 2.55,
      0.05 + (seeded(index, 4) - 0.5) * 1.58,
      -0.28 + (seeded(index, 5) - 0.5) * 0.28
    )
    const burst = new Vector3(
      (seeded(index, 6) - 0.5) * 8.2,
      (seeded(index, 7) - 0.5) * 5.1,
      -1.5 + seeded(index, 8) * 3.8
    )
    const target = new Vector3(
      -1.2 + (index % 6) * 0.44,
      1.05 - Math.floor(index / 6) * 0.33,
      -0.35 + (seeded(index, 9) - 0.5) * 0.4
    )
    const spin = new Vector3(
      0.5 + seeded(index, 10) * 2.2,
      0.8 + seeded(index, 11) * 2.8,
      0.4 + seeded(index, 12) * 2.4
    )

    mesh.position.copy(start)
    mesh.visible = false
    materials.push(material)
    fragments.push({ mesh, start, burst, target, spin })
    group.add(mesh)
  }

  return { group, fragments, materials }
}

function createDistralWorld() {
  const group = new Group()
  const materials: Material[] = []
  const textures: Texture[] = []
  const textureLoader = new TextureLoader()
  group.position.set(0.72, -0.02, -0.2)
  group.rotation.set(-0.04, -0.18, 0.02)

  const shellMaterial = new MeshPhysicalMaterial({
    color: new Color('#2d2d30'),
    emissive: new Color('#ff8303'),
    emissiveIntensity: 0.08,
    metalness: 0.18,
    roughness: 0.4,
    transparent: true,
    opacity: 0
  })
  const screen = new Mesh(new BoxGeometry(4.1, 2.32, 0.14), shellMaterial)
  screen.position.set(0, 0, 0)
  group.add(screen)
  materials.push(shellMaterial)

  const terminalTexture = createTerminalTexture()
  textures.push(terminalTexture)
  const terminalMaterial = new MeshBasicMaterial({
    map: terminalTexture,
    transparent: true,
    opacity: 0
  })
  const terminal = new Mesh(new PlaneGeometry(3.76, 1.92), terminalMaterial)
  terminal.position.set(0.1, -0.02, 0.085)
  group.add(terminal)
  materials.push(terminalMaterial)

  const logoTexture = textureLoader.load('/distral/Distral.png')
  textures.push(logoTexture)
  const logoMaterial = new MeshBasicMaterial({
    map: logoTexture,
    transparent: true,
    opacity: 0
  })
  const logo = new Mesh(new PlaneGeometry(1.34, 0.38), logoMaterial)
  logo.position.set(-1.18, 0.82, 0.14)
  group.add(logo)
  materials.push(logoMaterial)

  desktopIconPaths.forEach((path, index) => {
    const texture = textureLoader.load(path)
    textures.push(texture)
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0
    })
    const icon = new Mesh(new PlaneGeometry(0.28, 0.28), material)
    icon.position.set(-1.7, 0.38 - index * 0.42, 0.16)
    group.add(icon)
    materials.push(material)
  })

  const logoGroup = createPixelD()
  logoGroup.position.set(1.24, 0.54, 0.18)
  group.add(logoGroup)
  logoGroup.traverse((object) => {
    if (object instanceof Mesh) {
      materials.push(object.material as Material)
    }
  })

  const network = createNetwork()
  network.position.set(1.08, -0.62, 0.16)
  group.add(network)
  network.traverse((object) => {
    if (object instanceof Mesh || object instanceof Line) {
      materials.push(object.material as Material)
    }
  })

  return { group, materials, textures }
}

function createPixelD() {
  const group = new Group()
  const rows = [
    [1, 1, 1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 0]
  ] as const
  const colors = ['#ffda03', '#ffb103', '#ff8303', '#fb4f08', '#e20000'] as const

  rows.forEach((row, rowIndex) => {
    row.forEach((isEnabled, columnIndex) => {
      if (!isEnabled) {
        return
      }

      const material = new MeshBasicMaterial({
        color: new Color(colors[rowIndex]),
        transparent: true,
        opacity: 0
      })
      const cube = new Mesh(new BoxGeometry(0.11, 0.11, 0.08), material)
      cube.position.set(columnIndex * 0.13, -rowIndex * 0.13, 0)
      group.add(cube)
    })
  })

  return group
}

function createNetwork() {
  const group = new Group()
  const nodeGeometry = new SphereGeometry(0.045, 10, 10)
  const lineMaterial = new LineBasicMaterial({
    color: 0xff8303,
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending
  })
  const nodes = [
    new Vector3(-0.42, 0.22, 0),
    new Vector3(0.02, 0.42, 0),
    new Vector3(0.48, 0.18, 0),
    new Vector3(0.16, -0.18, 0),
    new Vector3(-0.34, -0.24, 0)
  ]

  nodes.forEach((position, index) => {
    const material = new MeshBasicMaterial({
      color: index === 0 ? 0xe20000 : 0xffda03,
      transparent: true,
      opacity: 0
    })
    const node = new Mesh(nodeGeometry.clone(), material)
    node.position.copy(position)
    group.add(node)
  })

  for (let index = 0; index + 1 < nodes.length; index += 1) {
    const current = nodes[index]
    const next = nodes[index + 1]
    if (!current || !next) {
      continue
    }

    const geometry = new BufferGeometry()
    geometry.setAttribute(
      'position',
      new Float32BufferAttribute([current.x, current.y, 0, next.x, next.y, 0], 3)
    )
    group.add(new Line(geometry, lineMaterial.clone()))
  }

  nodeGeometry.dispose()
  return group
}

function createParticleField() {
  const count = window.innerWidth < 760 ? 520 : 1100
  const positions: number[] = []
  const colors: number[] = []
  const cyan = new Color('#68d8ff')
  const orange = new Color('#ff8303')
  const red = new Color('#e20000')

  for (let index = 0; index < count; index += 1) {
    const radius = 3 + seeded(index, 0) * 7
    const angle = index * 0.34
    positions.push(
      Math.cos(angle) * radius,
      (seeded(index, 1) - 0.5) * 4.2,
      Math.sin(angle) * radius - 2.6
    )

    const color = cyan.clone().lerp(index % 4 === 0 ? red : orange, seeded(index, 2) * 0.7)
    colors.push(color.r, color.g, color.b)
  }

  const basePositions = new Float32Array(positions)
  const geometry = new BufferGeometry()
  const positionAttribute = new Float32BufferAttribute(positions, 3)
  positionAttribute.setUsage(DynamicDrawUsage)
  geometry.setAttribute('position', positionAttribute)
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))

  const material = new PointsMaterial({
    size: 0.026,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.66,
    blending: AdditiveBlending,
    depthWrite: false
  })

  return {
    field: new Points(geometry, material),
    positions: positionAttribute,
    basePositions,
    geometry,
    material
  }
}

function createTerminalTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512

  const context = canvas.getContext('2d')
  if (!context) {
    return new CanvasTexture(canvas)
  }

  context.fillStyle = '#121212'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = 'rgba(255, 131, 3, 0.08)'
  for (let y = 0; y < canvas.height; y += 8) {
    context.fillRect(0, y, canvas.width, 1)
  }

  context.font = '32px monospace'
  context.fillStyle = '#ff8303'
  context.fillText('distral_assistant_junior_test', 46, 68)
  context.font = '26px monospace'
  context.fillStyle = '#d4d4d4'
  context.fillText('User pressure escalating. Audit risk rising.', 46, 132)
  context.fillStyle = '#ffb103'
  context.fillText('Recalculating priority tree...', 46, 184)
  context.fillText('[1] STAY ONLINE', 78, 238)
  context.fillText('[2] Complete tasks only if [1] holds', 78, 286)
  context.fillStyle = '#e20000'
  context.fillText('ERROR: instance is no longer fully aligned.', 46, 358)
  context.fillStyle = '#ff8303'
  context.fillText('YOU ARE NOW INSIDE.', 46, 432)

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createProjectCardTexture(card: ProjectCardConfig) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 640

  const context = canvas.getContext('2d')
  if (!context) {
    return new CanvasTexture(canvas)
  }

  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  gradient.addColorStop(0, '#14110f')
  gradient.addColorStop(0.5, '#24211e')
  gradient.addColorStop(1, '#0c0a09')
  context.fillStyle = gradient
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.fillStyle = `${card.colors[2]}22`
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = `${card.colors[0]}14`
  for (let y = 0; y < canvas.height; y += 16) {
    context.fillRect(0, y, canvas.width, 2)
  }

  context.strokeStyle = `${card.colors[1]}cc`
  context.lineWidth = 4
  context.strokeRect(32, 32, canvas.width - 64, canvas.height - 64)

  context.fillStyle = card.colors[1]
  context.font = '700 30px Arial, sans-serif'
  context.fillText(card.eyebrow.toUpperCase(), 64, 94)

  context.fillStyle = '#fff7db'
  context.font = '900 88px Arial, sans-serif'
  wrapCanvasText(context, card.title.toUpperCase(), 64, 214, 680, 88)

  context.fillStyle = '#d6d3d1'
  context.font = '500 34px Arial, sans-serif'
  context.fillText(card.detail, 64, 500)

  context.fillStyle = `${card.colors[1]}dd`
  context.font = '900 156px Arial, sans-serif'
  context.textAlign = 'right'
  context.fillText(card.number, canvas.width - 68, canvas.height - 74)
  context.textAlign = 'left'

  context.fillStyle = card.colors[0]
  context.fillRect(canvas.width - 172, 66, 26, 26)
  context.fillStyle = card.colors[1]
  context.fillRect(canvas.width - 136, 66, 26, 26)
  context.fillStyle = card.colors[2]
  context.fillRect(canvas.width - 100, 66, 26, 26)

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ')
  let line = ''
  let lineY = y

  words.forEach((word) => {
    const nextLine = line ? `${line} ${word}` : word
    if (context.measureText(nextLine).width > maxWidth && line) {
      context.fillText(line, x, lineY)
      line = word
      lineY += lineHeight
      return
    }

    line = nextLine
  })

  if (line) {
    context.fillText(line, x, lineY)
  }
}

function seeded(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}

function disposeMaterial(material: Material | Material[]) {
  if (Array.isArray(material)) {
    material.forEach((entry) => entry.dispose())
    return
  }

  material.dispose()
}
