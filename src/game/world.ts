import * as THREE from 'three'
import type { Physics } from '../engine/physics'
import { RAPIER } from '../engine/physics'

export type Island = { x: number; z: number; top: number; r: number; cores: number; decor?: boolean }

// Kept as a pure legacy level-data export for existing tests and downstream references;
// the flight deck itself is constructed independently below.
export const ISLANDS: Island[] = [
  { x: 0, z: 0, top: 0, r: 7, cores: 2, decor: true }, { x: 15, z: 3, top: 1.5, r: 4, cores: 2, decor: true },
  { x: 24, z: -8, top: 3.2, r: 3.5, cores: 2 }, { x: 14, z: -19, top: 4.8, r: 4.5, cores: 2, decor: true },
  { x: 0, z: -27, top: 6.5, r: 5, cores: 2, decor: true }, { x: -15, z: -16, top: 4.5, r: 4, cores: 2, decor: true },
  { x: -23, z: 1, top: 2.8, r: 3.5, cores: 2 }, { x: -11, z: 17, top: 1.2, r: 4.5, cores: 2, decor: true },
  { x: 7, z: 17, top: 2.5, r: 3.5, cores: 2 }, { x: 0, z: -12, top: 10.5, r: 3, cores: 3 },
]

/** Palette retained for the starter's dependent game modules. */
export const PALETTE = {
  skyTop: new THREE.Color('#050b19'),
  horizon: new THREE.Color('#173348'),
  grass: new THREE.Color('#152129'),
  grassDark: new THREE.Color('#0b1218'),
  rock: new THREE.Color('#111a21'),
  rockDark: new THREE.Color('#080d12'),
  stone: new THREE.Color('#697984'),
  leaf: [new THREE.Color('#53d8dc'), new THREE.Color('#88cfe0'), new THREE.Color('#e0a44a')],
  trunk: new THREE.Color('#263943'),
  crystal: new THREE.Color('#5de8f5'),
}

export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function planStones(a: Island, b: Island): { x: number; z: number; top: number }[] {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const d = Math.hypot(dx, dz)
  if (d < 1e-5) return []
  const gap = d - a.r - b.r
  const dy = b.top - a.top
  let count = 0
  while ((gap - count * 1.8) / (count + 1) > 2.3 || Math.abs(dy) / (count + 1) > 1.05) count += 1
  const between = (gap - count * 1.8) / (count + 1)
  return Array.from({ length: count }, (_, index) => {
    const along = a.r + between * (index + 1) + 1.8 * (index + 0.5)
    const t = along / d
    return { x: a.x + dx * t, z: a.z + dz * t, top: a.top + (dy * (index + 1)) / (count + 1) }
  })
}

export type MovingPlatform = {
  mesh: THREE.Mesh
  body: RAPIER.RigidBody
  from: THREE.Vector3
  to: THREE.Vector3
  period: number
  phase: number
  delta: THREE.Vector3
  half: THREE.Vector3
}
export type DroneRoute = { center: THREE.Vector3; radius: number; phase: number; dir: 1 | -1 }

