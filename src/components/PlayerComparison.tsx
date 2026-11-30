import { Users, Bot } from 'lucide-react'
import type { Match } from '../types'
import { comparePlayers } from '../utils/analytics'

export default function PlayerComparison(
  { match }: { match: Match }
) {
  const { humans, bots } = comparePlayers(match)

  const rows = [
    {
      label: match.id === 'aggregate'
        ? 'Player appearances' : 'Player count',
      human: humans.players,
      bot: bots.players
    },
    {
      label: 'Movement events',
      human: humans.movement,
      bot: bots.movement
    },
    {
      label: 'Kill events',
      human: humans.kills,
      bot: bots.kills
    },
    {
      label: 'Death events',
      human: humans.deaths,
      bot: bots.deaths
    },
    {
      label: 'Storm deaths',
      human: humans.stormDeaths,
      bot: bots.stormDeaths
    },
    {
      label: 'Loot events',
      human: humans.loot,
      bot: bots.loot
    },
    {
      label: 'Average loot per player',
      human: humans.players
        ? humans.avgLoot.toFixed(2) : '—',
      bot: bots.players
        ? bots.avgLoot.toFixed(2) : '—'
    },
    {
      label: 'Average kills per player',
      human: humans.players
        ? humans.avgKills.toFixed(2) : '—',
      bot: bots.players
        ? bots.avgKills.toFixed(2) : '—'
    },
    {
      label: 'Average movement events per player',
      human: humans.players
        ? humans.avgMovement.toFixed(2) : '—',
      bot: bots.players
        ? bots.avgMovement.toFixed(2) : '—'
    }
  ]

  return (
    <div className="chart-panel comparison-panel">
      <h3>Human vs Bot Comparison</h3>

      <p className="muted">
        Comparison of recorded gameplay activity.
        {match.id === 'aggregate' &&
          ' Averages are calculated per player appearance.'}
      </p>

      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="human-text">
                <Users size={16}/> Humans
              </th>
              <th className="bot-text">
                <Bot size={16}/> Bots
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map(row => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{row.human.toLocaleString()}</td>
                <td>{row.bot.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="comparison-note">
        Per-player averages help account for differences
        in human and bot population sizes.
        Movement events represent recorded position samples,
        not distance travelled.
      </p>
    </div>
  )
}
