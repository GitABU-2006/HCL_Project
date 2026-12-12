"""FastAPI backend serving verified Spotify Tracks analytics, Track Explorer, and SQL insights."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.data_pipeline import run_pipeline
from backend.oracle_queries import execute_oracle_catalog

PROJECT_ROOT = Path(__file__).resolve().parent.parent
CLEAN_DIR = PROJECT_ROOT / "data" / "clean"
SUMMARY_PATH = CLEAN_DIR / "analytics_summary.json"
SQLITE_DB = CLEAN_DIR / "spotify_analytics.db"
FRONTEND_DIST = PROJECT_ROOT / "frontend" / "dist"

app = FastAPI(
    title="Music Streaming Trends Analysis API",
    description="Real-data analytics API for the Spotify Tracks Dataset",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

_SUMMARY_CACHE: dict[str, Any] | None = None


def get_summary() -> dict[str, Any]:
    """Load precomputed analytics summary (or run pipeline if missing)."""
    global _SUMMARY_CACHE
    if _SUMMARY_CACHE is None:
        if not SUMMARY_PATH.exists() or not SQLITE_DB.exists():
            _SUMMARY_CACHE = run_pipeline()
        else:
            _SUMMARY_CACHE = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    return _SUMMARY_CACHE


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    """Return service status and verified dataset row counts."""
    summary = get_summary()
    return {
        "status": "ok",
        "unique_tracks": summary["kpis"]["total_unique_tracks"],
        "genres": summary["kpis"]["total_genres"],
    }


@app.get("/api/overview")
def overview() -> dict[str, Any]:
    """Return full precomputed dashboard summary JSON."""
    return get_summary()


@app.get("/api/artists")
def list_artists(
    search: str = Query(default="", max_length=100),
    min_tracks: int = Query(default=5, ge=1, le=500),
    sort_by: str = Query(default="avg_popularity", pattern="^(avg_popularity|track_count|max_popularity)$"),
    limit: int = Query(default=50, ge=1, le=200),
) -> dict[str, Any]:
    """Query unique-track artist metrics directly from SQLite."""
    conn = sqlite3.connect(SQLITE_DB)
    conn.row_factory = sqlite3.Row
    try:
        where_clause = ""
        params: list[Any] = []
        if search.strip():
            where_clause = "WHERE LOWER(primary_artist) LIKE ?"
            params.append(f"%{search.strip().lower()}%")

        order_col = {
            "avg_popularity": "avg_popularity DESC, track_count DESC",
            "track_count": "track_count DESC, avg_popularity DESC",
            "max_popularity": "max_popularity DESC, avg_popularity DESC",
        }[sort_by]

        sql = f"""
            SELECT
                primary_artist,
                COUNT(*) AS track_count,
                ROUND(AVG(popularity), 2) AS avg_popularity,
                MAX(popularity) AS max_popularity,
                ROUND(AVG(danceability), 3) AS avg_danceability,
                ROUND(AVG(energy), 3) AS avg_energy,
                ROUND(AVG(valence), 3) AS avg_valence,
                ROUND(AVG(tempo), 1) AS avg_tempo,
                MIN(track_genre) AS sample_genre
            FROM spotify_tracks
            {where_clause}
            GROUP BY primary_artist
            HAVING COUNT(*) >= ?
            ORDER BY {order_col}
            LIMIT ?
        """
        params.extend([min_tracks, limit])
        rows = [dict(r) for r in conn.execute(sql, params).fetchall()]
        return {"artists": rows, "count": len(rows)}
    finally:
        conn.close()


@app.get("/api/tracks")
def explorer_tracks(
    q: str = Query(default="", max_length=120),
    artist: str = Query(default="", max_length=120),
    genre: str = Query(default="", max_length=80),
    explicit: str = Query(default="all", pattern="^(all|true|false)$"),
    min_popularity: int = Query(default=0, ge=0, le=100),
    max_popularity: int = Query(default=100, ge=0, le=100),
    sort_by: str = Query(
        default="popularity",
        pattern="^(popularity|tempo|duration_sec|energy|danceability|valence|track_name)$",
    ),
    sort_dir: str = Query(default="desc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=5, le=100),
) -> dict[str, Any]:
    """Filter, sort, and paginate cleaned unique tracks."""
    where_parts: list[str] = ["popularity BETWEEN ? AND ?"]
    params: list[Any] = [min_popularity, max_popularity]

    if q.strip():
        where_parts.append("(LOWER(track_name) LIKE ? OR LOWER(artists) LIKE ? OR LOWER(album_name) LIKE ?)")
        pattern = f"%{q.strip().lower()}%"
        params.extend([pattern, pattern, pattern])
    if artist.strip():
        where_parts.append("LOWER(artists) LIKE ?")
        params.append(f"%{artist.strip().lower()}%")
    if genre.strip() and genre.strip().lower() != "all":
        where_parts.append("track_genre = ?")
        params.append(genre.strip())
    if explicit != "all":
        where_parts.append("explicit = ?")
        params.append(1 if explicit == "true" else 0)

    where_sql = " AND ".join(where_parts)
    direction = "ASC" if sort_dir == "asc" else "DESC"

    conn = sqlite3.connect(SQLITE_DB)
    conn.row_factory = sqlite3.Row
    try:
        total_row = conn.execute(f"SELECT COUNT(*) AS cnt FROM spotify_tracks WHERE {where_sql}", params).fetchone()
        total = int(total_row["cnt"]) if total_row else 0
        offset = (page - 1) * page_size

        rows = [
            dict(r)
            for r in conn.execute(
                f"""
                SELECT
                    track_id, track_name, artists, primary_artist, album_name, track_genre,
                    popularity, duration_sec, explicit, danceability, energy, valence,
                    acousticness, instrumentalness, speechiness, liveness, loudness, tempo
                FROM spotify_tracks
                WHERE {where_sql}
                ORDER BY {sort_by} {direction}, track_id ASC
                LIMIT ? OFFSET ?
                """,
                [*params, page_size, offset],
            ).fetchall()
        ]
        return {
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, (total + page_size - 1) // page_size),
            "tracks": rows,
        }
    finally:
        conn.close()


@app.get("/api/sql-insights")
def sql_insights() -> dict[str, Any]:
    """Return Oracle SQL queries and live verified execution outputs."""
    return {"queries": execute_oracle_catalog()}


@app.get("/api/powerbi-info")
def powerbi_info() -> dict[str, Any]:
    """Return Power BI connection steps and DAX definitions (no fabricated screenshots)."""
    summary = get_summary()
    return {
        "pbix_available": False,
        "notice": "No pre-built .pbix binary or screenshot is included. Connect Power BI Desktop directly to data/clean/clean_tracks.csv and data/clean/clean_track_genres.csv using the model and DAX measures below.",
        "kpis": summary["kpis"],
        "dax_measures": [
            {"name": "Total Unique Tracks", "formula": "DISTINCTCOUNT(clean_tracks[track_id])"},
            {"name": "Avg Track Popularity", "formula": "AVERAGE(clean_tracks[popularity])"},
            {"name": "Explicit Track %", "formula": "DIVIDE(CALCULATE(COUNTROWS(clean_tracks), clean_tracks[explicit] = TRUE()), COUNTROWS(clean_tracks), 0) * 100"},
            {"name": "Genre Avg Popularity", "formula": "AVERAGE(clean_track_genres[popularity])"},
            {"name": "High-Energy Hit Share %", "formula": "DIVIDE(CALCULATE(COUNTROWS(clean_tracks), clean_tracks[energy] >= 0.7, clean_tracks[popularity] >= 60), COUNTROWS(clean_tracks), 0) * 100"},
        ],
    }


if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")
