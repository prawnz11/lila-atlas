from pathlib import Path
import pandas as pd
import pyarrow.parquet as pq

DATA_DIR = Path("data/player_data")
files = sorted(DATA_DIR.glob("February_*/*.nakama-0"))

print("Total files found:", len(files))

frames = []
errors = []

for file in files:
    try:
        df = pq.read_table(file).to_pandas()
        df["date"] = file.parent.name
        frames.append(df)
    except Exception as e:
        errors.append((str(file), str(e)))

if not frames:
    raise RuntimeError("No data files loaded.")

data = pd.concat(frames, ignore_index=True)

data["event"] = data["event"].apply(
    lambda x: x.decode("utf-8")
    if isinstance(x, bytes) else x
)

data["is_bot"] = data["user_id"].astype(str).str.fullmatch(r"\d+")

print("\n========== DATASET SUMMARY ==========")
print("Files loaded:", len(frames))
print("Failed files:", len(errors))
print("Total events:", len(data))
print("Unique users:", data["user_id"].nunique())
print("Unique matches:", data["match_id"].nunique())

print("\n========== DATA TYPES ==========")
print(data.dtypes)

print("\n========== SAMPLE ROWS ==========")
print(data.head().to_string())

print("\n========== EVENT DISTRIBUTION ==========")
print(data["event"].value_counts())

print("\n========== MAP DISTRIBUTION ==========")
print(data.groupby("map_id")["match_id"].nunique())

print("\n========== HUMANS VS BOTS ==========")
print(data.groupby("is_bot")["user_id"].nunique())

print("\n========== EVENTS BY PLAYER TYPE ==========")
print(pd.crosstab(data["event"], data["is_bot"]))

print("\n========== MISSING VALUES ==========")
print(data.isnull().sum())

print("\n========== COORDINATE RANGES ==========")
print(data.groupby("map_id")[["x", "y", "z"]].agg(
    ["min", "max"]
).to_string())

print("\n========== TIMESTAMP RANGE ==========")
print("Minimum:", data["ts"].min())
print("Maximum:", data["ts"].max())

print("\n========== EVENTS PER DAY ==========")
print(data.groupby("date").size())

print("\n========== DUPLICATE ROWS ==========")
print(data.duplicated().sum())

if errors:
    print("\n========== FILE ERRORS ==========")
    for error in errors[:5]:
        print(error)

print("\nData inspection complete!")
