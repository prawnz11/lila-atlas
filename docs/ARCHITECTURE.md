# LILA Atlas - System Architecture

## 1. Architecture Overview

LILA Atlas is a client-side gameplay telemetry
visualization and level design analytics application.

The system consists of three primary layers:

- Data ingestion and preprocessing
- Structured data storage
- Interactive visualization and analytics

## 2. Data Pipeline

Raw Apache Parquet Files
        |
        v
Python Data Processing
        |
        v
Data Cleaning and Deduplication
        |
        v
Player Identification and Aliasing
        |
        v
Coordinate and Timestamp Normalization
        |
        v
Match-specific JSON Files
        |
        v
React + TypeScript Dashboard
        |
        v
Visualization, Analytics and Design Insights

## 3. Data Processing Layer

The Python preprocessing pipeline uses Pandas,
PyArrow and Pillow to:

- Read 1,243 Parquet files.
- Decode binary event labels.
- Remove 1,420 duplicate event rows.
- Identify human players and bots.
- Replace original identifiers with local aliases.
- Transform world coordinates into minimap coordinates.
- Normalize timestamps relative to match start.
- Generate match-specific JSON files.
- Optimize minimap images using WebP.

The resulting dataset contains 796 matches and
87,684 cleaned gameplay events.

## 4. Data Storage Layer

Processed data is stored locally as static JSON.

- index.json: Match metadata and selection information.
- maps.json: Map configuration and coordinate parameters.
- matches/: Individual match telemetry.
- minimaps/: Optimized map images.

Match-specific files allow individual sessions to be
loaded without requiring the entire dataset at once.

## 5. Application Layer

The frontend is built using:

- React
- TypeScript
- Vite
- Recharts
- Lucide React
- CSS

The application provides:

- Interactive player journey visualization
- Human and bot filtering
- Match and date selection
- Individual and aggregate match analysis
- Event filtering
- Combat and loot analytics
- Human versus bot comparison
- Spatial hotspot analysis
- Level design insights

## 6. Spatial Analysis

World coordinates are transformed into a
1024 x 1024 minimap coordinate system.

The spatial analysis divides each map into
64 regions using an 8 x 8 grid.

Movement, combat and loot activity are aggregated
within these regions to identify spatial patterns.

## 7. Privacy and Data Handling

Original player identifiers are replaced with
local aliases.

Raw gameplay data, processed telemetry, generated
assets and local backups are excluded from the
public GitHub repository.

Aliasing reduces direct identifier exposure but
does not guarantee complete anonymization.

## 8. Reproducibility

The preprocessing pipeline was executed independently
and its generated output was compared against the
existing application data.

The recursive file comparison returned no differences.

Validation results:

- Original files: 1,243
- Original events: 89,104
- Cleaned events: 87,684
- Matches: 796
- Unique player and bot IDs: 339
- Invalid map coordinates: 0

## 9. Timestamp Handling

The supplied timestamps exhibit an unusual encoding.

The conversion retained by the pipeline reproduces
the existing observed match durations and event
intervals.

This interpretation is based on observed data
consistency and should be confirmed with the
dataset provider.

## 10. Architectural Trade-offs

A static client-side architecture was selected to
avoid unnecessary backend infrastructure.

Advantages:

- Simple local setup
- No database dependency
- Reproducible preprocessing
- Straightforward maintenance

Limitations:

- Large aggregate selections may increase browser
  memory and processing requirements.
- The system analyzes historical rather than
  live telemetry.
- Spatial activity does not establish causation.
- Local gameplay data is required to run the
  full dashboard.
- Public deployment requires authorization to
  distribute the underlying gameplay assets.

