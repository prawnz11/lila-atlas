import type { Match } from '../types'

export function analyzeMatch(match: Match) {
  let kills = 0
  let deaths = 0
  let stormDeaths = 0
  let loot = 0
  let movement = 0

  for (const player of match.players) {
    for (const e of player.events) {
      switch (e.event) {
        case 'Kill':
        case 'BotKill':
          kills++
          break
        case 'Killed':
        case 'BotKilled':
          deaths++
          break
        case 'KilledByStorm':
          stormDeaths++
          break
        case 'Loot':
          loot++
          break
        case 'Position':
        case 'BotPosition':
          movement++
          break
      }
    }
  }

  return {
    kills,
    deaths,
    stormDeaths,
    loot,
    movement
  }
}

export function comparePlayers(match: Match) {
  const humans = match.players.filter(p => !p.isBot)
  const bots = match.players.filter(p => p.isBot)

  function summarize(players: Match['players']) {
    const stats = analyzeMatch({
      ...match,
      players
    })

    const count = players.length

    return {
      players: count,
      movement: stats.movement,
      kills: stats.kills,
      deaths: stats.deaths,
      stormDeaths: stats.stormDeaths,
      loot: stats.loot,
      avgLoot: count ? stats.loot / count : 0,
      avgMovement: count ? stats.movement / count : 0,
      avgKills: count ? stats.kills / count : 0
    }
  }

  return {
    humans: summarize(humans),
    bots: summarize(bots)
  }
}
