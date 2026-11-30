import { useEffect, useRef, useState } from 'react'
import type { Match } from '../types'
import {
  drawHeatmap,
  matchesHeatmap
} from '../utils/heatmap'
import type { HeatmapMode } from '../utils/heatmap'

interface Props {
  match: Match
  time: number
  showHumans: boolean
  showBots: boolean
  heatmapMode?: HeatmapMode
  heatmapRadius?: number
  selectedPlayer?: string
  hiddenEvents?: string[]
}

const eventColors: Record<string, string> = {
  Kill: '#ff5263',
  BotKill: '#ff5263',
  Killed: '#ffffff',
  BotKilled: '#ffffff',
  KilledByStorm: '#b58aff',
  Loot: '#facc15',
}

export default function MapCanvas({
  match,
  time,
  showHumans,
  showBots,
  heatmapMode = 'none',
  heatmapRadius = 35,
  selectedPlayer = 'all',
  hiddenEvents = []
}: Props) {

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0 })

  function resetView() {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  useEffect(() => {
    resetView()
  }, [match.map])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')

    if (!canvas || !ctx) return

    ctx.clearRect(0, 0, 1024, 1024)

    const players = match.players.filter(player =>
      (player.isBot ? showBots : showHumans) &&
      (selectedPlayer === 'all' ||
       player.id === selectedPlayer)
    )

    if (heatmapMode !== 'none') {
      const events = players.flatMap(player =>
        player.events.filter(event =>
          event.t <= time &&
          matchesHeatmap(event, heatmapMode) &&
          !hiddenEvents.includes(event.event)
        )
      )

      drawHeatmap(ctx, events, heatmapRadius)
      return
    }

    // Draw movement paths
    for (const player of players) {
      const positions = player.events.filter(e =>
        e.t <= time &&
        (e.event === 'Position' ||
         e.event === 'BotPosition')
      )

      if (!positions.length) continue

      const color = player.isBot
        ? '#f59e0b'
        : '#2dd4bf'

      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.globalAlpha = 0.85
      ctx.lineJoin = 'round'

      ctx.setLineDash(player.isBot ? [7, 5] : [])

      positions.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })

      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1

      const last = positions[positions.length - 1]

      ctx.beginPath()
      ctx.arc(last.x, last.y, 5, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    // Draw event markers above movement paths
    for (const player of players) {
      for (const event of player.events) {

        if (event.t > time) continue
        if (hiddenEvents.includes(event.event)) continue

        const color = eventColors[event.event]
        if (!color) continue

        ctx.save()
        ctx.translate(event.x, event.y)
        ctx.fillStyle = color
        ctx.strokeStyle = color
        ctx.lineWidth = 3

        if (event.event === 'Loot') {
          ctx.rotate(Math.PI / 4)
          ctx.fillRect(-4, -4, 8, 8)
        } else if (event.event === 'KilledByStorm') {
          ctx.beginPath()
          ctx.moveTo(0, -9)
          ctx.lineTo(8, 7)
          ctx.lineTo(-8, 7)
          ctx.closePath()
          ctx.fill()
        } else if (
          event.event === 'Killed' ||
          event.event === 'BotKilled'
        ) {
          ctx.beginPath()
          ctx.moveTo(-5, -5)
          ctx.lineTo(5, 5)
          ctx.moveTo(5, -5)
          ctx.lineTo(-5, 5)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, 6, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.restore()
      }
    }

  }, [match, time, showHumans, showBots, heatmapMode, heatmapRadius, selectedPlayer, hiddenEvents])

  return (
    <div className="map-explorer">

      <div className="map-toolbar">
        <button title="Zoom in"
          onClick={() => setZoom(z => Math.min(5, z + 0.25))}>
          +
        </button>

        <span>{Math.round(zoom * 100)}%</span>

        <button title="Zoom out"
          onClick={() => {
            const next = Math.max(1, zoom - 0.25)
            setZoom(next)
            if (next === 1) setPan({ x: 0, y: 0 })
          }}>
          −
        </button>

        <button onClick={resetView}>Reset view</button>
      </div>

      <div className="map-viewport"
        style={{ cursor: zoom > 1
          ? dragging ? 'grabbing' : 'grab'
          : 'default' }}
        onPointerDown={e => {
          if (zoom <= 1) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
          dragStart.current = {
            x: e.clientX - pan.x,
            y: e.clientY - pan.y
          }
        }}
        onPointerMove={e => {
          if (!dragging) return
          const limit = e.currentTarget.clientWidth * (zoom - 1) / 2
          setPan({
            x: Math.max(-limit, Math.min(limit,
              e.clientX - dragStart.current.x)),
            y: Math.max(-limit, Math.min(limit,
              e.clientY - dragStart.current.y))
          })
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onLostPointerCapture={() => setDragging(false)}
      >
      <div className="map-container"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
        }}
      >
      <img
        src={`/data/minimaps/${match.map}.webp`}
        alt={`${match.map} minimap`}
        draggable={false}
      />
      <canvas
        ref={canvasRef}
        width={1024}
        height={1024}
      />
      </div>
      </div>
    </div>
  )
}
