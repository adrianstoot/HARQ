// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import { MathUtils, Vector3 } from './three.js'

// Metres. The rail head at the centre of the crossing is the origin.
// +X follows the line towards Fujisawa, -Z looks out over Sagami Bay.
const { clamp, smoothstep, degToRad } = MathUtils
export const SEA = -4.65
export const QUAY = -15.65
export const RAMP_X = 8
export const STREET = -.18
export const WALK = -.055
export const grade = .193
export const railEnd = 162
export const gauge = 1.067
export const qSun = degToRad(13.5)
const elevation = degToRad(10.4)
export const sunlight = new Vector3(
  Math.sin(qSun) * Math.cos(elevation), Math.sin(elevation), -Math.cos(qSun) * Math.cos(elevation)
)

export const slope = z => Math.max(0, z - 2.9) * grade
export const edge = z => 3.15 + .22 * clamp((z - 2.9) / 3, 0, 1)
export const utilityPoles = Array.from({ length: 11 }, (_, index) => {
  const i = index - 5
  const x = i === 0 ? 5.74 : i < 0 ? -7.73 + (i + 1) * 23 : 5.74 + i * 24.5
  const z = i === 0 ? 3.67 : 3.07 + .413 * Math.sin(i * 5)
  const h = i === 0 ? 10.37 : 10.17 + .47 * Math.sin(i * 21)
  return { x, z, h }
})
export const sand = z => -3.15 + (z - QUAY) * .113
export const stairs = z => {
  const step = clamp(Math.floor((QUAY - z) / .315) + 1, 0, 22)
  return WALK - step * (WALK - sand(QUAY - 22 * .315)) / 22
}

export function ground(x, z) {
  if (z > 2.9) {
    if (x > 5.1 && z <= 5.65) return .07
    if (x < -4 && z <= 4.5) return .04
    return slope(z) + (x > edge(z) ? .105 : 0)
  }
  if (z >= -2.9) return 0
  if (z > -5.05) return Math.abs(x) < 3.2 ? STREET * (-z - 2.9) / 2.15 : WALK
  if (z > -12.85) return STREET
  if (z >= QUAY) return WALK
  if (Math.abs(x - RAMP_X) < 1.18 && z > QUAY - 22 * .315) return stairs(z)
  return sand(z)
}

export const viewpoints = [
  { name: 'Hill', code: '01', x: 1.03, z: 13.87, yaw: .072, pitch: -.144 },
  { name: 'Crossing', code: '02', x: 2.61, z: 3.36, yaw: 1.013, pitch: .069 },
  { name: 'Seafront', code: '03', x: -4.3, z: -14.35, yaw: -.76, pitch: -.07 },
  { name: 'Beach', code: '04', x: 3.9, z: -25.7, yaw: -.59, pitch: -.018 },
]

export function railService(seconds, halfLength) {
  // Brake/accelerate through the station. Alternating directions on a single track.
  const interval = 40
  const run = Math.floor((seconds + interval / 2) / interval)
  const local = seconds - run * interval
  const direction = (run & 1) ? -1 : 1
  const distance = local * (2.42 + .016 * local * local)
  const enter = smoothstep(local, -10.8, -7.6)
  const leave = smoothstep(local, 6.7, 9.2)
  return {
    x: direction * distance,
    speed: 2.42 + .048 * local * local,
    direction,
    closure: enter * (1 - leave),
    warning: local >= -13 && local < 7.2,
    occupied: Math.abs(distance) < halfLength + 3.5,
    visible: Math.abs(distance) < railEnd - halfLength,
  }
}
