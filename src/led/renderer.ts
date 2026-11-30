// Adapted for DS StartPage X by Oicooo. LED shader/contour source: https://logo.superopc.app/ export; vgpu 0.3.1 (MIT).
import {
  draw,
  frame,
  init,
  surface,
  target,
  type Draw,
  type Gpu,
  type Target,
} from "vgpu"
import type { Texture } from "vgpu/core"

const ledCompositeWgsl = "// Keep the original antialiased silhouette independent of the light field.\nstruct Config {\n  screen: vec4f,\n  background: vec4f,\n  transform: vec4f,\n}\n@group(0) @binding(0) var<uniform> cfg: Config;\n@group(0) @binding(1) var emitter_tex: texture_2d<f32>;\n@group(0) @binding(2) var coverage_tex: texture_2d<f32>;\n\nstruct VSOut { @builtin(position) pos: vec4f };\n\n@vertex fn vs_main(@builtin(vertex_index) vi: u32) -> VSOut {\n  var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));\n  var out: VSOut;\n  out.pos = vec4f(p[vi], 0.0, 1.0);\n  return out;\n}\n\nfn logo_uv(screen_uv: vec2f) -> vec2f {\n  var delta = screen_uv - vec2f(0.5) - cfg.transform.zw;\n  delta.x *= cfg.screen.x / max(cfg.screen.y, 1.0);\n  let c = cos(cfg.transform.y);\n  let s = sin(cfg.transform.y);\n  return mat2x2f(c, -s, s, c) * delta / max(cfg.transform.x, 0.001) + vec2f(0.5);\n}\n\nfn load_coverage(pixel: vec2i) -> f32 {\n  let dims = vec2i(textureDimensions(coverage_tex));\n  if (any(pixel < vec2i(0)) || any(pixel >= dims)) { return 0.0; }\n  return textureLoad(coverage_tex, pixel, 0).a;\n}\n\nfn coverage_at(uv: vec2f) -> f32 {\n  let texel = uv * vec2f(textureDimensions(coverage_tex)) - vec2f(0.5);\n  let base = vec2i(floor(texel));\n  let f = fract(texel);\n  return mix(\n    mix(load_coverage(base), load_coverage(base + vec2i(1, 0)), f.x),\n    mix(load_coverage(base + vec2i(0, 1)), load_coverage(base + vec2i(1, 1)), f.x),\n    f.y,\n  );\n}\n\n@fragment fn fs_main(in: VSOut) -> @location(0) vec4f {\n  let uv = logo_uv(in.pos.xy / cfg.screen.xy);\n  // Deterministic subpixel samples retain SVG coverage at small scales/rotation,\n  // without introducing the previous random jitter along the silhouette.\n  let dx = dpdx(uv) * 0.25;\n  let dy = dpdy(uv) * 0.25;\n  let coverage = (coverage_at(uv - dx - dy) + coverage_at(uv + dx - dy)\n    + coverage_at(uv - dx + dy) + coverage_at(uv + dx + dy)) * 0.25;\n  let pixel = clamp(vec2i(in.pos.xy), vec2i(0), vec2i(textureDimensions(emitter_tex)) - vec2i(1));\n  let light = max(textureLoad(emitter_tex, pixel, 0).rgb, vec3f(0.0));\n  let mapped = vec3f(1.0) - exp(-light);\n  // Screen-add cannot darken the background. Only the original (unexpanded)\n  // logo alpha occludes light, never a displaced/enlarged copy of the shape.\n  let final_color = cfg.background.rgb + (vec3f(1.0) - cfg.background.rgb) * mapped * (1.0 - coverage);\n  let rgb = clamp(final_color, vec3f(0.0), vec3f(1.0));\n  return vec4f(rgb, max(rgb.r, max(rgb.g, rgb.b)));\n}\n"
const ledEmittersWgsl = "// Edge lighting for arbitrary logos; interaction inspired by\n// vercel-labs/vgpu triangle-led-front (MIT). No raycast sectors or floor grain.\nstruct Config {\n  resolution: vec2f,\n  glow: vec2f,\n  pointer: vec2f,\n  transform: vec4f,\n  motion: vec4f,\n  interaction: vec4f,\n  color0: vec4f,\n  color1: vec4f,\n  color2: vec4f,\n  flowLights: array<vec4f, 32>,\n}\n@group(0) @binding(0) var<uniform> cfg: Config;\n@group(0) @binding(1) var sdf_tex: texture_2d<f32>;\n\nstruct VSOut { @builtin(position) pos: vec4f };\nconst TAU: f32 = 6.283185307179586;\n\n@vertex fn vs_main(@builtin(vertex_index) vi: u32) -> VSOut {\n  var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));\n  var out: VSOut;\n  out.pos = vec4f(p[vi], 0.0, 1.0);\n  return out;\n}\n\nfn logo_uv(screen_uv: vec2f) -> vec2f {\n  var delta = screen_uv - vec2f(0.5) - cfg.transform.zw;\n  delta.x *= cfg.resolution.x / max(cfg.resolution.y, 1.0);\n  let c = cos(cfg.transform.y);\n  let s = sin(cfg.transform.y);\n  return mat2x2f(c, -s, s, c) * delta / max(cfg.transform.x, 0.001) + vec2f(0.5);\n}\n\nfn load_sdf(pixel: vec2i) -> f32 {\n  let dims = textureDimensions(sdf_tex);\n  return textureLoad(sdf_tex, clamp(pixel, vec2i(0), vec2i(dims) - vec2i(1)), 0).r;\n}\n\nfn sdf_at_uv(uv: vec2f) -> f32 {\n  let dims = vec2f(textureDimensions(sdf_tex));\n  let clamped_uv = clamp(uv, vec2f(0.0), vec2f(1.0));\n  let texel = clamped_uv * dims - vec2f(0.5);\n  let base = vec2i(floor(texel));\n  let f = fract(texel);\n  let a = mix(load_sdf(base), load_sdf(base + vec2i(1, 0)), f.x);\n  let b = mix(load_sdf(base + vec2i(0, 1)), load_sdf(base + vec2i(1, 1)), f.x);\n  let sampled = mix(a, b, f.y);\n  let outside = length(uv - clamped_uv);\n  return select(sampled, min(sampled, 0.0) - outside, outside > 0.0);\n}\n\nfn light_center(angle: f32) -> vec2f {\n  return vec2f(0.5) + vec2f(cos(angle), sin(angle)) * 0.34;\n}\n\nfn light_weight(uv: vec2f, center: vec2f, radius: f32) -> f32 {\n  let delta = (uv - center) / radius;\n  return exp(-dot(delta, delta) * 2.0);\n}\n\nfn deployed_color(uv: vec2f, drift: vec2f) -> vec3f {\n  let p = uv - drift;\n  let weights = vec3f(\n    light_weight(p, vec2f(0.50, 0.20), 0.43),\n    light_weight(p, vec2f(0.22, 0.66), 0.43),\n    light_weight(p, vec2f(0.78, 0.66), 0.43),\n  );\n  let color = (cfg.color0.rgb * weights.x + cfg.color1.rgb * weights.y + cfg.color2.rgb * weights.z)\n    / max(weights.x + weights.y + weights.z, 0.00001);\n  // Peak normalization preserves saturated blue without luminance overexposure.\n  return color / max(max(color.r, max(color.g, color.b)), 0.00001);\n}\n\nfn contour_flow(uv: vec2f, outside: f32) -> f32 {\n  var energy = 0.0;\n  for (var i = 0u; i < min(u32(cfg.motion.w), 32u); i += 1u) {\n    let light = cfg.flowLights[i];\n    // The source stays on the contour. Spread only its illumination outward;\n    // a smooth spatial field avoids nearest-edge seams in concave gaps.\n    let radius = light.z + outside * 0.65;\n    let delta = (uv - light.xy) / max(radius, 0.001);\n    energy += exp(-dot(delta, delta) * 1.5) * light.w;\n  }\n  return 1.0 - exp(-energy * 1.8);\n}\n\n@fragment fn fs_main(in: VSOut) -> @location(0) vec4f {\n  let screen_uv = in.pos.xy / cfg.resolution;\n  let uv = logo_uv(screen_uv);\n  // The transform uses viewport height, including in portrait layouts.\n  let logo_pixels = cfg.resolution.y * max(cfg.transform.x, 0.001);\n  let outside = max(-sdf_at_uv(uv) * logo_pixels, 0.0);\n  var flow = contour_flow(uv, outside / max(logo_pixels, 1.0));\n  if (cfg.motion.y >= -0.5) {\n    let angle = select(select(-TAU / 12.0, TAU / 4.0, cfg.motion.y > 1.5), -TAU * 5.0 / 12.0, cfg.motion.y < 0.5);\n    flow = light_weight(uv, light_center(angle), 0.48);\n  }\n  let pointer_delta = (screen_uv - cfg.pointer) * vec2f(cfg.resolution.x / max(cfg.resolution.y, 1.0), 1.0);\n  let pointer_radius = max(cfg.interaction.y, 0.001);\n  let pointer_glow = exp(-dot(pointer_delta, pointer_delta) / (pointer_radius * pointer_radius) * 2.0) * cfg.interaction.x;\n  let local_reach = clamp(flow + pointer_glow * 0.65, 0.0, 1.0);\n  let pixel_unit = max(logo_pixels / 720.0, 0.35);\n  let edge_width = mix(0.75, 2.1, cfg.motion.z) * pixel_unit;\n  let near_width = (3.0 + cfg.glow.x * 9.0) * pixel_unit;\n  // The reference separates its tight near band from a long, visible far field.\n  // Give the upper slider range room to extend that tail without widening the\n  // LED edge. Squared range keeps low values subtle; units track logo scale.\n  let outer = clamp(cfg.glow.y, 0.0, 1.0);\n  let far_width = mix(12.0, 144.0, outer * outer) * pixel_unit * mix(0.28, 1.18, local_reach);\n  // Smooth exponential falloff has no hard-radius envelope or enlarged mask copies.\n  let edge = exp(-outside / max(edge_width, 0.5)) * (1.1 + cfg.glow.x * 1.8);\n  let near_glow = exp(-outside / near_width) * cfg.glow.x * 0.6;\n  let far_glow = exp(-outside / far_width) * outer * mix(0.2, 0.45, outer);\n\n  // Traveling bright sections have longer tails; inactive sections stay shorter\n  // and dimmer. Neither the silhouette nor the thin LED edge width is animated.\n  let brightness = 0.12 + flow * 1.05 + pointer_glow * cfg.interaction.z;\n\n  let pointer_uv = logo_uv(cfg.pointer);\n  let drift = clamp(pointer_uv - vec2f(0.5), vec2f(-0.5), vec2f(0.5)) * cfg.interaction.x * 0.1;\n  let color = mix(vec3f(1.0), deployed_color(uv, drift), cfg.interaction.w);\n  return vec4f(color * brightness * (edge + near_glow + far_glow), 1.0);\n}\n"