const DECK = { width: 34, depth: 30, windowZ: -12.9, wallHeight: 13 }
const MAT = {
  hull: new THREE.MeshStandardMaterial({ color: '#10171c', metalness: 0.42, roughness: 0.58 }),
  black: new THREE.MeshStandardMaterial({ color: '#060a0d', metalness: 0.22, roughness: 0.72 }),
  floor: new THREE.MeshStandardMaterial({ color: '#182228', metalness: 0.36, roughness: 0.74 }),
  trim: new THREE.MeshStandardMaterial({ color: '#35434a', metalness: 0.6, roughness: 0.48 }),
  glass: new THREE.MeshBasicMaterial({ color: '#0b1a24', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
  cyan: new THREE.MeshStandardMaterial({ color: '#61eaf0', emissive: '#2ccbd7', emissiveIntensity: 0.72, metalness: 0.2, roughness: 0.38 }),
  screen: new THREE.MeshBasicMaterial({ color: '#51ced6', transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  amber: new THREE.MeshStandardMaterial({ color: '#d8a054', emissive: '#a55e18', emissiveIntensity: 0.38, roughness: 0.58 }),
}

export class World {
  readonly scene = new THREE.Scene()
  readonly sun: THREE.DirectionalLight
  readonly spawn = new THREE.Vector3(0, 1.15, 4.5)
  readonly coreSpots: THREE.Vector3[] = []
  readonly droneRoutes: DroneRoute[] = []
  readonly movers: MovingPlatform[] = []
  private readonly ambience: THREE.Object3D[] = []
  private readonly planet: THREE.Group

  constructor(private readonly physics: Physics, _shadowMapSize: number) {
    this.scene.background = new THREE.Color('#030810')
    this.scene.fog = new THREE.Fog('#07111a', 85, 230)
    this.scene.add(new THREE.HemisphereLight('#b6d2dc', '#091015', 0.48))
    this.sun = new THREE.DirectionalLight('#d5e6ef', 1.35)
    this.sun.position.set(-13, 22, 8)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(_shadowMapSize, _shadowMapSize)
    this.sun.shadow.camera.left = -22
    this.sun.shadow.camera.right = 22
    this.sun.shadow.camera.top = 24
    this.sun.shadow.camera.bottom = -18
    this.sun.shadow.camera.near = 1
    this.sun.shadow.camera.far = 72
    this.sun.shadow.bias = -0.00035
    this.sun.shadow.normalBias = 0.025
    this.scene.add(this.sun, this.sun.target)
    this.scene.add(new THREE.AmbientLight('#91aab5', 0.25))

    this.planet = this.makeEarthView()
    this.scene.add(this.planet)
    this.addStarfield()
    this.buildFlightDeck()
    this.addConsoles()
    this.addSignalArtifacts()
  }

  update(dt: number, _focus: THREE.Vector3): void {
    for (const object of this.ambience) {
      const speed = object.userData.speed as number | undefined
      if (speed) object.position.x += dt * speed
      const pulse = object.userData.pulse as number | undefined
      if (pulse) {
        const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial
        material.emissiveIntensity = 0.58 + (0.5 + 0.5 * Math.sin(performance.now() * 0.001 * pulse + (object.userData.phase as number))) * 0.3
      }
    }
    this.planet.rotation.y += dt * 0.0012
  }

  stepMovers(_elapsed: number): void {}

  private buildFlightDeck(): void {
    const floor = new THREE.Mesh(new THREE.BoxGeometry(DECK.width, 0.8, DECK.depth), MAT.floor)
    floor.position.set(0, -0.4, 1.4)
    floor.receiveShadow = true
    floor.castShadow = true
    this.scene.add(floor)
    this.physics.addStaticBox(new THREE.Vector3(0, -0.4, 1.4), new THREE.Vector3(DECK.width / 2, 0.4, DECK.depth / 2))

    const sideGeo = new THREE.BoxGeometry(0.9, DECK.wallHeight, DECK.depth)
    for (const x of [-DECK.width / 2, DECK.width / 2]) {
      const wall = new THREE.Mesh(sideGeo, MAT.hull)
      wall.position.set(x, DECK.wallHeight / 2, 1.4)
      wall.castShadow = true
      wall.receiveShadow = true
      this.scene.add(wall)
      this.addWallRibs(x, false)
    }

    const back = new THREE.Mesh(new THREE.BoxGeometry(DECK.width, DECK.wallHeight, 0.9), MAT.hull)
    back.position.set(0, DECK.wallHeight / 2, 16.4)
    back.castShadow = true
    back.receiveShadow = true
    this.scene.add(back)
    this.addWallRibs(0, true)

    // A broad forward viewport makes Earth the unmistakable focal point from the entry deck.
    const windowFrame = new THREE.Group()
    windowFrame.position.set(0, 6.4, DECK.windowZ)
    windowFrame.add(box(31.2, 12.4, 0.55, MAT.black, 0, 0, 0))
    windowFrame.add(box(29.4, 10.7, 0.12, MAT.glass, 0, 0, 0.32))
    for (const x of [-14.75, 0, 14.75]) windowFrame.add(box(0.22, 10.8, 0.42, MAT.trim, x, 0, -0.04))
    for (const y of [-5.45, 5.45]) windowFrame.add(box(30, 0.22, 0.42, MAT.trim, 0, y, -0.04))
    this.scene.add(windowFrame)

    const sill = box(32, 0.82, 1.25, MAT.black, 0, 0.35, -11.9)
    sill.castShadow = true
    this.scene.add(sill)
    this.addStrip(0, 0.78, -11.25, 30, 0.025, 0.09)

    // Overhead ribs form an organic, cephalopod-like canopy without enclosing the viewport.
    for (let i = -3; i <= 3; i += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(17.7, 0.27, 8, 56, Math.PI * 0.86), MAT.hull)
      rib.rotation.set(Math.PI / 2, 0, Math.PI)
      rib.position.set(0, 8.7 + Math.abs(i) * 0.16, 1.1 + i * 2.25)
      rib.scale.set(1, 0.58, 1)
      rib.castShadow = true
      this.scene.add(rib)
    }
    this.addDeckMarkings()
    this.addExteriorTentacles()
  }

  private addWallRibs(axis: number, back: boolean): void {
    for (let i = 0; i < 7; i += 1) {
      const y = 1.1 + i * 1.72
      const rib = back
        ? box(31.7, 0.13, 0.35, MAT.trim, 0, y, 15.82)
        : box(0.36, 0.13, 27.8, MAT.trim, axis + (axis < 0 ? 0.46 : -0.46), y, 1.4)
      this.scene.add(rib)
      const light = back
        ? box(0.12, 0.055, 0.08, MAT.cyan, -12 + i * 4, y + 0.11, 15.55)
        : box(0.06, 0.055, 0.16, MAT.cyan, axis + (axis < 0 ? 0.38 : -0.38), y + 0.1, -9 + i * 3.4)
      this.scene.add(light)
    }
  }

  private addDeckMarkings(): void {
    for (const x of [-14.8, -10.9, 10.9, 14.8]) {
      this.addStrip(x, 0.018, 1.3, 0.055, 0.035, 24)
    }
    for (let i = -4; i <= 4; i += 1) {
      const line = box(0.045, 0.025, 15.6, i === 0 ? MAT.cyan : MAT.trim, i * 1.5, 0.012, 2.7)
      line.material = i === 0 ? MAT.cyan : MAT.trim
      this.scene.add(line)
    }
    const center = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.34, 64), MAT.trim)
    center.rotation.x = -Math.PI / 2
    center.position.set(0, 0.02, 2.4)
    this.scene.add(center)
    for (let i = 0; i < 8; i += 1) {
      const angle = i * Math.PI / 4
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), MAT.cyan)
      light.position.set(Math.cos(angle) * 2.26, 0.08, 2.4 + Math.sin(angle) * 2.26)
      this.scene.add(light)
    }
  }

  private addConsoles(): void {
    for (const side of [-1, 1]) {
      const x = side * 11.5
      const desk = new THREE.Group()
      desk.position.set(x, 0, -1.3)
      desk.add(box(5.3, 1.05, 2.3, MAT.black, 0, 0.56, 0))
      desk.add(box(5.05, 0.15, 2.05, MAT.trim, 0, 1.13, 0))
      for (const i of [-1, 0, 1]) {
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.68), MAT.screen)
        screen.position.set(i * 1.42, 1.58, -0.37)
        screen.rotation.x = -0.36
        desk.add(screen)
        const bezel = box(1.3, 0.82, 0.1, MAT.black, i * 1.42, 1.54, -0.4)
        bezel.rotation.x = -0.36
        desk.add(bezel)
      }
      for (let i = 0; i < 5; i += 1) {
        const key = box(0.26, 0.08, 0.17, i % 2 ? MAT.cyan : MAT.amber, -1.3 + i * 0.65, 1.24, 0.53)
        desk.add(key)
      }
      this.scene.add(desk)
      for (let i = 0; i < 3; i += 1) {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.7, 0.28, 16), MAT.black)
        seat.position.set(x, 0.18, 1.2 + i * 1.25)
        this.scene.add(seat)
      }
    }
    const command = new THREE.Group()
    command.position.set(0, 0, -5.5)
    command.add(box(7.4, 0.72, 2.5, MAT.black, 0, 0.42, 0))
    command.add(box(7, 0.12, 2.2, MAT.trim, 0, 0.84, 0))
    const holo = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.035, 48), new THREE.MeshBasicMaterial({ color: '#79e7ed', transparent: true, opacity: 0.24, side: THREE.DoubleSide }))
    holo.position.set(0, 1.08, 0)
    command.add(holo)
    const hologram = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 16), new THREE.MeshBasicMaterial({ color: '#70d9eb', wireframe: true, transparent: true, opacity: 0.46 }))
    hologram.position.set(0, 1.72, 0)
    command.add(hologram)
    this.ambience.push(hologram)
    this.scene.add(command)
  }

  private addSignalArtifacts(): void {
    const spots = [new THREE.Vector3(-10.8, 1.25, -1.2), new THREE.Vector3(10.8, 1.25, -1.2), new THREE.Vector3(0, 1.65, -5.5)]
    for (const point of spots) {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.76, 0.42, 20), MAT.black)
      pedestal.position.set(point.x, 0.22, point.z)
      pedestal.castShadow = true
      this.scene.add(pedestal)
      const artifact = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), MAT.cyan)
      artifact.position.copy(point)
      artifact.rotation.set(0.2, 0.1, 0.1)
      artifact.userData.pulse = 0.45
      artifact.userData.phase = point.x * 0.13 + point.z
      this.ambience.push(artifact)
      this.scene.add(artifact)
      this.coreSpots.push(point.clone().add(new THREE.Vector3(0, 0.3, 0)))
    }
  }

  private addExteriorTentacles(): void {
    const material = new THREE.MeshStandardMaterial({ color: '#05090c', metalness: 0.16, roughness: 0.78 })
    for (let i = 0; i < 8; i += 1) {
      const angle = i * Math.PI / 4 + 0.18
      const start = new THREE.Vector3(Math.cos(angle) * 8, 7.2 + Math.sin(i * 1.7) * 1.2, DECK.windowZ - 1.5)
      const mid = new THREE.Vector3(Math.cos(angle) * 18, 8.4 + Math.sin(i * 1.2) * 2.5, DECK.windowZ - 6)
      const end = new THREE.Vector3(Math.cos(angle) * 32, 4.5 + Math.sin(i * 2.1) * 3.2, DECK.windowZ - 13)
      const curve = new THREE.CatmullRomCurve3([start, mid, end])
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.72 - (i % 3) * 0.1, 8, false), material)
      tube.castShadow = true
      this.scene.add(tube)
      const seam = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.055, 6, false), MAT.trim)
      this.scene.add(seam)
    }
  }

  private makeEarthView(): THREE.Group {
    const group = new THREE.Group()
    // The sphere sits well below and beyond the viewport: its curved limb reads as the planet below orbit.
    group.position.set(0, -44, -108)
    group.rotation.x = -0.32
    const radius = 55
    const geometry = new THREE.SphereGeometry(radius, 96, 64)
    const position = geometry.attributes.position as THREE.BufferAttribute
    const colors = new Float32Array(position.count * 3)
    const ocean = new THREE.Color('#102e4d')
    const shallow = new THREE.Color('#1e5770')
    const land = new THREE.Color('#4f775f')
    const ice = new THREE.Color('#b6d1cf')
    const color = new THREE.Color()
    for (let i = 0; i < position.count; i += 1) {
      const p = new THREE.Vector3().fromBufferAttribute(position, i).normalize()
      const latitude = Math.asin(p.y)
      const longitude = Math.atan2(p.z, p.x)
      const continents = Math.sin(longitude * 2.2 + Math.sin(latitude * 5.0)) + Math.cos(longitude * 3.8 - latitude * 2.4) * 0.62 + Math.sin(longitude * 6.1 + latitude * 7.3) * 0.24
      const coast = 0.12 + Math.sin(latitude * 3.7 + longitude * 1.1) * 0.08
      if (Math.abs(latitude) > 1.22) color.copy(ice)
      else if (continents > coast + 0.28) color.copy(land).lerp(shallow, Math.max(0, Math.sin(longitude * 4 + latitude * 2)) * 0.18)
      else if (continents > coast + 0.04) color.copy(shallow)
      else color.copy(ocean)
      const cloudBand = Math.sin(longitude * 15 + latitude * 22) * Math.cos(latitude * 27 - longitude * 5)
      if (cloudBand > 0.91) color.lerp(new THREE.Color('#cadbdb'), 0.3)
      colors.set([color.r, color.g, color.b], i * 3)
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const earth = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.01 }))
    earth.rotation.y = 0.4
    group.add(earth)
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 64, 40), new THREE.MeshBasicMaterial({ color: '#72cfe4', transparent: true, opacity: 0.17, side: THREE.BackSide, depthWrite: false }))
    group.add(atmosphere)
    return group
  }

  private addStarfield(): void {
    const random = rng(8143)
    const points = new Float32Array(520 * 3)
    for (let i = 0; i < 520; i += 1) {
      const angle = random() * Math.PI * 2
      const radius = 85 + random() * 170
      points[i * 3] = Math.cos(angle) * radius
      points[i * 3 + 1] = 20 + random() * 130
      points[i * 3 + 2] = -120 + (random() - 0.5) * 280
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
    const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#c2deea', size: 0.35, sizeAttenuation: true, transparent: true, opacity: 0.68 }))
    this.scene.add(stars)
  }

  private addStrip(x: number, y: number, z: number, width: number, height: number, depth: number): void {
    const strip = box(width, height, depth, MAT.cyan, x, y, z)
    strip.material = MAT.cyan
    this.scene.add(strip)
  }
}

function box(width: number, height: number, depth: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material)
  mesh.position.set(x, y, z)
  return mesh
}

export function glow(color: THREE.Color, intensity: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: Math.min(intensity, 1.5), roughness: 0.54, metalness: 0.08 })
}
