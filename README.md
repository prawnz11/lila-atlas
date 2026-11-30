# LILA Atlas

## Live Deployment

**[Launch LILA Atlas](https://warm-toffee-6f6abc.netlify.app)**

An interactive gameplay telemetry and level design analytics dashboard for LILA BLACK.


A player journey visualization and gameplay analytics
dashboard for LILA BLACK.

## Overview

LILA Atlas helps level designers explore player movement,
combat activity, loot collection and gameplay patterns
using recorded match telemetry.

The dashboard provides two main views: Journey Explorer
and Match Analytics.

## Features

### Journey Explorer

- Interactive top-down map visualization
- Map, date and match filters
- Individual and aggregate match analysis
- Human and bot movement paths
- Individual player selection
- Kill, death, loot and storm death markers
- Match playback with adjustable speed
- Interactive zoom and pan
- Movement, combat and loot heatmaps

### Match Analytics

- Combat and loot statistics
- Event distribution charts
- Activity over time
- Human vs bot comparison
- Spatial hotspot detection using an 8x8 grid
- Level design observations

## Technology Stack

- React
- TypeScript
- Vite
- HTML Canvas
- CSS
- Recharts
- Lucide React
- Python for data preprocessing

## Installation

Install the required dependencies:

    npm install

Start the development server:

    npm run dev

Open http://localhost:5173 in your browser.

## Production Build

    npm run build

To preview the production build:

    npm run preview

## Data Processing

The gameplay telemetry is preprocessed into JSON files
for use by the frontend application.

Match data is loaded based on the selected map,
date and analysis scope.

## Analysis Approach

Gameplay events are grouped by event type, player type,
time interval and spatial region.

The hotspot analysis divides the map into 64 regions
and counts recorded events within each region.

Level design observations are generated using these
event counts and spatial distributions.

## Limitations

- Movement events represent recorded position samples,
  not actual distance travelled.
- Heatmaps show relative event concentration.
- Low activity does not necessarily indicate poor
  level design.
- Observations identify areas for further investigation
  rather than establishing causation.
- Results depend on the completeness of the telemetry.

