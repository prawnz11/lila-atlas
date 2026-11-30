# LILA Atlas — Gameplay Insights

## Insight 1: Movement and Combat Concentration

### Observation

Certain regions show a concentration of both player
movement and combat activity.

### Supporting Evidence

In Ambrose Valley, match-0586, region D4 recorded:

- 179 position samples
- 10 combat events

The traffic and combat heatmaps allow these areas
to be investigated visually.

### Actionable Recommendations

- Inspect nearby routes, entrances and exits.
- Evaluate whether players have sufficient alternative paths.
- Review cover placement and combat opportunities.
- Compare the same region across multiple matches before
  making permanent map changes.

### Metrics to Track

- Combat events per region
- Death events per region
- Player traffic distribution
- Usage of alternative routes

### Why It Matters

Level designers can identify potential bottlenecks and
investigate whether combat concentration is intentional
or caused by restrictive map layouts.

This is a single-match observation and requires further
validation before changing the map.


## Insight 2: Humans and Bots Show Different Loot Activity

### Observation

Human players record considerably more loot activity
than bots.

### Supporting Evidence

Across the dataset:

| Metric | Humans | Bots |
|---|---:|---:|
| Player appearances | 781 | 461 |
| Recorded loot events | 11,544 | 104 |
| Loot events per appearance | 14.78 | 0.23 |

Humans account for approximately 99.1% of recorded
loot events.

### Actionable Recommendations

- Compare human and bot movement around loot locations.
- Investigate whether loot placement encourages players
  to explore different regions.
- Review bot navigation and looting behaviour if bots
  are intended to interact with loot.
- Test alternative loot placements in low-traffic areas.

### Metrics to Track

- Loot events per player appearance
- Loot events per minute
- Traffic around loot locations
- Distribution of player activity across regions

### Why It Matters

Loot placement can influence player movement, exploration
and combat opportunities. Understanding human and bot
behaviour separately helps designers evaluate whether
loot locations are serving their intended purpose.

Differences may also reflect bot design, session duration
or telemetry recording behaviour.


## Insight 3: Map Representation Is Uneven

### Observation

Ambrose Valley dominates the available gameplay dataset.

### Supporting Evidence

| Map | Matches | Percentage |
|---|---:|---:|
| Ambrose Valley | 566 | 71.1% |
| Lockdown | 171 | 21.5% |
| Grand Rift | 59 | 7.4% |

Ambrose Valley has approximately 9.6 times as many
recorded matches as Grand Rift.

### Actionable Recommendations

- Normalize event counts by match or player appearance
  when comparing maps.
- Evaluate each map using its own traffic and combat
  distribution.
- Collect additional gameplay samples for Grand Rift.
- Investigate map selection and rotation data before
  drawing conclusions about player preferences.

### Metrics to Track

- Combat events per match
- Storm deaths per player appearance
- Loot events per match
- Spatial coverage
- Match participation by map

### Why It Matters

Raw event totals can make heavily represented maps
appear more active or problematic than other maps.

Normalized comparisons help level designers evaluate
maps more fairly and prioritize further investigation.

The observed distribution does not establish that
players prefer Ambrose Valley, since map rotation and
matchmaking information are unavailable.


## Conclusion

LILA Atlas helps identify spatial activity patterns,
differences in recorded player behaviour and areas
requiring further investigation.

These findings provide starting points for level design
decisions rather than definitive causal conclusions.
