"""Load cleaned CSVs into a SQLite star schema, execute queries.sql, and generate KPIs + PNG charts."""

from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

PROJECT_ROOT = Path(__file__).resolve().parent.parent
CLEAN_DIR = PROJECT_ROOT / "data" / "clean"
SQL_DIR = PROJECT_ROOT / "sql"
REPORTS_DIR = PROJECT_ROOT / "reports"
SQL_OUT_DIR = REPORTS_DIR / "sql"
STAR_DB_PATH = CLEAN_DIR / "star_schema.db"

TIER_DEFINITIONS = [
    (1, "0-19 (Long Tail)", 0, 19),
    (2, "20-39 (Emerging)", 20, 39),
    (3, "40-59 (Moderate)", 40, 59),
    (4, "60-79 (Popular)", 60, 79),
    (5, "80-100 (Hit)", 80, 100),
]


def load_star_schema_sqlite() -> Path:
    """Create star_schema.db from sql/schema.sql and load cleaned CSV tables."""
    schema_sql = (SQL_DIR / "schema.sql").read_text(encoding="utf-8")
    df_tracks = pd.read_csv(CLEAN_DIR / "clean_tracks.csv")
    df_genre = pd.read_csv(CLEAN_DIR / "clean_track_genres.csv")

    if STAR_DB_PATH.exists():
        STAR_DB_PATH.unlink()

    conn = sqlite3.connect(STAR_DB_PATH)
    try:
        conn.executescript(schema_sql)
        conn.execute("PRAGMA foreign_keys = ON;")

        # 1. Populate dimension tables
        artists = sorted(df_tracks["primary_artist"].dropna().unique())
        conn.executemany(
            "INSERT INTO dim_artist (primary_artist) VALUES (?)",
            [(a,) for a in artists],
        )
        artist_map = dict(conn.execute("SELECT primary_artist, artist_key FROM dim_artist").fetchall())

        genres = sorted(set(df_tracks["track_genre"]).union(set(df_genre["track_genre"])))
        conn.executemany(
            "INSERT INTO dim_genre (track_genre) VALUES (?)",
            [(g,) for g in genres],
        )
        genre_map = dict(conn.execute("SELECT track_genre, genre_key FROM dim_genre").fetchall())

        conn.executemany(
            "INSERT INTO dim_popularity_tier (tier_key, popularity_tier, min_score, max_score) VALUES (?, ?, ?, ?)",
            TIER_DEFINITIONS,
        )
        tier_map = {label: key for key, label, _, _ in TIER_DEFINITIONS}

        # 2. Populate fact_tracks
        fact_rows = [
            (
                str(r.track_id),
                int(artist_map[r.primary_artist]),
                int(genre_map[r.track_genre]),
                int(tier_map[r.popularity_tier]),
                str(r.artists),
                str(r.album_name),
                str(r.track_name),
                int(r.popularity),
                int(r.duration_ms),
                float(r.duration_sec),
                1 if bool(r.explicit) else 0,
                float(r.danceability),
                float(r.energy),
                int(r.key),
                float(r.loudness),
                int(r.mode),
                float(r.speechiness),
                float(r.acousticness),
                float(r.instrumentalness),
                float(r.liveness),
                float(r.valence),
                float(r.tempo),
                int(r.time_signature),
                1 if bool(r.tempo_anomaly_flag) else 0,
                1 if bool(r.zero_popularity_flag) else 0,
            )
            for r in df_tracks.itertuples(index=False)
        ]
        conn.executemany(
            """
            INSERT INTO fact_tracks (
                track_id, artist_key, primary_genre_key, tier_key, artists, album_name, track_name,
                popularity, duration_ms, duration_sec, explicit, danceability, energy, musical_key,
                loudness, musical_mode, speechiness, acousticness, instrumentalness, liveness,
                valence, tempo, time_signature, tempo_anomaly_flag, zero_popularity_flag
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            fact_rows,
        )

        # 3. Populate bridge_track_genres
        bridge_rows = [
            (str(r.track_id), int(genre_map[r.track_genre]), int(r.popularity))
            for r in df_genre.itertuples(index=False)
        ]
        conn.executemany(
            "INSERT INTO bridge_track_genres (track_id, genre_key, popularity) VALUES (?, ?, ?)",
            bridge_rows,
        )
        conn.commit()
    finally:
        conn.close()

    return STAR_DB_PATH


def execute_sql_queries_to_csv() -> list[dict[str, Any]]:
    """Parse -- QUERY N blocks from sql/queries.sql, execute on star_schema.db, and export CSVs."""
    SQL_OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_sql = (SQL_DIR / "queries.sql").read_text(encoding="utf-8")

    # Split into individual queries keyed by '-- QUERY N:' headers
    chunks = re.split(r"(?=-- QUERY \d+:)", raw_sql)
    query_blocks = [c.strip() for c in chunks if c.strip().startswith("-- QUERY")]

    slugs = [
        "q1_top_artists_popularity",
        "q2_top_genres_audio",
        "q3_popularity_tier_lag_shift",
        "q4_explicit_vs_clean_case",
        "q5_catalog_anomalies_case",
        "q6_crossover_genres_cte",
        "q7_top_artists_volume",
    ]

    conn = sqlite3.connect(STAR_DB_PATH)
    summaries: list[dict[str, Any]] = []
    try:
        for idx, block in enumerate(query_blocks):
            title_line = block.splitlines()[0].lstrip("- ").strip()
            df_res = pd.read_sql_query(block, conn)
            name = slugs[idx] if idx < len(slugs) else f"q{idx + 1}"
            out_csv = SQL_OUT_DIR / f"{name}.csv"
            df_res.to_csv(out_csv, index=False)
            summaries.append({"query": title_line, "csv": out_csv.name, "rows": len(df_res)})
    finally:
        conn.close()

    return summaries


def generate_kpis_and_charts() -> dict[str, Any]:
    """Compute verified KPIs into reports/kpis.json and render 4 clear PNG charts."""
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    summary = json.loads((CLEAN_DIR / "analytics_summary.json").read_text(encoding="utf-8"))

    # Assumption: stream_count and release_date do not exist in dataset.csv; KPIs reflect popularity (0-100).
    kpis_payload = {
        "source_summary": "data/clean/analytics_summary.json",
        "assumptions": [
            "Raw dataset contains Spotify popularity scores (0-100) without stream counts.",
            "Raw dataset lacks release_date/release_year; trends are evaluated across popularity deciles instead of synthetic years.",
            "Artist mean popularity averages require >= 5 unique cleaned tracks for statistical stability.",
        ],
        "kpis": summary["kpis"],
        "data_quality": {
            "raw_rows": summary["data_quality"]["raw_rows"],
            "clean_unique_tracks": summary["data_quality"]["clean_unique_tracks"],
            "clean_genre_rows": summary["data_quality"]["clean_genre_rows"],
            "same_genre_duplicate_rows_removed": summary["data_quality"]["same_genre_duplicate_rows_removed"],
            "corrupt_null_duration_rows_removed": summary["data_quality"]["corrupt_null_duration_rows_removed"],
            "zero_tempo_anomaly_tracks": summary["data_quality"]["zero_tempo_anomaly_tracks"],
            "zero_popularity_tracks": summary["data_quality"]["zero_popularity_tracks"],
        },
    }
    (REPORTS_DIR / "kpis.json").write_text(json.dumps(kpis_payload, indent=2), encoding="utf-8")

    sns.set_theme(style="whitegrid")
    plt.rcParams.update({"figure.dpi": 140, "axes.edgecolor": "#CBD5E1"})

    # Chart 1: Audio Feature Progression Across Popularity Deciles (documented alternative to release year trend)
    tiers_df = pd.DataFrame(summary["popularity_tier_evolution"])
    fig, ax1 = plt.subplots(figsize=(10, 5.2))
    ax1.plot(tiers_df["tier_label"], tiers_df["danceability"], marker="o", linewidth=2.2, color="#4F46E5", label="Danceability")
    ax1.plot(tiers_df["tier_label"], tiers_df["energy"], marker="s", linewidth=2.2, color="#702D42", label="Energy")
    ax1.plot(tiers_df["tier_label"], tiers_df["acousticness"], marker="^", linewidth=2.2, color="#059669", label="Acousticness")
    ax1.plot(tiers_df["tier_label"], tiers_df["valence"], marker="d", linewidth=2.2, color="#D97706", label="Valence")
    ax1.set_title("Audio Feature Progression by Popularity Decile Tier\n(Alternative to Yearly Trend: release_date absent in dataset.csv)", fontsize=12, fontweight="bold", pad=14)
    ax1.set_xlabel("Popularity Score Decile Bucket (0–100)", fontsize=10)
    ax1.set_ylabel("Mean Feature Score (0.0 – 1.0)", fontsize=10)
    ax1.set_ylim(0, 0.88)
    ax1.legend(loc="upper center", bbox_to_anchor=(0.5, 0.99), ncol=4, frameon=True)
    plt.xticks(rotation=20)
    plt.tight_layout()
    fig.savefig(REPORTS_DIR / "01_popularity_tier_trend.png")
    plt.close(fig)

    # Chart 2: Top 10 Artists by Mean Popularity
    artists_df = pd.DataFrame(summary["top_artists_by_avg_popularity"]).head(10).iloc[::-1]
    fig, ax = plt.subplots(figsize=(10, 5.4))
    colors = ["#475569"] * (len(artists_df) - 3) + ["#0284C7", "#702D42", "#4F46E5"]
    bars = ax.barh(artists_df["primary_artist"], artists_df["avg_popularity"], color=colors)
    ax.bar_label(bars, fmt="%.1f", padding=4, fontsize=9)
    ax.set_title("Top 10 Primary Artists by Mean Popularity (>= 5 Unique Tracks)\n(Ranked by Popularity 0–100; stream counts unavailable)", fontsize=12, fontweight="bold", pad=12)
    ax.set_xlabel("Mean Track Popularity (0–100)", fontsize=10)
    ax.set_ylabel("Primary Artist", fontsize=10)
    ax.set_xlim(0, 102)
    plt.tight_layout()
    fig.savefig(REPORTS_DIR / "02_top10_artists_popularity.png")
    plt.close(fig)

    # Chart 3: Top 12 Genres vs Global Mean
    genres_df = pd.DataFrame(summary["all_genres"]).head(12).iloc[::-1]
    global_mean = summary["kpis"]["avg_popularity"]
    fig, ax = plt.subplots(figsize=(10, 5.6))
    bars = ax.barh(genres_df["track_genre"], genres_df["avg_popularity"], color="#0F766E")
    ax.axvline(global_mean, color="#B45309", linestyle="--", linewidth=1.8, label=f"Catalog Mean ({global_mean})")
    ax.bar_label(bars, fmt="%.1f", padding=4, fontsize=9)
    ax.set_title("Top 12 Genres by Mean Track Popularity vs. Global Average", fontsize=12, fontweight="bold", pad=12)
    ax.set_xlabel("Mean Track Popularity (0–100)", fontsize=10)
    ax.set_ylabel("Music Genre", fontsize=10)
    ax.set_xlim(0, 70)
    ax.legend(loc="lower right")
    plt.tight_layout()
    fig.savefig(REPORTS_DIR / "03_top12_genres_popularity.png")
    plt.close(fig)

    # Chart 4: Problem Areas & Pearson Correlation Heatmap
    dq = summary["data_quality"]
    corr_cols = [c.replace("_sec", "\n(sec)") for c in summary["correlation_matrix"]["columns"]]
    corr_vals = summary["correlation_matrix"]["values"]

    fig, (ax_l, ax_r) = plt.subplots(1, 2, figsize=(13, 5.4), gridspec_kw={"width_ratios": [1, 1.35]})
    anomaly_labels = [
        "Zero-Popularity\nTracks (pop=0)",
        "Same-Genre Dupes\nRemoved",
        "Zero-Tempo\nTracks (0 BPM)",
        "Long Tracks\n(> 15 min)",
    ]
    anomaly_counts = [
        dq["zero_popularity_tracks"],
        dq["same_genre_duplicate_rows_removed"],
        dq["zero_tempo_anomaly_tracks"],
        dq["long_tracks_over_15min"],
    ]
    abars = ax_l.bar(anomaly_labels, anomaly_counts, color=["#6366F1", "#E11D48", "#D97706", "#0D9488"])
    ax_l.bar_label(abars, fmt="%d", padding=3, fontsize=9)
    ax_l.set_title("Audited Data-Quality Anomalies\n(Clean Catalog Transparency)", fontsize=11, fontweight="bold")
    ax_l.set_ylabel("Row / Track Count", fontsize=9.5)
    ax_l.tick_params(axis="x", labelsize=8.5)

    sns.heatmap(
        corr_vals,
        xticklabels=corr_cols,
        yticklabels=corr_cols,
        annot=True,
        fmt=".2f",
        cmap="coolwarm",
        center=0,
        vmin=-1,
        vmax=1,
        cbar=True,
        annot_kws={"size": 7.5},
        ax=ax_r,
    )
    ax_r.set_title("Audio Feature Pearson Correlation Matrix\n(Correlation != Causation; 89,740 tracks)", fontsize=11, fontweight="bold")
    ax_r.tick_params(axis="both", labelsize=8)

    plt.tight_layout()
    fig.savefig(REPORTS_DIR / "04_anomalies_and_audio_correlations.png")
    plt.close(fig)

    return kpis_payload


def run_all() -> None:
    """Execute SQLite star-schema load, SQL query CSV exports, KPI export, and PNG charts."""
    db_path = load_star_schema_sqlite()
    sql_results = execute_sql_queries_to_csv()
    kpis_payload = generate_kpis_and_charts()
    print(f"Loaded SQLite star schema: {db_path}")
    print("Exported SQL query CSVs:")
    for item in sql_results:
        print(f"  - {item['csv']}: {item['rows']} rows")
    print(f"Saved KPIs: {REPORTS_DIR / 'kpis.json'} (avg_popularity={kpis_payload['kpis']['avg_popularity']})")
    print("Generated 4 PNG charts in reports/")


if __name__ == "__main__":
    run_all()
