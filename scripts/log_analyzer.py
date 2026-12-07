
from pathlib import Path
from datetime import datetime

LOG_FILE = Path(r"C:\\Users\\naege\\Downloads\\bot_logs.txt")

HEALTH_KEYWORDS = [
    "health",
    "healthcheck",
    "ping",
    "alive"
]

entries = []
health_count = 0

with open(LOG_FILE, "r", encoding="utf-8") as f:
    for line in f:
        line = line.rstrip()
        
        if not line:
            continue

        lower = line.lower()

        if any(keyword in lower for keyword in HEALTH_KEYWORDS):
            health_count += 1
            continue

        entries.append(line)


print("========== LOG STATISTICS ==========")

print(f"Total non-health entries: {len(entries)}")
print(f"Health-check entries:     {health_count}")
print(f"Total lines:              {len(entries) + health_count}")

if entries:
    print("\nFirst non-health entry:")
    print(entries[0])

    print("\nLast non-health entry:")
    print(entries[-1])

    print("\nLog period:")
    print(f"From: {entries[0]}")
    print(f"To:   {entries[-1]}")

    # Extract timestamps if possible
    timestamps = []

    for entry in entries:
        try:
            # Assumes timestamp is at the beginning:
            # 2026-12-07 07:30:15 ...
            timestamp = datetime.fromisoformat(entry[:19])
            timestamps.append(timestamp)
        except ValueError:
            pass

    if len(timestamps) >= 2:
        duration = timestamps[-1] - timestamps[0]
        avg_interval = duration.total_seconds() / (len(timestamps) - 1)

        print(f"\nDuration: {duration}")
        print(f"Average interval: {avg_interval:.2f} seconds")
    else:
        print("\nCould not extract enough timestamps.")
else:
    print("\nNo non-health entries found.")

print("====================================")