export type VgpuLogoFit = "none" | "contain" | "cover"

export const VGPU_MASK_SIZE = 512

export function createLogoMaskCanvas(size = VGPU_MASK_SIZE): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  return canvas
}

function loadVgpuLogoImage(source: string, signal?: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    if (/^https?:\/\//i.test(source)) {
      image.crossOrigin = "anonymous"
    }

    const cleanup = () => {
      image.onload = null
      image.onerror = null
      signal?.removeEventListener("abort", handleAbort)
    }
    const handleAbort = () => {
      cleanup()
      image.src = ""
      reject(new DOMException("Logo rasterization aborted.", "AbortError"))
    }

    image.onload = () => {
      cleanup()
      resolve(image)
    }
    image.onerror = () => {
      cleanup()
      reject(new Error("Unable to load the logo for the WebGPU effect."))
    }
    signal?.addEventListener("abort", handleAbort, { once: true })
    if (signal?.aborted) {
      handleAbort()
    } else {
      image.src = source
    }
  })
}

export async function rasterizeLogoMask(
  source: string,
  fit: VgpuLogoFit,
  signal?: AbortSignal,
  size = VGPU_MASK_SIZE,
): Promise<HTMLCanvasElement> {
  const image = await loadVgpuLogoImage(source, signal)
  if (signal?.aborted) {
    throw new DOMException("Logo rasterization aborted.", "AbortError")
  }

  const canvas = createLogoMaskCanvas(size)
  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Unable to create the WebGPU logo mask canvas.")
  }

  const sourceWidth = Math.max(1, image.naturalWidth || image.width)
  const sourceHeight = Math.max(1, image.naturalHeight || image.height)
  const containScale = Math.min(canvas.width / sourceWidth, canvas.height / sourceHeight)
  const coverScale = Math.max(canvas.width / sourceWidth, canvas.height / sourceHeight)
  // Higher-resolution LED coverage is supersampling, not a change in logo size.
  const naturalScale = Math.min(size / VGPU_MASK_SIZE, containScale)
  const drawScale = fit === "cover" ? coverScale : fit === "none" ? naturalScale : containScale
  const paddingScale = fit === "cover" ? 1 : 0.82
  const width = sourceWidth * drawScale * paddingScale
  const height = sourceHeight * drawScale * paddingScale
  const x = (canvas.width - width) * 0.5
  const y = (canvas.height - height) * 0.5

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"
  context.drawImage(image, x, y, width, height)
  context.globalCompositeOperation = "source-in"
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.globalCompositeOperation = "source-over"
  return canvas
}

