import { useState } from 'react'
import type { Match } from '../types'
import { analyzeHotspots } from '../utils/hotspots'

type Mode = 'traffic' | 'combat' | 'loot'

export default function HotspotAnalysis({ match }: { match: Match }) {
  const [mode, setMode] = useState<Mode>('traffic')

  const stats = analyzeHotspots(match)

  const max = Math.max(
    1,
    ...stats.cells.map(cell => cell[mode])
  )

  const categories = [
    {
      title: 'Movement Hotspots',
      cells: stats.trafficHotspots,
      key: 'traffic' as const,
      color: '#2dd4bf'
    },
    {
      title: 'Combat Hotspots',
      cells: stats.combatHotspots,
      key: 'combat' as const,
      color: '#ff5263'
    },
    {
      title: 'Loot Hotspots',
      cells: stats.lootHotspots,
      key: 'loot' as const,
      color: '#facc15'
    }
  ]

  return (
    <div className="chart-panel hotspot-panel">

      <h3>Map Hotspot Analysis</h3>

      <p className="muted">
        Spatial distribution of recorded gameplay activity
        across 64 map regions.
      </p>

      <div className="hotspot-layout">

        <div className="hotspot-visual">

          <div className="hotspot-toolbar">
            <span>Activity type</span>

            <select
              value={mode}
              onChange={e => setMode(e.target.value as Mode)}
            >
              <option value="traffic">Movement</option>
              <option value="combat">Combat</option>
              <option value="loot">Loot</option>
            </select>
          </div>

          <div className="hotspot-grid">

            {stats.cells.map(cell => {
              const intensity = cell[mode] / max

              return (
                <div
                  key={cell.region}
                  className="hotspot-cell"
                  title={`${cell.region}: ${cell[mode]} events`}
                  style={{
                    background: cell[mode] === 0
                      ? '#192330'
                      : `rgba(255, 90, 45, ${0.15 + intensity * 0.85})`
                  }}
                >
                  <small>{cell.region}</small>
                  <strong>{cell[mode]}</strong>
                </div>
              )
            })}

          </div>

          <div className="hotspot-scale" />

          <div className="hotspot-scale-labels">
            <span>Low activity</span>
            <span>High activity</span>
          </div>

        </div>

        <div className="hotspot-rankings">

          {categories.map(category => (
            <div
              className="hotspot-ranking"
              key={category.title}
            >
              <h4 style={{ color: category.color }}>
                {category.title}
              </h4>

              {category.cells.length === 0 && (
                <p className="muted">
                  No recorded events.
                </p>
              )}

              {category.cells.map((cell, index) => (
                <div
                  className="hotspot-ranking-row"
                  key={cell.region}
                >
                  <span>
                    {index + 1}. Region {cell.region}
                  </span>

                  <strong>
                    {cell[category.key].toLocaleString()}
                  </strong>
                </div>
              ))}

            </div>
          ))}

        </div>

      </div>

      <p className="muted hotspot-note">
        Regions are ranked by recorded event counts.
        Movement represents position samples, not unique visits.
        Combat counts represent recorded kill and death events,
        not unique encounters.
      </p>

    </div>
  )
}
