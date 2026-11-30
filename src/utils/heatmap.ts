import type { GameEvent } from '../types'

export type HeatmapMode =
  | 'none'
  | 'kills'
  | 'deaths'
  | 'loot'
  | 'traffic'

export function matchesHeatmap(
  event: GameEvent,
  mode: HeatmapMode
): boolean {
  switch (mode) {
    case 'kills':
      return ['Kill', 'BotKill'].includes(event.event)
    case 'deaths':
      return [
        'Killed',
        'BotKilled',
        'KilledByStorm'
      ].includes(event.event)
    case 'loot':
      return event.event === 'Loot'
    case 'traffic':
      return [
        'Position',
        'BotPosition'
      ].includes(event.event)
    default:
      return false
  }
}

export function drawHeatmap(
  ctx: CanvasRenderingContext2D,
  events: GameEvent[],
  radius = 35,
  opacity = 0.85
) {
  if (!events.length) return

  const buffer = document.createElement('canvas')
  buffer.width = 1024
  buffer.height = 1024

  const heat = buffer.getContext('2d')
  if (!heat) return

  for (const event of events) {
    const gradient = heat.createRadialGradient(
      event.x, event.y, 0,
      event.x, event.y, radius
    )

    gradient.addColorStop(0, 'rgba(0,0,0,0.22)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')

    heat.fillStyle = gradient

    heat.fillRect(
      event.x - radius,
      event.y - radius,
      radius * 2,
      radius * 2
    )
  }

  const image = heat.getImageData(0, 0, 1024, 1024)
  const pixels = image.data

  const palette = [
    [0, 0, 255],
    [0, 200, 255],
    [0, 255, 100],
    [255, 255, 0],
    [255, 120, 0],
    [255, 0, 0]
  ]

  let maxAlpha = 0

  for (let i = 3; i < pixels.length; i += 4) {
    maxAlpha = Math.max(maxAlpha, pixels[i])
  }

  if (!maxAlpha) return

  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3]
    if (!alpha) continue

    const intensity = alpha / maxAlpha
    const scaled = intensity * (palette.length - 1)

    const low = Math.floor(scaled)
    const high = Math.min(low + 1, palette.length - 1)
    const fraction = scaled - low

    for (let c = 0; c < 3; c++) {
      pixels[i + c] =
        palette[low][c] * (1 - fraction) +
        palette[high][c] * fraction
    }

    pixels[i + 3] =
      Math.min(255, intensity * 255 * opacity)
  }

  heat.putImageData(image, 0, 0)
  ctx.drawImage(buffer, 0, 0)
}