export function copyMaskToSquare(source: HTMLCanvasElement): HTMLCanvasElement {
  if (source.width === VGPU_MASK_SIZE && source.height === VGPU_MASK_SIZE) {
    return source
  }

  const canvas = createLogoMaskCanvas()
  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Unable to create the WebGPU morph mask canvas.")
  }
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

const LOGO_SDF_INFINITY = 1e20

function logoSdfEdt1d(
  data: Float32Array,
  offset: number,
  stride: number,
  length: number,
  values: Float32Array,
  sites: Int32Array,
  boundaries: Float32Array,
) {
  for (let index = 0; index < length; index += 1) {
    values[index] = data[offset + index * stride] ?? LOGO_SDF_INFINITY
  }

  let lastSite = 0
  sites[0] = 0
  boundaries[0] = Number.NEGATIVE_INFINITY
  boundaries[1] = Number.POSITIVE_INFINITY

  for (let site = 1; site < length; site += 1) {
    let intersection = 0
    while (true) {
      const previousSite = sites[lastSite] ?? 0
      const siteValue = values[site] ?? LOGO_SDF_INFINITY
      const previousValue = values[previousSite] ?? LOGO_SDF_INFINITY
      intersection = (
        siteValue + site * site - previousValue - previousSite * previousSite
      ) / (2 * site - 2 * previousSite)
      if (intersection > (boundaries[lastSite] ?? 0) || lastSite === 0) break
      lastSite -= 1
    }
    lastSite += 1
    sites[lastSite] = site
    boundaries[lastSite] = intersection
    boundaries[lastSite + 1] = Number.POSITIVE_INFINITY
  }

  lastSite = 0
  for (let index = 0; index < length; index += 1) {
    while ((boundaries[lastSite + 1] ?? Number.POSITIVE_INFINITY) < index) {
      lastSite += 1
    }
    const site = sites[lastSite] ?? 0
    const distance = index - site
    data[offset + index * stride] = distance * distance + (values[site] ?? 0)
  }
}

