from pathlib import Path
import json
import pandas as pd
import pyarrow.parquet as pq
from PIL import Image

DATA_DIR = Path("data/player_data")
OUTPUT_DIR = Path("public/data")

MAP_CONFIG = {
    "AmbroseValley": {
        "scale": 900,
        "origin_x": -370,
        "origin_z": -473,
        "image": "AmbroseValley_Minimap.png"
    },
    "GrandRift": {
        "scale": 581,
        "origin_x": -290,
        "origin_z": -290,
        "image": "GrandRift_Minimap.png"
    },
    "Lockdown": {
        "scale": 1000,
        "origin_x": -500,
        "origin_z": -500,
        "image": "Lockdown_Minimap.jpg"
    }
}

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
(OUTPUT_DIR / "matches").mkdir(exist_ok=True)
(OUTPUT_DIR / "minimaps").mkdir(exist_ok=True)

print("Loading gameplay data...")

files = sorted(DATA_DIR.glob("February_*/*.nakama-0"))

frames = []

for file in files:
    df = pq.read_table(file).to_pandas()
    df["date"] = file.parent.name.replace(
        "February_", "2026-02-"
    )
    frames.append(df)

if not frames:
    raise RuntimeError("No gameplay files found")

data = pd.concat(frames, ignore_index=True)

print("Files loaded:", len(files))
print("Original events:", len(data))

# Decode binary event names
data["event"] = data["event"].apply(
    lambda x: x.decode("utf-8")
    if isinstance(x, bytes) else x
)

# Remove exact duplicate rows
data = data.drop_duplicates().copy()

print("Events after cleaning:", len(data))

# Identify bots independently of event names
data["user_id"] = data["user_id"].astype(str)

data["is_bot"] = data["user_id"].str.fullmatch(
    r"\d+"
)

# Replace original player IDs with local aliases
user_ids = sorted(data["user_id"].unique())

aliases = {
    uid: f"BOT-{i+1:04d}" if uid.isdigit()
    else f"PLAYER-{i+1:04d}"
    for i, uid in enumerate(user_ids)
}

data["player_id"] = data["user_id"].map(aliases)

# Convert world coordinates into minimap coordinates
print("Mapping world coordinates...")

data["pixel_x"] = float("nan")
data["pixel_y"] = float("nan")

for map_id, config in MAP_CONFIG.items():

    mask = data["map_id"] == map_id

    u = (
        data.loc[mask, "x"] - config["origin_x"]
    ) / config["scale"]

    v = (
        data.loc[mask, "z"] - config["origin_z"]
    ) / config["scale"]

    data.loc[mask, "pixel_x"] = u * 1024

    data.loc[mask, "pixel_y"] = (1 - v) * 1024

# Validate coordinate mapping
invalid = (
    ~data["pixel_x"].between(0, 1024)
    | ~data["pixel_y"].between(0, 1024)
)

print("Invalid map coordinates:", int(invalid.sum()))

if invalid.any():
    raise ValueError("Unexpected map coordinates found")

# Normalize timestamps within each match
data["ts"] = pd.to_datetime(data["ts"])

match_start = data.groupby("match_id")["ts"].transform("min")

data["time"] = (
    data["ts"] - match_start
).dt.total_seconds() * 1000

data = data.sort_values(
    ["match_id", "player_id", "time"]
)

# Export match-specific JSON files
print("Exporting matches...")

match_index = []

for index, (match_id, match) in enumerate(
    data.groupby("match_id"), start=1
):

    if match["map_id"].nunique() != 1:
        raise ValueError(f"Multiple maps in match {match_id}")

    safe_id = f"match-{index:04d}"

    players = []

    for player_id, player in match.groupby("player_id"):

        events = []

        for row in player.itertuples():

            events.append({
                "x": round(float(row.pixel_x), 2),
                "y": round(float(row.pixel_y), 2),
                "t": round(float(row.time), 3),
                "event": row.event
            })

        players.append({
            "id": player_id,
            "isBot": bool(player["is_bot"].iloc[0]),
            "events": events
        })

    summary = {
        "id": safe_id,
        "map": str(match["map_id"].iloc[0]),
        "date": str(match["date"].min()),
        "dates": sorted(match["date"].unique().tolist()),
        "duration": round(float(match["time"].max()), 3),
        "humans": int(
            match.loc[~match["is_bot"], "player_id"].nunique()
        ),
        "bots": int(
            match.loc[match["is_bot"], "player_id"].nunique()
        ),
        "eventCount": len(match)
    }

    match_index.append(summary)

    match_data = {
        **summary,
        "players": players
    }

    with open(
        OUTPUT_DIR / "matches" / f"{safe_id}.json",
        "w"
    ) as f:
        json.dump(
            match_data, f,
            separators=(",", ":"),
            allow_nan=False
        )

# Export match index
with open(OUTPUT_DIR / "index.json", "w") as f:
    json.dump(match_index, f, separators=(",", ":"))

# Optimize minimap images
print("Optimizing minimaps...")

for map_id, config in MAP_CONFIG.items():

    source = DATA_DIR / "minimaps" / config["image"]

    image = Image.open(source).convert("RGB")

    image = image.resize(
        (1024, 1024),
        Image.Resampling.LANCZOS
    )

    image.save(
        OUTPUT_DIR / "minimaps" / f"{map_id}.webp",
        "WEBP",
        quality=90
    )

# Export map configuration
with open(OUTPUT_DIR / "maps.json", "w") as f:
    json.dump(MAP_CONFIG, f, indent=2)

print("\n========== PROCESSING COMPLETE ==========")
print("Total matches:", len(match_index))
print("Total cleaned events:", len(data))
print("Total players and bots:", len(user_ids))
print("Output directory:", OUTPUT_DIR)

