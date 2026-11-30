import LevelInsights from './LevelInsights'
import HotspotAnalysis from './HotspotAnalysis'
import PlayerComparison from './PlayerComparison'
import { Crosshair, Skull, CloudLightning, Package } from 'lucide-react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import type { Match } from '../types'
import { analyzeMatch } from '../utils/analytics'

export default function MatchAnalytics({ match }: { match: Match }) {
  const stats = analyzeMatch(match)

  const cards = [
    { label: 'Kill events', value: stats.kills,
      icon: Crosshair, color: '#ff5263' },
    { label: 'Death events', value: stats.deaths,
      icon: Skull, color: '#e2e8f0' },
    { label: 'Storm deaths', value: stats.stormDeaths,
      icon: CloudLightning, color: '#b58aff' },
    { label: 'Loot events', value: stats.loot,
      icon: Package, color: '#facc15' }
  ]

  const eventData = [
    { name: 'Kills', count: stats.kills, color: '#ff5263' },
    { name: 'Deaths', count: stats.deaths, color: '#e2e8f0' },
    { name: 'Storm', count: stats.stormDeaths, color: '#b58aff' },
    { name: 'Loot', count: stats.loot, color: '#facc15' }
  ]

  const interval = 60
  const bucketCount = Math.max(
    1, Math.ceil(match.duration / interval)
  )

  const activityData = Array.from(
    { length: bucketCount },
    (_, i) => ({
      time: `${i}m`,
      events: 0
    })
  )

  for (const player of match.players) {
    for (const event of player.events) {
      if (!Number.isFinite(event.t) || event.t < 0) continue

      const bucket = Math.min(
        Math.floor(event.t / interval),
        bucketCount - 1
      )

      activityData[bucket].events++
    }
  }

  const tooltipStyle = {
    backgroundColor: '#131d2a',
    border: '1px solid #263547',
    borderRadius: '8px',
    color: '#e2e8f0'
  }

  return (
    <div className="analytics-dashboard">
      <div className="analytics-heading">
        <h3>Combat & Loot Overview</h3>
        <p className="muted">
          Recorded gameplay events across the selected scope.
        </p>
      </div>

      <div className="stats">
        {cards.map(card => (
          <div className="stat" key={card.label}>
            <card.icon size={20} style={{ color: card.color }} />
            <small>{card.label}</small>
            <strong>{card.value.toLocaleString()}</strong>
          </div>
        ))}
      </div>

      <div className="analytics-charts">

        <div className="chart-panel">
          <h3>Event Distribution</h3>
          <p className="muted">
            Combat and loot events by category
          </p>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={eventData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263547"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                fontSize={12}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: '#e2e8f0' }}
                cursor={{ fill: '#ffffff08' }}
              />
              <Bar
                dataKey="count"
                name="Events"
                radius={[5, 5, 0, 0]}
                maxBarSize={65}
              >
                {eventData.map(item => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-panel">
          <h3>Activity Over Time</h3>
          <p className="muted">
            {match.id === 'aggregate'
              ? 'Combined events by elapsed match minute'
              : 'Recorded events per match minute'}
          </p>

          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={activityData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263547"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={12}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: '#2dd4bf' }}
                labelFormatter={label => `Minute starting at ${label}`}
              />
              <Line
                type="linear"
                dataKey="events"
                name="Recorded events"
                stroke="#2dd4bf"
                strokeWidth={2}
                dot={{ r: 3, fill: '#2dd4bf' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>
      <PlayerComparison match={match} />
      <HotspotAnalysis match={match} />
      <LevelInsights match={match} />
    </div>
  )
}