function logoSdfEdt(data: Float32Array, width: number, height: number) {
  const maxLength = Math.max(width, height)
  const values = new Float32Array(maxLength)
  const sites = new Int32Array(maxLength)
  const boundaries = new Float32Array(maxLength + 1)

  for (let x = 0; x < width; x += 1) {
    logoSdfEdt1d(data, x, width, height, values, sites, boundaries)
  }
  for (let y = 0; y < height; y += 1) {
    logoSdfEdt1d(data, y * width, 1, width, values, sites, boundaries)
  }
}

export class LogoSdfGenerator {
  private readonly size: number
  private readonly distanceToInside: Float32Array
  private readonly distanceToOutside: Float32Array
  private readonly field: Float32Array

  constructor(size: number) {
    this.size = size
    this.distanceToInside = new Float32Array(size * size)
    this.distanceToOutside = new Float32Array(size * size)
    this.field = new Float32Array(size * size)
  }

  fromRgba(pixels: Uint8ClampedArray): Float32Array {
    const total = this.size * this.size
    for (let index = 0; index < total; index += 1) {
      const alpha = (pixels[index * 4 + 3] ?? 0) / 255
      // Seed the distance transform with the rasterizer's fractional coverage.
      // Thresholding first loses sub-pixel edge positions; correcting only the
      // final pixel afterwards cannot propagate them into the surrounding glow.
      const distanceToEdge = 0.5 - alpha
      this.distanceToInside[index] = alpha === 0
        ? LOGO_SDF_INFINITY
        : Math.max(0, distanceToEdge) ** 2
      this.distanceToOutside[index] = alpha === 1
        ? LOGO_SDF_INFINITY
        : Math.max(0, -distanceToEdge) ** 2
    }

    logoSdfEdt(this.distanceToInside, this.size, this.size)
    logoSdfEdt(this.distanceToOutside, this.size, this.size)
    for (let index = 0; index < total; index += 1) {
      const outsideDistance = Math.sqrt(
        this.distanceToInside[index] ?? LOGO_SDF_INFINITY,
      )
      const insideDistance = Math.sqrt(
        this.distanceToOutside[index] ?? LOGO_SDF_INFINITY,
      )
      // Positive inside, negative outside, normalized to the mask size. The
      // finite sentinel also keeps fully empty/filled morph frames finite.
      this.field[index] = (insideDistance - outsideDistance) / this.size
    }
    return this.field
  }
}

export type LedContour = {
  points: Array<[number, number]>
  distances: number[]
  length: number
}

export const LED_FLOW_LIGHT_LIMIT = 32
// Adapt the reference's three moving LED bands to normalized contour lengths.
// These are deliberately slower, tuned cycle rates, not triangle LED indices/sec.
const LED_FLOW_CYCLE_RATES = [0.044, 0.032, 0.023] as const

// Marching squares on alpha, not SVG path syntax: the same path ordering works
// for PNGs, holes, concave shapes and disconnected components. This is lighting
// geometry only; the untouched high-resolution alpha still draws the silhouette.
export function traceLedContours(
  rgba: Uint8ClampedArray,
  size: number,
  resolution = Math.min(size, 512),
): LedContour[] {
  const n = Math.max(2, Math.min(size, resolution))
  const alpha = new Float32Array(n * n)
  for (let y = 0; y < n; y += 1) {
    const sy = Math.min(size - 1, Math.floor((y + 0.5) * size / n))
    for (let x = 0; x < n; x += 1) {
      const sx = Math.min(size - 1, Math.floor((x + 0.5) * size / n))
      alpha[y * n + x] = (rgba[(sy * size + sx) * 4 + 3] ?? 0) / 255
    }
  }
  const sample = (x: number, y: number) =>
    x < 0 || y < 0 || x >= n || y >= n ? 0 : alpha[y * n + x]!
  const nodes: Array<{ point: [number, number]; neighbors: number[] }> = []
  const ids = new Map<string, number>()
  for (let y = -1; y < n; y += 1) {
    for (let x = -1; x < n; x += 1) {
      const a = sample(x, y), b = sample(x + 1, y)
      const c = sample(x + 1, y + 1), d = sample(x, y + 1)
      const code = Number(a >= 0.5) | Number(b >= 0.5) << 1 |
        Number(c >= 0.5) << 2 | Number(d >= 0.5) << 3
      if (code === 0 || code === 15) continue
      const edge = (index: number) => {
        const vertical = index === 1 || index === 3
        const ex = x + Number(index === 1)
        const ey = y + Number(index === 2)
        const key = `${vertical ? 'v' : 'h'}${ex},${ey}`
        const previous = ids.get(key)
        if (previous !== undefined) return previous
        const start = sample(ex, ey)
        const end = sample(ex + Number(!vertical), ey + Number(vertical))
        const t = Math.max(0, Math.min(1, (0.5 - start) / (end - start)))
        const id = nodes.length
        nodes.push({
          point: [(ex + 0.5 + (vertical ? 0 : t)) / n, (ey + 0.5 + (vertical ? t : 0)) / n],
          neighbors: [],
        })
        ids.set(key, id)
        return id
      }
      const connect = (first: number, second: number) => {
        const i = edge(first), j = edge(second)
        nodes[i]!.neighbors.push(j)
        nodes[j]!.neighbors.push(i)
      }
      switch (code) {
        case 1: case 14: connect(0, 3); break
        case 2: case 13: connect(0, 1); break
        case 3: case 12: connect(1, 3); break
        case 4: case 11: connect(1, 2); break
        case 6: case 9: connect(0, 2); break
        case 7: case 8: connect(2, 3); break
        // Resolve saddle cells consistently instead of joining unrelated loops.
        case 5: case 10: {
          const centerInside = (a + b + c + d) * 0.25 >= 0.5
          if ((code === 5) === centerInside) {
            connect(0, 1); connect(2, 3)
          } else {
            connect(0, 3); connect(1, 2)
          }
          break
        }
      }
    }
  }

  const visited = new Uint8Array(nodes.length)
  const contours: LedContour[] = []
  for (let start = 0; start < nodes.length; start += 1) {
    if (visited[start]) continue
    const loop: Array<[number, number]> = []
    let previous = -1, current = start
    while (!visited[current]) {
      visited[current] = 1
      const node = nodes[current]!
      loop.push(node.point)
      const next = node.neighbors.find((id) => id !== previous)
      if (next === undefined) break
      previous = current
      current = next
    }
    if (current !== start || loop.length < 4) continue
    let area = 0
    for (let i = 0; i < loop.length; i += 1) {
      const p = loop[i]!, q = loop[(i + 1) % loop.length]!
      area += p[0] * q[1] - q[0] * p[1]
    }
    if (area < 0) loop.reverse()
    // A stable topmost anchor prevents phase changes when traversal order flips.
    let anchor = 0
    for (let i = 1; i < loop.length; i += 1) {
      if (loop[i]![1] < loop[anchor]![1] ||
        (loop[i]![1] === loop[anchor]![1] && loop[i]![0] < loop[anchor]![0])) anchor = i
    }
    const points = loop.slice(anchor).concat(loop.slice(0, anchor))
    const distances = [0]
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i]!, q = points[(i + 1) % points.length]!
      distances.push(distances[i]! + Math.hypot(q[0] - p[0], q[1] - p[1]))
    }
    const length = distances[distances.length - 1]!
    if (length >= 4 / n) contours.push({ points, distances, length })
  }
  return contours.sort((a, b) => b.length - a.length)
}

