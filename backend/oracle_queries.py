"""Oracle SQL analytical query catalog and verified execution against cleaned data."""

from __future__ import annotations

import re
import sqlite3
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SQLITE_DB = PROJECT_ROOT / "data" / "clean" / "spotify_analytics.db"

ORACLE_QUERY_CATALOG: list[dict[str, str]] = [
    {
        "id": "Q1",
        "title": "Top 10 Artists by Average Popularity",
        "purpose": "Ranks artists with at least 5 unique tracks by mean Spotify popularity (0-100) since stream counts are not present in the source CSV.",
        "oracle_sql": """SELECT
    RANK() OVER (ORDER BY AVG(popularity) DESC, COUNT(*) DESC) AS artist_rank,
    primary_artist,
    COUNT(*)                  AS unique_tracks,
    ROUND(AVG(popularity), 2) AS avg_popularity,
    MAX(popularity)           AS peak_popularity,
    ROUND(AVG(energy), 3)     AS avg_energy,
    ROUND(AVG(valence), 3)    AS avg_valence
FROM spotify_tracks
GROUP BY primary_artist
HAVING COUNT(*) >= 5
ORDER BY avg_popularity DESC, unique_tracks DESC
FETCH FIRST 10 ROWS ONLY;""",
    },
    {
        "id": "Q2",
        "title": "Top 10 Most Popular Genres",
        "purpose": "Identifies the highest-performing genres using deduplicated (track_id, track_genre) mappings across all 114 genres.",
        "oracle_sql": """SELECT
    RANK() OVER (ORDER BY AVG(popularity) DESC) AS genre_rank,
    track_genre,
    COUNT(*)                    AS track_count,
    ROUND(AVG(popularity), 2)   AS avg_popularity,
    MAX(popularity)             AS peak_popularity,
    ROUND(AVG(danceability), 3) AS avg_danceability,
    ROUND(AVG(energy), 3)       AS avg_energy
FROM spotify_track_genres
GROUP BY track_genre
ORDER BY avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;""",
    },
    {
        "id": "Q3",
        "title": "Audio Feature Profile of Top 10 Genres",
        "purpose": "Compares average danceability, energy, acousticness, valence, tempo, and loudness across the top 10 genres.",
        "oracle_sql": """SELECT
    track_genre,
    ROUND(AVG(popularity), 2)   AS avg_popularity,
    ROUND(AVG(danceability), 3) AS avg_danceability,
    ROUND(AVG(energy), 3)       AS avg_energy,
    ROUND(AVG(acousticness), 3) AS avg_acousticness,
    ROUND(AVG(valence), 3)      AS avg_valence,
    ROUND(AVG(tempo), 1)        AS avg_tempo,
    ROUND(AVG(loudness), 2)     AS avg_loudness
FROM spotify_track_genres
GROUP BY track_genre
ORDER BY avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;""",
    },
    {
        "id": "Q4",
        "title": "Popularity Tier Distribution & Audio Evolution",
        "purpose": "Measures catalog share and audio characteristics across popularity tiers (documented alternative because release_date is absent in dataset.csv).",
        "oracle_sql": """SELECT
    popularity_tier,
    COUNT(*)                                          AS track_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_of_catalog,
    ROUND(AVG(danceability), 3)                       AS avg_danceability,
    ROUND(AVG(energy), 3)                             AS avg_energy,
    ROUND(AVG(acousticness), 3)                       AS avg_acousticness,
    ROUND(AVG(instrumentalness), 3)                   AS avg_instrumentalness,
    ROUND(AVG(valence), 3)                            AS avg_valence
FROM spotify_tracks
GROUP BY popularity_tier
ORDER BY popularity_tier;""",
    },
    {
        "id": "Q5",
        "title": "Explicit vs. Non-Explicit Track Comparison",
        "purpose": "Uses CASE expression to compare popularity, energy, and speechiness between explicit and clean catalog tracks.",
        "oracle_sql": """SELECT
    CASE WHEN explicit = 1 THEN 'Explicit' ELSE 'Clean / Non-Explicit' END AS content_rating,
    COUNT(*)                    AS track_count,
    ROUND(AVG(popularity), 2)   AS avg_popularity,
    ROUND(AVG(danceability), 3) AS avg_danceability,
    ROUND(AVG(energy), 3)       AS avg_energy,
    ROUND(AVG(speechiness), 3)  AS avg_speechiness
FROM spotify_tracks
GROUP BY CASE WHEN explicit = 1 THEN 'Explicit' ELSE 'Clean / Non-Explicit' END
ORDER BY avg_popularity DESC;""",
    },
    {
        "id": "Q6",
        "title": "Top 10 Artists by Catalog Volume",
        "purpose": "Compares prolific catalog volume against average popularity so high-volume artists can be contrasted with hit-rate leaders.",
        "oracle_sql": """SELECT
    RANK() OVER (ORDER BY COUNT(*) DESC, AVG(popularity) DESC) AS volume_rank,
    primary_artist,
    COUNT(*)                  AS unique_tracks,
    ROUND(AVG(popularity), 2) AS avg_popularity,
    MAX(popularity)           AS peak_popularity
FROM spotify_tracks
GROUP BY primary_artist
ORDER BY unique_tracks DESC, avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;""",
    },
]


def _oracle_to_sqlite_exec(oracle_sql: str) -> str:
    """Adapt Oracle FETCH FIRST N ROWS ONLY clause for local SQLite mirror verification."""
    sql = oracle_sql.strip().rstrip(";")
    return re.sub(r"FETCH\s+FIRST\s+(\d+)\s+ROWS\s+ONLY", r"LIMIT \1", sql, flags=re.IGNORECASE)


def execute_oracle_catalog() -> list[dict[str, Any]]:
    """Run each catalog query against the local SQLite mirror and return real rows."""
    conn = sqlite3.connect(SQLITE_DB)
    conn.row_factory = sqlite3.Row
    results: list[dict[str, Any]] = []
    try:
        for item in ORACLE_QUERY_CATALOG:
            exec_sql = _oracle_to_sqlite_exec(item["oracle_sql"])
            cur = conn.execute(exec_sql)
            rows = [dict(r) for r in cur.fetchall()]
            columns = list(rows[0].keys()) if rows else []
            results.append(
                {
                    "id": item["id"],
                    "title": item["title"],
                    "purpose": item["purpose"],
                    "oracle_sql": item["oracle_sql"],
                    "execution_engine": "Verified locally via SQLite mirror of Oracle schema (Oracle .sql scripts in sql/oracle/)",
                    "columns": columns,
                    "rows": rows,
                }
            )
    finally:
        conn.close()
    return results
