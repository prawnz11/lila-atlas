# LILA Atlas — Architecture

## 1. Technology Stack

| Technology | Purpose and rationale |
|---|---|
| Python, Pandas, PyArrow | Efficient Parquet ingestion and preprocessing |
| Pillow | Minimap image optimization using WebP |
| React | Modular, interactive dashboard components |
| TypeScript | Type safety and consistent data structures |
| HTML Canvas | Efficient rendering of player paths, events and heatmaps |
| Recharts | Interactive gameplay analytics charts |
| Vite | Fast development and optimized production builds |
| Netlify | Static application deployment |

## 2. Data Flow

Raw Parquet Files
    -> Python Preprocessing
    -> Cleaning and Player Classification
    -> Coordinate and Timestamp Normalization
    -> Match-specific JSON Files
    -> React Dashboard
    -> Canvas Visualizations and Analytics

The pipeline processes 1,243 source files containing
89,104 original events. After removing 1,420 duplicate
rows, 87,684 events across 796 matches remain.

Match-specific JSON files allow the frontend to load
individual matches without loading the entire dataset.

Original player and match identifiers are replaced
with local aliases.

## 3. World-to-Minimap Mapping

The game provides three-dimensional coordinates.
For top-down visualization, only X and Z are used.
The Y coordinate represents elevation.

Each map has its own scale and coordinate origin.

| Map | Scale | Origin X | Origin Z |
|---|---:|---:|---:|
| Ambrose Valley | 900 | -370 | -473 |
| Grand Rift | 581 | -290 | -290 |
| Lockdown | 1000 | -500 | -500 |

Coordinate transformation:

    u = (x - origin_x) / scale
    v = (z - origin_z) / scale

    pixel_x = u * 1024
    pixel_y = (1 - v) * 1024

The vertical axis is inverted because image coordinates
start at the top-left corner.

For Ambrose Valley, world coordinates
(-301.45, -355.55) map to approximately (78, 890).

Validation confirmed zero out-of-bounds coordinates.

## 4. Assumptions and Ambiguities

- Numeric user IDs identify bots; UUIDs identify humans.
  Classification uses identifiers rather than event names.
- Timestamp differences are normalized relative to the
  earliest recorded event in each match. The conversion
  factor is retained to reproduce observed match durations.
- Observed duration may differ from actual match duration.
- Kill and death records are counted separately rather
  than treated as unique combat encounters.
- February 14 represents a partial collection day.
- Position samples indicate recorded activity, not distance
  travelled or exact player occupancy.

## 5. Major Trade-offs

| Decision | Alternative | Rationale |
|---|---|---|
| Preprocessed JSON | Live Parquet queries | Simpler deployment and faster interaction |
| Canvas | SVG or DOM elements | Efficient rendering of dense player paths |
| Match-specific files | Single large JSON | Reduced initial data loading |
| 8x8 spatial grid | Complex spatial clustering | Interpretable regions for level designers |
| Static hosting | Backend server | Lower infrastructure complexity |
| Relative heatmaps | Absolute density comparisons | Easier exploration within selected filters |

Production telemetry and minimaps are excluded from the
public source repository. Deployment access must respect
the original dataset's sharing permissions.