export function sampleLedContour(contour: LedContour, phase: number): [number, number] {
  const distance = ((phase % 1 + 1) % 1) * contour.length
  let low = 0, high = contour.points.length
  while (low + 1 < high) {
    const middle = (low + high) >>> 1
    if (contour.distances[middle]! <= distance) low = middle
    else high = middle
  }
  const p = contour.points[low]!, q = contour.points[(low + 1) % contour.points.length]!
  const t = (distance - contour.distances[low]!) /
    Math.max(contour.distances[low + 1]! - contour.distances[low]!, 1e-8)
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
}

export function updateLedFlowLights(contours: LedContour[], time: number, lights: number[][]): number {
  // Bound GPU work even for noisy PNGs. Tiny excess components keep base glow.
  const visibleCount = Math.min(contours.length, LED_FLOW_LIGHT_LIMIT)
  const perLoop = Math.min(3, Math.floor(LED_FLOW_LIGHT_LIMIT / Math.max(visibleCount, 1)))
  let count = 0
  for (let loop = 0; loop < visibleCount; loop += 1) {
    const contour = contours[loop]!
    for (let band = 0; band < perLoop; band += 1) {
      const rate = LED_FLOW_CYCLE_RATES[band]!
      const phase = band / perLoop + loop * 0.173 + time * rate
      const point = sampleLedContour(contour, phase)
      const radius = Math.max(0.035, Math.min(0.19, contour.length * 0.052))
      lights[count]![0] = point[0]
      lights[count]![1] = point[1]
      lights[count]![2] = radius * (1 + 0.12 * Math.sin(time * 0.31 + band * 2.1))
      lights[count]![3] = 0.72 + 0.22 * Math.sin(time * 0.38 + band * 2.1 + loop)
      count += 1
    }
  }
  return count
}

/* oxlint-disable react/only-export-components -- renderer is shared with SVG morphing */
const LED_FRAME_INTERVAL_MS = 15
// Keep the distance field inexpensive for morphs, but rasterize the visible SVG
// silhouette separately at higher resolution so lighting cannot roughen it.
const LED_COVERAGE_SIZE = 512
const LED_MAX_RENDER_WIDTH = 1600

export type LedOutlineOptions = {
  playing: boolean
  speed: number
  scale: number
  rotation: number
  offsetX: number
  offsetY: number
  colorBack: string
  colors: string[]
  contour: number
  /** Retained for older exports; clean LED lighting does not use grain. */
  noise: number
  innerGlow: number
  outerGlow: number
  ledMode: LedOutlineMode
  maxPixelCount: number
}

export type LedOutlineMode =
  | "default"
  | "edge1"
  | "edge2"
  | "edge3"

type RendererTargets = {
  emitters: Target
}

const LED_DEFAULT_OPTIONS: LedOutlineOptions = {
  playing: true,
  speed: 1,
  scale: 0.78,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  colorBack: "#000000",
  colors: ["#ff1738", "#00c764", "#126cff"],
  contour: 0.48,
  noise: 0,
  innerGlow: 0.72,
  outerGlow: 0.68,
  ledMode: "default",
  maxPixelCount: 2_000_000,
}

