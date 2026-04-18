from datetime import date, datetime, timedelta
from collections import defaultdict
import json

from kerykeion.astrological_subject_factory import AstrologicalSubjectFactory

import os
import time


START = date(1900, 1, 1)
END   = date.today()

# Dictionary:
# key = tuple of 7 signs
# value = list of dates sharing that sign pattern
fingerprints = defaultdict(list)

SIGN_BODIES = (
    'sun',
    'moon',
    'mercury',
    'venus',
    'mars',
    'jupiter',
    'saturn'
)

ACTIVE_POINTS = [
    'Sun',
    'Moon',
    'Mercury',
    'Venus',
    'Mars',
    'Jupiter',
    'Saturn'
]

SAMPLE_HOURS = [0, 6, 12, 18]


def get_sign_patterns_for_date(d):
    """Poll kerykeion multiple times on a single day and return time-specific patterns."""
    patterns = []

    for hour in SAMPLE_HOURS:
        subject = AstrologicalSubjectFactory.from_birth_data(
            name="test",
            year=d.year,
            month=d.month,
            day=d.day,
            hour=hour,
            minute=0,
            seconds=0,
            lng=0.0,
            lat=51.4769,
            tz_str="UTC",
            online=False,
            active_points=ACTIVE_POINTS,
            calculate_lunar_phase=False,
        )

        pattern = tuple(getattr(subject, body).sign for body in SIGN_BODIES)
        timestamp = datetime(d.year, d.month, d.day, hour, 0, 0)
        patterns.append((pattern, timestamp))

    return patterns


d = START
t = time.time()

while d <= END:
    try:
        print(d)
        for pattern, timestamp in get_sign_patterns_for_date(d):
            if d not in fingerprints[pattern]:
                fingerprints[pattern].append(d)
        print(time.time() - t)
        t = time.time()
        os.system('cls')

    except Exception as e:
        print(f"Error on {d}: {e}")

    d += timedelta(days=1)


# Write pattern date matches to a JSON file
output_data = []
for pattern, dates in fingerprints.items():
    output_data.append({
        'pattern': list(pattern),
        'dates': [date_item.isoformat() for date_item in dates]
    })

output_file = 'sign_patterns.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(output_data, f, indent=2)

print(f"Wrote {len(output_data)} sign patterns to {output_file}")
