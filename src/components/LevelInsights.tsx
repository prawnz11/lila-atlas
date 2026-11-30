import {
  Crosshair,
  Route,
  Package,
  Map
} from 'lucide-react'

import type { Match } from '../types'
import { analyzeHotspots } from '../utils/hotspots'

export default function LevelInsights({ match }: { match: Match }) {
  const stats = analyzeHotspots(match)

  const combat = stats.combatHotspots[0]
  const traffic = stats.trafficHotspots[0]
  const loot = stats.lootHotspots[0]

  const totalCombat = stats.cells.reduce(
    (sum, cell) => sum + cell.combat, 0
  )

  const totalTraffic = stats.cells.reduce(
    (sum, cell) => sum + cell.traffic, 0
  )

  const totalLoot = stats.cells.reduce(
    (sum, cell) => sum + cell.loot, 0
  )

  const percentage = (value: number, total: number) =>
    total ? ((value / total) * 100).toFixed(1) : '0'

  const lowRegions = stats.lowTraffic
    .slice(0, 3)
    .map(cell => cell.region)
    .join(', ')

  const topLootRegions = loot
    ? stats.cells
        .filter(cell => cell.loot === loot.loot)
        .map(cell => cell.region)
        .join(', ')
    : ''

  const insights = [
    {
      title: 'Combat Concentration',
      icon: Crosshair,
      color: '#ff5263',
      observation: combat
        ? `Region ${combat.region} recorded ${combat.combat}
           combat events, accounting for
           ${percentage(combat.combat, totalCombat)}%
           of recorded combat activity.`
        : 'No combat events were recorded.',
      suggestion: combat
        ? 'Review the surrounding terrain, cover and access routes to understand why combat is concentrated here.'
        : 'Select a match with combat activity for further analysis.'
    },
    {
      title: 'Player Movement',
      icon: Route,
      color: '#2dd4bf',
      observation: traffic
        ? `Region ${traffic.region} recorded the highest
           movement activity with ${traffic.traffic}
           position samples, representing
           ${percentage(traffic.traffic, totalTraffic)}%
           of recorded movement.`
        : 'No movement activity was recorded.',
      suggestion: traffic
        ? 'Inspect player journeys in this region to identify commonly used routes and possible bottlenecks.'
        : 'Movement data is required to identify frequently used areas.'
    },
    {
      title: 'Loot Distribution',
      icon: Package,
      color: '#facc15',
      observation: loot
        ? `Region(s) ${topLootRegions} recorded the highest
           loot activity, with ${loot.loot} events each.
           A total of ${totalLoot} loot events were recorded.`
        : 'No loot events were recorded.',
      suggestion: loot
        ? 'Compare loot collection hotspots with movement and combat patterns to evaluate resource placement.'
        : 'Select a match with recorded loot activity.'
    },
    {
      title: 'Low-Activity Regions',
      icon: Map,
      color: '#b58aff',
      observation: lowRegions
        ? `Regions ${lowRegions} recorded relatively
           few position samples compared with other
           visited regions.`
        : 'Insufficient movement data for comparison.',
      suggestion: lowRegions
        ? 'Review these areas to determine whether terrain, accessibility or resource placement may influence player activity.'
        : 'More movement data is required.'
    }
  ]

  return (
    <div className="chart-panel insights-panel">

      <h3>Level Design Insights</h3>

      <p className="muted">
        Observations and suggested areas for investigation
        based on recorded gameplay telemetry.
      </p>

      <div className="insights-grid">

        {insights.map(item => (
          <div className="insight-card" key={item.title}>

            <div className="insight-title">
              <item.icon
                size={20}
                style={{ color: item.color }}
              />

              <h4>{item.title}</h4>
            </div>

            <span className="insight-label">
              OBSERVATION
            </span>

            <p>{item.observation}</p>

            <span className="insight-label">
              DESIGN CONSIDERATION
            </span>

            <p className="insight-suggestion">
              {item.suggestion}
            </p>

          </div>
        ))}

      </div>

      <p className="muted insights-note">
        These observations are based on recorded events
        and do not establish causation. Low activity does
        not necessarily indicate poor level design.
      </p>

    </div>
  )
}