function clampLed01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function ledColorToRgb(value: string): [number, number, number] {
  const normalized = value.trim().replace(/^#/, "")
  const expanded = normalized.length === 3
    ? normalized.split("").map((character) => character + character).join("")
    : normalized
  const parsed = Number.parseInt(expanded.slice(0, 6), 16)
  if (!Number.isFinite(parsed)) return [1, 1, 1]
  return [
    ((parsed >> 16) & 255) / 255,
    ((parsed >> 8) & 255) / 255,
    (parsed & 255) / 255,
  ]
}

function ledModeIndex(mode: LedOutlineMode): number {
  if (mode === "edge1") return 0
  if (mode === "edge2") return 1
  if (mode === "edge3") return 2
  return -1
}

function normalizedLedOptions(options: Partial<LedOutlineOptions>): LedOutlineOptions {
  const definedOptions = Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined),
  )
  return {
    ...LED_DEFAULT_OPTIONS,
    ...definedOptions,
    colors: options.colors && options.colors.length > 0
      ? [...options.colors]
      : [...LED_DEFAULT_OPTIONS.colors],
  }
}

function constrainedLedBacking(
  width: number,
  height: number,
  maxPixelCount: number,
): [number, number] {
  const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.75)
  let backingWidth = Math.max(1, Math.floor(width * dpr))
  let backingHeight = Math.max(1, Math.floor(height * dpr))
  if (backingWidth > LED_MAX_RENDER_WIDTH) {
    const scale = LED_MAX_RENDER_WIDTH / backingWidth
    backingWidth = LED_MAX_RENDER_WIDTH
    backingHeight = Math.max(1, Math.floor(backingHeight * scale))
  }
  const pixels = backingWidth * backingHeight
  if (pixels > maxPixelCount) {
    const scale = Math.sqrt(maxPixelCount / pixels)
    backingWidth = Math.max(1, Math.floor(backingWidth * scale))
    backingHeight = Math.max(1, Math.floor(backingHeight * scale))
  }
  return [backingWidth, backingHeight]
}

function destroyTarget(renderTarget: Target | undefined): void {
  renderTarget?.color.destroy()
}

export class LedOutlineRenderer {
  readonly canvas: HTMLCanvasElement
  readonly ready: Promise<void>

  private options: LedOutlineOptions
  private gpu: Gpu | undefined
  private output: Target | undefined
  private targets: RendererTargets | undefined
  private emitterDraw: Draw | undefined
  private compositeDraw: Draw | undefined
  private sdfTexture: Texture | undefined
  private coverageTexture: Texture | undefined
  private readonly coverageCanvas = createLogoMaskCanvas(LED_COVERAGE_SIZE)
  private readonly maskUploadCanvas = createLogoMaskCanvas()
  private readonly maskUploadContext: CanvasRenderingContext2D
  private maskPixels: Uint8ClampedArray | undefined
  private contours: LedContour[] = []
  private readonly flowLights = Array.from({ length: LED_FLOW_LIGHT_LIMIT }, () => [0, 0, 0, 0])
  private maskSize = VGPU_MASK_SIZE
  private sdfTextureSize = 0
  private sdfGenerator = new LogoSdfGenerator(VGPU_MASK_SIZE)
  private maskReady = false
  private observer: ResizeObserver | undefined
  private animationFrame = 0
  private lastFrameTime = 0
  private lastRenderTime = Number.NEGATIVE_INFINITY
  private elapsedTime = 0
  private pointer: [number, number] = [0.5, 0.5]
  private pointerTarget: [number, number] = [0.5, 0.5]
  private pointerActive = 0
  private pointerStrength = 0
  private pointerDown: [number, number] | undefined
  private deployTarget = 0
  private deployAmount = 0
  private disposed = false
  private sleeping = false
  private staticMode = false
  setSurround(active: boolean): void {this.deployTarget=active?1:0;if(this.staticMode)this.deployAmount=this.deployTarget;this.requestRender()}
  freeze(value: boolean): void {this.staticMode=value;this.options.playing=!value;this.requestRender()}
  setSleeping(value: boolean): void {this.sleeping=value;if(value){cancelAnimationFrame(this.animationFrame);this.animationFrame=0}else if(!this.animationFrame&&this.gpu&&!this.disposed){this.lastFrameTime=0;this.animationFrame=requestAnimationFrame(this.renderFrame)}}
  private appliedBacking: [number, number] = [0, 0]

  constructor(canvas: HTMLCanvasElement, options: Partial<LedOutlineOptions> = {}) {
    this.canvas = canvas
    this.options = normalizedLedOptions(options)
    const context = this.maskUploadCanvas.getContext("2d", { willReadFrequently: true })
    if (!context) throw new Error("Unable to create the LED mask upload canvas.")
    this.maskUploadContext = context
    this.ready = this.initialize()
  }

  setOptions(options: Partial<LedOutlineOptions>): void {
    this.options = normalizedLedOptions({ ...this.options, ...options })
    this.ensureSize()
    this.requestRender()
  }

