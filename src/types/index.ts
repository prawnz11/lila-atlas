export type EventType =
  | 'Position'
  | 'BotPosition'
  | 'Kill'
  | 'Killed'
  | 'BotKill'
  | 'BotKilled'
  | 'KilledByStorm'
  | 'Loot'

export interface GameEvent {
  x: number
  y: number
  t: number
  event: EventType
}

export interface Player {
  id: string
  isBot: boolean
  events: GameEvent[]
}

export interface MatchSummary {
  id: string
  map: string
  date: string
  dates: string[]
  duration: number
  humans: number
  bots: number
  eventCount: number
}

export interface Match extends MatchSummary {
  players: Player[]
}
