import { useEffect, useState } from 'react'
import {
  Crosshair, Map, Users, Bot, Activity,
  Play, Pause, RotateCcw, Layers, Calendar
} from 'lucide-react'
import MapCanvas from './components/MapCanvas'
import MatchAnalytics from './components/MatchAnalytics'
import type { HeatmapMode } from './utils/heatmap'
import type { Match, MatchSummary } from './types'

const mapNames: Record<string, string> = {
  AmbroseValley: 'Ambrose Valley',
  GrandRift: 'Grand Rift',
  Lockdown: 'Lockdown'
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function App() {
  const [activeTab, setActiveTab] =
    useState<'explorer' | 'analytics'>('explorer')
  const [index, setIndex] = useState<MatchSummary[]>([])
  const [match, setMatch] = useState<Match | null>(null)
  const [map, setMap] = useState('AmbroseValley')
  const [date, setDate] = useState('all')
  const [matchId, setMatchId] = useState('')
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showHumans, setShowHumans] = useState(true)
  const [showBots, setShowBots] = useState(true)
  const [heatmapMode, setHeatmapMode] =
    useState<HeatmapMode>('none')
  const [heatmapRadius, setHeatmapRadius] = useState(35)
  const [selectedPlayer, setSelectedPlayer] = useState('all')
  const [hiddenEvents, setHiddenEvents] = useState<string[]>([])
  const [error, setError] = useState('')
  const [scope, setScope] =
    useState<'single' | 'aggregate'>('single')
  const [aggregate, setAggregate] = useState<Match | null>(null)
  const [progress, setProgress] = useState(0)
  const [aggregateError, setAggregateError] = useState('')

  useEffect(() => {
    fetch('/data/index.json')
      .then(r => {
        if (!r.ok) throw new Error('Cannot load match index')
        return r.json()
      })
      .then(setIndex)
      .catch(e => setError(e.message))
  }, [])

  const filtered = index.filter(m =>
    m.map === map &&
    (date === 'all' || m.dates.includes(date))
  )

  useEffect(() => {
    const available = index.filter(m =>
      m.map === map &&
      (date === 'all' || m.dates.includes(date))
    )

    available.sort((a, b) =>
      Number(b.humans > 0 && b.bots > 0) -
      Number(a.humans > 0 && a.bots > 0) ||
      Number(b.humans > 0) -
      Number(a.humans > 0) ||
      b.eventCount - a.eventCount
    )

    setMatchId(available[0]?.id || '')
  }, [index, map, date])

  useEffect(() => {
    setPlaying(false)
    setMatch(null)
    setSelectedPlayer('all')
    setTime(0)
    setError('')

    if (!matchId) return

    const controller = new AbortController()

    fetch(`/data/matches/${matchId}.json`, {
      signal: controller.signal
    })
      .then(r => {
        if (!r.ok) throw new Error('Cannot load match')
        return r.json()
      })
      .then((data: Match) => {
        setMatch(data)
        setTime(data.duration)
      })
      .catch(e => {
        if (e.name !== 'AbortError') setError(e.message)
      })

    return () => controller.abort()
  }, [matchId])

  useEffect(() => {
    if (!playing || !match) return

    const timer = window.setInterval(() => {
      setTime(t => Math.min(t + 0.1 * speed, match.duration))
    }, 100)

    return () => window.clearInterval(timer)
  }, [playing, speed, match])

  useEffect(() => {
    if (match && time >= match.duration) {
      setPlaying(false)
    }
  }, [time, match])

  useEffect(() => {
    if (scope !== 'aggregate') return

    const controller = new AbortController()
    const sessions = index.filter(m =>
      m.map === map &&
      (date === 'all' || m.dates.includes(date))
    )

    setAggregate(null)
    setProgress(0)
    setAggregateError('')

    async function loadAggregate() {
      const players: Match['players'] = []

      let humans = 0
      let bots = 0
      let eventCount = 0
      let duration = 0

      for (let i = 0; i < sessions.length; i += 12) {
        const batch = sessions.slice(i, i + 12)

        const results = await Promise.all(
          batch.map(async session => {
            const response = await fetch(
              `/data/matches/${session.id}.json`,
              { signal: controller.signal }
            )

            if (!response.ok) {
              throw new Error(`Cannot load ${session.id}`)
            }

            return await response.json() as Match
          })
        )

        if (controller.signal.aborted) return

        for (const item of results) {
          humans += item.humans
          bots += item.bots
          eventCount += item.eventCount
          duration = Math.max(duration, item.duration)

          for (const player of item.players) {
            players.push({
              ...player,
              id: `${item.id}-${player.id}`
            })
          }
        }

        setProgress(Math.round(
          Math.min(i + 12, sessions.length) /
          sessions.length * 100
        ))
      }

      if (controller.signal.aborted) return

      setAggregate({
        id: 'aggregate',
        map,
        date,
        dates: [...new Set(sessions.flatMap(m => m.dates))],
        duration,
        humans,
        bots,
        eventCount,
        players
      })
    }

    if (sessions.length) {
      loadAggregate().catch(e => {
        if (!controller.signal.aborted) {
          setAggregateError(e.message)
        }
      })
    }

    return () => controller.abort()
  }, [scope, index, map, date])

  const activeMatch = scope === 'aggregate'
    ? aggregate : match

  return (
    <div className="app">

      <header className="header">
        <div className="brand">
          <Crosshair size={30} />
          <div>
            <h1>LILA <span>ATLAS</span></h1>
            <small>PLAYER JOURNEY INTELLIGENCE</small>
          </div>
        </div>

        <div className="status">
          <span className="status-dot" />
          TELEMETRY EXPLORER
        </div>
      </header>

      <div className="workspace">

        <aside className="sidebar">
          <p className="section-label">EXPLORER</p>

          <label><Map size={15}/> Game map</label>
          <select value={map}
            onChange={e => setMap(e.target.value)}>
            {Object.entries(mapNames).map(([id, name]) =>
              <option key={id} value={id}>{name}</option>
            )}
          </select>

          <label><Calendar size={15}/> Date</label>
          <select value={date}
            onChange={e => setDate(e.target.value)}>
            <option value="all">All dates</option>
            {[10, 11, 12, 13, 14].map(d =>
              <option key={d} value={`2026-02-${d}`}>
                February {d}{d === 14 ? ' (Partial)' : ''}
              </option>
            )}
          </select>

          <hr />

          <p className="section-label">ANALYSIS SCOPE</p>

          <select value={scope}
            onChange={e => {
              const next = e.target.value as 'single' | 'aggregate'
              setScope(next)
              setPlaying(false)
              setSelectedPlayer('all')

              if (next === 'aggregate') {
                setAggregate(null)
                setProgress(0)
                setHeatmapMode('traffic')
                setShowHumans(true)
                setShowBots(false)
              } else {
                setHeatmapMode('none')
                setShowHumans(true)
                setShowBots(true)
              }
            }}>
            <option value="single">Individual match</option>
            <option value="aggregate">Aggregate analysis</option>
          </select>

          {scope === 'single' && <>
          <label><Activity size={15}/> Match</label>
          <select value={matchId}
            onChange={e => setMatchId(e.target.value)}>
            {!filtered.length && <option value="">No matches</option>}
            {filtered.map(m =>
              <option key={m.id} value={m.id}>
                {m.id} · {m.humans}H / {m.bots}B
              </option>
            )}
          </select>

          </>}

          <p className="muted">
            {filtered.length} matching sessions
          </p>

          <hr />

          <p className="section-label">
            <Layers size={15}/> MAP LAYERS
          </p>

          <label className="toggle">
            <input type="checkbox" checked={showHumans}
              onChange={e => setShowHumans(e.target.checked)}/>
            <span className="dot human"/>
            Human players
          </label>

          <label className="toggle">
            <input type="checkbox" checked={showBots}
              onChange={e => setShowBots(e.target.checked)}/>
            <span className="dot bot"/>
            Bots
          </label>

          <hr />

          {scope === 'single' && <>
          <p className="section-label">PLAYER SELECTION</p>

          <select
            value={selectedPlayer}
            onChange={e => setSelectedPlayer(e.target.value)}
          >
            <option value="all">All players</option>
            {match?.players.map((player, i) => (
              <option key={player.id} value={player.id}>
                {player.isBot ? 'Bot' : 'Human'} {i + 1}
                {' · '}{player.id.slice(0, 8)}
              </option>
            ))}
          </select>

          <hr />

          </>}

          <p className="section-label">EVENT FILTERS</p>

          {[
            {label: 'Kills', events: ['Kill', 'BotKill']},
            {label: 'Deaths', events: ['Killed', 'BotKilled']},
            {label: 'Loot', events: ['Loot']},
            {label: 'Storm deaths', events: ['KilledByStorm']}
          ].map(group => (
            <label className="toggle" key={group.label}>
              <input
                type="checkbox"
                checked={group.events.every(
                  event => !hiddenEvents.includes(event)
                )}
                onChange={e => {
                  const checked = e.target.checked
                  setHiddenEvents(previous =>
                    checked
                      ? previous.filter(
                          event => !group.events.includes(event)
                        )
                      : [...new Set([...previous, ...group.events])]
                  )
                }}
              />
              {group.label}
            </label>
          ))}

          <hr />

          <p className="section-label">VISUALIZATION MODE</p>

          <select
            value={heatmapMode}
            onChange={e =>
              setHeatmapMode(e.target.value as HeatmapMode)
            }
          >
            {scope === 'single' &&
              <option value="none">Player journeys</option>
            }
            <option value="kills">Kill heatmap</option>
            <option value="deaths">Death heatmap</option>
            <option value="loot">Loot heatmap</option>
            <option value="traffic">Movement heatmap</option>
          </select>

          {heatmapMode !== 'none' && (
            <div className="heatmap-settings">
              <label>
                Heatmap radius: {heatmapRadius}
              </label>

              <input
                type="range"
                min={10}
                max={80}
                value={heatmapRadius}
                onChange={e =>
                  setHeatmapRadius(Number(e.target.value))
                }
              />

              <div className="heatmap-gradient" />

              <div className="heatmap-labels">
                <span>Low density</span>
                <span>High density</span>
              </div>
            </div>
          )}

          <hr />

          <p className="section-label">EVENT LEGEND</p>

          <div className="legend">
            <span style={{color:'#ff5263'}}>○</span> Kill events
          </div>
          <div className="legend">
            <span style={{color:'#ffffff'}}>×</span> Death events
          </div>
          <div className="legend">
            <span style={{color:'#facc15'}}>◆</span> Loot
          </div>
          <div className="legend">
            <span style={{color:'#b58aff'}}>▲</span> Storm death
          </div>

          <div className="sidebar-footer">
            LILA BLACK<br/>
            February 10–14, 2026
          </div>
        </aside>

        <main className="main">

          <nav className="dashboard-tabs">
            <button
              className={activeTab === 'explorer' ? 'active' : ''}
              onClick={() => setActiveTab('explorer')}>
              <Map size={16}/>
              Journey Explorer
            </button>

            <button
              className={activeTab === 'analytics' ? 'active' : ''}
              onClick={() => {
                setPlaying(false)
                setActiveTab('analytics')
              }}>
              <Activity size={16}/>
              Match Analytics
            </button>
          </nav>

          <div className="page-title">
            <div>
              <p className="section-label">
                {scope === 'aggregate'
                  ? 'AGGREGATE ANALYSIS'
                  : 'MATCH ANALYSIS'}
              </p>
              <h2>{mapNames[map]}</h2>
            </div>
            <span className="match-tag">{scope === 'aggregate'
              ? `${filtered.length} sessions`
              : matchId || '—'}</span>
          </div>

          <div className="stats">
            {[
              {label:scope === 'aggregate' ? 'Human appearances' : 'Human players', value:activeMatch?.humans, icon:Users},
              {label:scope === 'aggregate' ? 'Bot appearances' : 'Bots', value:activeMatch?.bots, icon:Bot},
              {label:'Recorded events', value:activeMatch?.eventCount, icon:Activity},
              {label:scope === 'aggregate' ? 'Sessions analyzed' : 'Observed duration',
               value:scope === 'aggregate'
                 ? aggregate ? filtered.length : '—'
                 : match ? formatTime(match.duration) : '—',
               icon:Crosshair}
            ].map(s =>
              <div className="stat" key={s.label}>
                <s.icon size={18}/>
                <small>{s.label}</small>
                <strong>{s.value ?? '—'}</strong>
              </div>
            )}
          </div>

          {scope === 'single' && error &&
            <p role="alert">{error}</p>}
          {scope === 'aggregate' && aggregateError &&
            <p role="alert">{aggregateError}</p>}

          {activeMatch ? (
            activeTab === 'analytics' ? (
              <MatchAnalytics match={activeMatch} />
            ) : (
            <div className="map-panel">
              <div className="panel-header">
                <span><Map size={16}/> {scope === 'aggregate'
                   ? 'AGGREGATE HEATMAP'
                   : 'JOURNEY VISUALIZATION'}</span>
                <small>TOP-DOWN VIEW</small>
              </div>

              <MapCanvas
                match={activeMatch}
                time={scope === 'aggregate'
                  ? Number.POSITIVE_INFINITY : time}
                showHumans={showHumans}
                showBots={showBots}
                heatmapMode={heatmapMode}
                heatmapRadius={heatmapRadius}
                selectedPlayer={scope === 'aggregate'
                  ? 'all' : selectedPlayer}
                hiddenEvents={hiddenEvents}
              />

              {scope === 'single' && match && (
              <div className="playback">
                <div className="playback-title">
                  <span>MATCH PLAYBACK</span>
                  <strong>
                    {formatTime(time)} / {formatTime(match.duration)}
                  </strong>
                </div>

                <div className="playback-controls">
                  <button title="Restart"
                    onClick={() => {
                      setPlaying(false)
                      setTime(0)
                    }}>
                    <RotateCcw size={18}/>
                  </button>

                  <button className="play-button"
                    title={playing ? 'Pause' : 'Play'}
                    onClick={() => {
                      if (time >= match.duration) setTime(0)
                      setPlaying(!playing)
                    }}>
                    {playing ? <Pause size={18}/> : <Play size={18}/>}
                  </button>

                  <input aria-label="Match timeline"
                    type="range"
                    min={0}
                    max={match.duration}
                    step={0.1}
                    value={time}
                    onChange={e => setTime(Number(e.target.value))}
                  />

                  <select aria-label="Playback speed"
                    value={speed}
                    onChange={e => setSpeed(Number(e.target.value))}>
                    {[0.5, 1, 2, 4, 8].map(s =>
                      <option key={s} value={s}>{s}x</option>
                    )}
                  </select>
                </div>
              </div>
              )}

              {scope === 'aggregate' && (
                <div className="playback">
                  <div className="playback-title">
                    <span>AGGREGATE HEATMAP</span>
                    <strong>{filtered.length} sessions</strong>
                  </div>
                  <p className="muted">
                    Relative event density across selected sessions.
                    Use map layers to compare humans and bots.
                  </p>
                </div>
              )}
            </div>
            )
          ) : (
            <div className="empty">
              {scope === 'aggregate'
                ? aggregateError
                  ? 'Unable to load aggregate data'
                  : filtered.length
                    ? `Analyzing sessions... ${progress}%`
                    : 'No matching sessions'
                : matchId
                  ? 'Loading match...'
                  : 'No match selected'}
            </div>
          )}

          <footer>
            LILA ATLAS · Level Design Analytics
          </footer>

        </main>
      </div>
    </div>
  )
}