  setMask(mask: HTMLCanvasElement): void {
    const coverage = this.coverageCanvas.getContext("2d")!
    coverage.clearRect(0, 0, LED_COVERAGE_SIZE, LED_COVERAGE_SIZE)
    coverage.imageSmoothingEnabled = true
    coverage.imageSmoothingQuality = "high"
    coverage.drawImage(mask, 0, 0, LED_COVERAGE_SIZE, LED_COVERAGE_SIZE)
    // Static SVGs can afford a high-resolution field once. Morph frames retain
    // the smaller field so this does not quadruple their per-frame CPU work.
    const maskSize = mask.width >= LED_COVERAGE_SIZE ? LED_COVERAGE_SIZE : VGPU_MASK_SIZE
    if (maskSize !== this.maskSize) {
      this.maskSize = maskSize
      this.maskUploadCanvas.width = maskSize
      this.maskUploadCanvas.height = maskSize
      this.sdfGenerator = new LogoSdfGenerator(maskSize)
    }
    const context = this.maskUploadContext
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, maskSize, maskSize)
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"
    context.drawImage(mask, 0, 0, maskSize, maskSize)
    const pixels = context.getImageData(0, 0, maskSize, maskSize).data
    this.maskPixels = pixels
    this.contours = traceLedContours(pixels, maskSize, Math.min(mask.width, 512))
    this.maskReady = true
    this.uploadMask()
    this.requestRender()
  }

  requestRender(): void {
    this.lastRenderTime = Number.NEGATIVE_INFINITY
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.observer?.disconnect()
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame)
    this.canvas.removeEventListener("pointermove", this.handlePointerMove)
    this.canvas.removeEventListener("pointerleave", this.handlePointerLeave)
    this.canvas.removeEventListener("pointercancel", this.handlePointerLeave)
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown)
    this.canvas.removeEventListener("pointerup", this.handlePointerUp)
    destroyTarget(this.targets?.emitters)
    this.sdfTexture?.destroy()
    this.coverageTexture?.destroy()
    this.gpu?.dispose()
  }

  private async initialize(): Promise<void> {
    if (!("gpu" in navigator)) {
      throw new Error("WebGPU is not available in this browser.")
    }
    const gpu = await init({ label: "logo-animations-led-outline" })
    if (this.disposed) {
      gpu.dispose()
      return
    }
    this.gpu = gpu
    this.output = surface(gpu, this.canvas, {
      autoResize: false,
      alphaMode: "premultiplied",
      format: "bgra8unorm",
    }) as Target
    this.sdfTexture = gpu.device.createTexture({
      label: "logo-animations-led-sdf",
      size: [this.maskSize, this.maskSize],
      format: "r32float",
      usage: ["copy_dst", "texture_binding"],
    })
    this.sdfTextureSize = this.maskSize
    this.coverageTexture = gpu.device.createTexture({
      label: "logo-animations-led-coverage",
      size: [LED_COVERAGE_SIZE, LED_COVERAGE_SIZE],
      format: "rgba8unorm",
      usage: ["copy_dst", "texture_binding", "render_attachment"],
    })
    this.buildTargets()
    this.uploadMask()
    this.observer = new ResizeObserver(() => this.ensureSize())
    this.observer.observe(this.canvas)
    if(!this.sleeping)this.animationFrame = requestAnimationFrame(this.renderFrame)
  }

  private uploadMask(): void {
    const gpu = this.gpu
    const maskPixels = this.maskPixels
    if (!gpu || !this.sdfTexture || !this.maskReady || !maskPixels) return
    if (this.sdfTextureSize !== this.maskSize) {
      this.sdfTexture.destroy()
      this.sdfTexture = gpu.device.createTexture({
        label: "logo-animations-led-sdf",
        size: [this.maskSize, this.maskSize],
        format: "r32float",
        usage: ["copy_dst", "texture_binding"],
      })
      this.sdfTextureSize = this.maskSize
      this.emitterDraw?.set({ sdf_tex: this.sdfTexture })
    }
    const sdf = this.sdfGenerator.fromRgba(maskPixels)
    gpu.gpu.queue.writeTexture(
      { texture: this.sdfTexture.gpu },
      sdf,
      { bytesPerRow: this.maskSize * 4, rowsPerImage: this.maskSize },
      [this.maskSize, this.maskSize],
    )
    if (this.coverageTexture) {
      gpu.gpu.queue.copyExternalImageToTexture(
        { source: this.coverageCanvas },
        { texture: this.coverageTexture.gpu },
        [LED_COVERAGE_SIZE, LED_COVERAGE_SIZE],
      )
    }
  }

  private ensureSize(): void {
    if (!this.gpu || !this.output || this.disposed) return
    const rect = ({width:this.canvas.clientWidth,height:this.canvas.clientHeight}) as DOMRect
    if (rect.width <= 0 || rect.height <= 0) return
    const backing = constrainedLedBacking(rect.width, rect.height, this.options.maxPixelCount)
    if (backing[0] === this.appliedBacking[0] && backing[1] === this.appliedBacking[1]) return
    this.buildTargets(backing)
    this.requestRender()
  }

  private buildTargets(explicitBacking?: [number, number]): void {
    const gpu = this.gpu
    const output = this.output
    if (!gpu || !output) return
    const rect = ({width:this.canvas.clientWidth,height:this.canvas.clientHeight}) as DOMRect
    const backing = explicitBacking ?? constrainedLedBacking(
      Math.max(1, rect.width),
      Math.max(1, rect.height),
      this.options.maxPixelCount,
    )
    output.resize(backing)
    destroyTarget(this.targets?.emitters)
    const emitters = target(gpu, {
      size: backing,
      format: "rgba16float",
      label: "logo-animations-led-emitters",
    })
    this.targets = { emitters }
    this.appliedBacking = backing

    this.emitterDraw = draw(gpu, {
      shader: ledEmittersWgsl,
      vertices: 3,
      label: "logo-animations-led-emitter-pass",
      set: {
        sdf_tex: this.sdfTexture!,
      },
    })
    this.compositeDraw = draw(gpu, {
      shader: ledCompositeWgsl,
      vertices: 3,
      label: "logo-animations-led-composite-pass",
      set: {
        emitter_tex: emitters,
        coverage_tex: this.coverageTexture!,
      },
    })
  }

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (this.pointerDown && Math.hypot(
      event.clientX - this.pointerDown[0], event.clientY - this.pointerDown[1],
    ) > 8) this.pointerDown = undefined
    if (event.pointerType === "touch") return
    const rect = ({width:this.canvas.clientWidth,height:this.canvas.clientHeight}) as DOMRect
    this.pointerTarget = [
      clampLed01((event.clientX - rect.left) / Math.max(1, rect.width)),
      clampLed01((event.clientY - rect.top) / Math.max(1, rect.height)),
    ]
    this.pointerActive = 1
    this.requestRender()
  }

  private readonly handlePointerLeave = () => {
    this.pointerActive = 0
    this.pointerDown = undefined
    this.requestRender()
  }

  private readonly handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return
    this.pointerDown = [event.clientX, event.clientY]
  }

  private readonly handlePointerUp = (event: PointerEvent) => {
    const down = this.pointerDown
    this.pointerDown = undefined
    if (!down || event.button !== 0 || !event.isPrimary) return
    // A drag, cancelled gesture or context click must not switch the light mode.
    if (Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 8) return
    this.deployTarget = this.deployTarget > 0.5 ? 0 : 1
    this.requestRender()
  }

  private readonly renderFrame = (now: number) => {
    if (this.disposed) return
    if(!this.sleeping)this.animationFrame = requestAnimationFrame(this.renderFrame)
    if (
      !this.gpu ||
      !this.output ||
      !this.targets ||
      !this.emitterDraw ||
      !this.compositeDraw ||
      !this.maskReady ||
      (this.staticMode && this.lastRenderTime !== Number.NEGATIVE_INFINITY) ||
      now - this.lastRenderTime < LED_FRAME_INTERVAL_MS
    ) {
      return
    }

    const seconds = now / 1000
    const dt = this.lastFrameTime === 0
      ? 1 / 30
      : Math.min(0.05, Math.max(0, seconds - this.lastFrameTime))
    this.lastFrameTime = seconds
    this.lastRenderTime = now
    if (this.options.playing) {
      this.elapsedTime += dt * Math.max(0, this.options.speed)
    }
    this.deployAmount +=
      (this.deployTarget - this.deployAmount) * (1 - Math.exp(-dt / 0.2))
    const pointerEase = 1 - Math.exp(-dt / 0.12)
    this.pointer[0] += (this.pointerTarget[0] - this.pointer[0]) * pointerEase
    this.pointer[1] += (this.pointerTarget[1] - this.pointer[1]) * pointerEase
    this.pointerStrength += (this.pointerActive - this.pointerStrength) * pointerEase

    const resolution = this.appliedBacking
    const transform = [
      Math.max(0.001, this.options.scale),
      (this.options.rotation * Math.PI) / 180,
      this.options.offsetX,
      this.options.offsetY,
    ]
    const color0 = ledColorToRgb(this.options.colors[0] ?? "#ff1738")
    const color1 = ledColorToRgb(this.options.colors[1] ?? "#00c764")
    const color2 = ledColorToRgb(this.options.colors[2] ?? "#126cff")
    const flowCount = updateLedFlowLights(this.contours, this.elapsedTime, this.flowLights)
    this.emitterDraw.set({
      cfg: {
        resolution,
        glow: [clampLed01(this.options.innerGlow), clampLed01(this.options.outerGlow)],
        pointer: this.pointer,
        transform,
        motion: [
          this.elapsedTime,
          ledModeIndex(this.options.ledMode),
          clampLed01(this.options.contour),
          flowCount,
        ],
        interaction: [
          this.pointerStrength,
          0.25,
          0.85,
          this.deployAmount,
        ],
        color0: [...color0, 0],
        color1: [...color1, 0],
        color2: [...color2, 0],
        flowLights: this.flowLights,
      },
    })
    this.compositeDraw.set({
      cfg: {
        screen: [resolution[0], resolution[1], 0, window.devicePixelRatio || 1],
        background: [...ledColorToRgb(this.options.colorBack), 0],
        transform,
      },
    })

    frame(this.gpu, (currentFrame) => {
      currentFrame.pass({ target: this.targets!.emitters, clear: [0, 0, 0, 1] }, this.emitterDraw!)
      currentFrame.pass({ target: this.output!, clear: [0, 0, 0, 1] }, this.compositeDraw!)
    })
  }
}


window.DSLED={Renderer:LedOutlineRenderer};

declare global { interface Window { DSLED: { Renderer: typeof LedOutlineRenderer } } }
