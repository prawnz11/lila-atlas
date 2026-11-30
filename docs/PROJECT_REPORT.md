# LILA Atlas - Project Report

## 1. Problem Statement

Understanding player behaviour is important for level
designers when evaluating game maps. Raw gameplay
telemetry is difficult to interpret without appropriate
visualization tools.

LILA Atlas provides an interactive dashboard to explore
player journeys, combat events, loot collection and
spatial gameplay patterns in LILA BLACK.

## 2. Dataset Overview

The dataset covers February 10-14, 2026.

- Total matches: 796
- Total recorded events: 87,684
- Human player appearances: 781
- Bot appearances: 461
- Average observed match duration: 408.42 seconds

Three game maps are included:

- Ambrose Valley: 566 matches
- Lockdown: 171 matches
- Grand Rift: 59 matches

## 3. Implementation

Python scripts are used to inspect and preprocess
the original gameplay telemetry into JSON files.

World coordinates are converted into minimap
coordinates using map-specific origins and scales.

The frontend is developed using React, TypeScript
and Vite.

HTML Canvas is used to render player paths,
event markers and heatmaps. Recharts is used
to display gameplay statistics.

## 4. Journey Explorer

The Journey Explorer allows users to:

- Select maps, dates and matches.
- View human and bot movement paths.
- Select individual players.
- Filter gameplay events.
- Replay matches at different speeds.
- Zoom and pan across the map.
- Visualize event concentration using heatmaps.
- Analyse individual or aggregated matches.

## 5. Match Analytics

The analytics dashboard provides:

- Combat and loot event counts.
- Event distribution charts.
- Activity over time.
- Human and bot comparisons.
- Spatial hotspot detection.
- Level design observations.

The map is divided into an 8x8 grid.
Events are assigned to regions based on their
coordinates. Regions are ranked according to
their recorded activity.

## 6. Key Findings

### Map Distribution

Ambrose Valley accounts for approximately 71.1%
of the recorded matches. Lockdown accounts for
21.5%, while Grand Rift accounts for 7.4%.

The dataset is therefore unevenly distributed
across the three maps.

### Movement Activity

A total of 72,912 position samples were recorded,
representing approximately 83.2% of all events.

Movement visualization is useful for identifying
commonly visited areas and potential bottlenecks.

### Loot Collection

Of the 11,648 recorded loot events, 11,544 were
associated with human players and 104 with bots.

Humans recorded approximately 14.78 loot events
per player appearance, compared with 0.23 for bots.

This indicates a substantial difference in recorded
loot activity between the two groups.

### Combat Activity

The dataset contains 2,384 kill events, 701
non-storm death events and 39 storm death events.

Combat hotspots can help level designers identify
regions that may require further investigation.

Kill and death records are counted separately and
are not assumed to represent unique encounters.

### Spatial Analysis

For example, in match-0586 on Ambrose Valley,
region D4 recorded 10 combat events and 179
position samples.

This suggests that the region may be worth
investigating for frequently used routes,
combat concentration and potential bottlenecks.

## 7. Design Decisions

Canvas was selected to render map overlays and
multiple player paths without creating a large
number of HTML elements.

Heatmaps provide a visual representation of
relative gameplay event concentration.

The 8x8 grid provides a simple and interpretable
method of comparing activity across map regions.

Per-player appearance averages are used to account
for differences in human and bot population sizes.

## 8. Limitations

- Position samples do not represent actual distance
  travelled.
- Player appearances are not unique player counts.
- Recorded events may not capture every gameplay action.
- Map sample sizes are unequal.
- Heatmaps represent relative event concentration.
- Low activity does not necessarily indicate poor
  level design.
- Observed differences may be influenced by match
  duration and telemetry recording behaviour.
- Statistical observations do not establish causation.

## 9. Future Improvements

- Comparison of activity across different dates.
- Distance travelled estimation.
- Improved identification of playable map regions.
- Performance optimization for larger datasets.
- Exportable analytics reports.

## 10. Conclusion

LILA Atlas converts raw gameplay telemetry into
interactive visualizations and understandable
gameplay statistics.

The tool helps level designers explore player
behaviour, identify activity hotspots and select
areas for further investigation.

