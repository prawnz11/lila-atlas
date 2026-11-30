import type { Match } from '../types'

export interface Hotspot {
  region: string
  row: number
  col: number
  traffic: number
  combat: number
  loot: number
  storm: number
}

export function analyzeHotspots(match: Match) {
  const gridSize = 8
  const mapSize = 1024
  const cellSize = mapSize / gridSize

  const cells: Hotspot[] = []

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      cells.push({
        region: `${String.fromCharCode(65 + col)}${row + 1}`,
        row,
        col,
        traffic: 0,
        combat: 0,
        loot: 0,
        storm: 0
      })
    }
  }

  for (const player of match.players) {
    for (const e of player.events) {
      if (
        !Number.isFinite(e.x) ||
        !Number.isFinite(e.y) ||
        e.x < 0 || e.x > mapSize ||
        e.y < 0 || e.y > mapSize
      ) continue

      const col = Math.min(
        gridSize - 1,
        Math.floor(e.x / cellSize)
      )

      const row = Math.min(
        gridSize - 1,
        Math.floor(e.y / cellSize)
      )

      const cell = cells[row * gridSize + col]

      switch (e.event) {
        case 'Position':
        case 'BotPosition':
          cell.traffic++
          break

        case 'Kill':
        case 'BotKill':
        case 'Killed':
        case 'BotKilled':
          cell.combat++
          break

        case 'Loot':
          cell.loot++
          break

        case 'KilledByStorm':
          cell.storm++
          break
      }
    }
  }

  return {
    cells,

    trafficHotspots: [...cells]
      .filter(c => c.traffic > 0)
      .sort((a, b) => b.traffic - a.traffic)
      .slice(0, 5),

    combatHotspots: [...cells]
      .filter(c => c.combat > 0)
      .sort((a, b) => b.combat - a.combat)
      .slice(0, 5),

    lootHotspots: [...cells]
      .filter(c => c.loot > 0)
      .sort((a, b) => b.loot - a.loot)
      .slice(0, 5),

    lowTraffic: [...cells]
      .filter(c => c.traffic > 0)
      .sort((a, b) => a.traffic - b.traffic)
      .slice(0, 5)
  }
}
