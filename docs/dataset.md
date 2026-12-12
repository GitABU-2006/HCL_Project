# Dataset Documentation & Raw Data-Quality Audit

---

## 1. Raw Dataset Placement & Source Overview

- **Raw CSV Path:** `data/raw/dataset.csv` (`20,118,244` bytes; archived source also stored at `archive.zip` in project root)
- **Dataset:** Spotify Tracks Dataset
- **Dimensions:** **`114,000` raw rows × `21` columns** spanning **`114` music genres**
- **Processing Script:** [backend/data_pipeline.py](../backend/data_pipeline.py)
- **Cleaned Outputs Generated into `data/clean/`:**
  - [clean_tracks.csv](../data/clean/clean_tracks.csv) — **`89,740` unique cleaned tracks** (primary key `track_id`)
  - [clean_track_genres.csv](../data/clean/clean_track_genres.csv) — **`113,549` deduplicated `(track_id, track_genre)` pairs**
  - [data_quality_log.csv](../data/clean/data_quality_log.csv) — **Audit log (`issue`, `rule_applied`, `rows_affected`, `explanation`) recording every cleaning rule**
  - [analytics_summary.json](../data/clean/analytics_summary.json) — Precomputed KPIs, correlations, deciles, and DQ counters
  - [spotify_analytics.db](../data/clean/spotify_analytics.db) — Local SQLite query mirror backing API & SQL insights

---

## 2. Structural & Schema Overview (`data/raw/dataset.csv`)

The raw file exports `21` columns:
1. `Unnamed: 0` — Zero-based CSV export row index artifact (`0` to `113,999`), dropped during cleaning.
2. Core identifiers & metadata (`4` text columns): `track_id`, `artists`, `album_name`, `track_name`.
3. Commercial & catalog fields (`4` columns): `popularity` (`0–100`), `duration_ms`, `explicit`, `track_genre`.
4. Spotify audio features (`12` numeric columns): `danceability`, `energy`, `key`, `loudness`, `mode`, `speechiness`, `acousticness`, `instrumentalness`, `liveness`, `valence`, `tempo`, `time_signature`.

---

## 3. Data-Quality Findings & Remediation Summary

| Issue Category | Verified Raw Count / Observation | Root Cause in Raw CSV | Applied Cleaning / Handling Rule |
| :--- | :--- | :--- | :--- |
| **1. Exact CSV Index Artifact** | `1` extra column (`Unnamed: 0`) | Pandas/Kaggle CSV saved with row index enabled | Dropped during ingestion in `backend/data_pipeline.py`. |
| **2. Cross-Genre `track_id` Overlaps** | **`24,259`** duplicate `track_id` occurrences across genres (`0` full identical rows) | Tracks assigned to multiple Spotify genre playlists | Separated into two relational tables: `clean_tracks.csv` (`89,740` unique tracks) and `clean_track_genres.csv` (`113,549` genre mappings). |
| **3. Exact Same-Genre Duplicates** | **`450`** rows sharing `(track_id, track_genre)` | Duplicate playlist/scraper exports within a genre | Removed exact `(track_id, track_genre)` duplicates (`keep='first'`), preserving distinct genre associations. |
| **4. Missing Values & Zero-Duration Corrupt Row** | **`1`** row missing `artists`, `album_name`, `track_name` AND having `duration_ms = 0` (`index 65900`, `track_id = 1kR4gIb7nGxHPI3D2ifs59`, `track_genre = k-pop`) | Corrupt metadata scrape entry | Filtered out via `corrupt_mask` (`artists.isna() \| track_name.isna() \| album_name.isna() \| duration_ms <= 0`) without fabricating text or duration. |
| **5. Inconsistent Text & Delimiters** | **`8`** rows in `artists` with leading/trailing spaces; multi-artist credits packed into semicolon lists (`Ingrid Michaelson;ZAYN`) | Raw concatenation of Spotify artist arrays | Trimmed all string columns (`str.strip()`); derived `primary_artist` (first billed artist before `;`) while preserving full `artists` credits and computing unique artist count (`29,858`) by splitting on `;`. |
| **6. Out-of-Range Popularity Validation** | **`0`** values outside `0–100`; **`9,347`** unique tracks at `popularity = 0` | Valid Spotify score distribution (`min=0, max=100`) with heavy long tail | Retained `popularity = 0` tracks honestly and flagged via derived `zero_popularity_flag` / `popularity_tier`. |
| **7. Acoustic & Duration Anomalies** | **`157`** unique tracks with `tempo = 0.0` BPM; **`141`** tracks exceeding `15` minutes (`max = 5,237,295 ms`) | Spoken-word, ambient, or unbeat-tracked audio; extended mixes/audiobooks | Retained legitimately and surfaced via `tempo_anomaly_flag` rather than silently deleting valid records. |
| **8. Absent Analytical Columns** | **`0`** `stream_count` values; **`114,000`** rows without `release_date` / `release_year` | Columns excluded by upstream Kaggle dataset schema | Documented openly across UI, SQL, and docs; artist rankings use Spotify `popularity`, and feature evolution uses popularity deciles instead of invented years. |
