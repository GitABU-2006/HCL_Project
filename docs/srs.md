# Software Requirements Specification (SRS)
## Music Streaming Trends Analysis (`SoundPulse`)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, data, and verification requirements for **Music Streaming Trends Analysis (`SoundPulse`)**, based on [docs/project_synopsis.md](project_synopsis.md). It serves as the engineering contract across the Python ETL pipeline, Oracle SQL / SQLite analytics layer, Power BI semantic model, and FastAPI + React web application.

### 1.2 Scope
The system ingests the `114,000`-row Spotify Tracks Dataset (`data/raw/dataset.csv`), cleans and deduplicates records without altering domain truth, loads normalized relational tables, executes verified Oracle-compatible analytical queries, computes acoustic correlations and tier metrics, and exposes interactive visualizations, global track/artist search, audio preview playback, and Power BI setup blueprints through a browser-based interface.

### 1.3 Definitions & Acronyms
- **Popularity (`0–100`):** Spotify's composite index included in `dataset.csv`; **not** a raw stream count.
- **Cross-Genre Overlap:** Same `track_id` appearing under multiple `track_genre` labels in the raw export.
- **BPM:** Beats per minute (`tempo`).
- **DAX:** Data Analysis Expressions used in Power BI Desktop.

### 1.4 References
- [docs/project_synopsis.md](project_synopsis.md) — Problem statement, measurable objectives, scope, 6-week plan
- [docs/powerbi_guide.md](powerbi_guide.md) — Power BI Desktop model & DAX measures
- [sql/oracle/01_ddl_oracle.sql](../sql/oracle/01_ddl_oracle.sql), [02_queries_oracle.sql](../sql/oracle/02_queries_oracle.sql), [03_views_oracle.sql](../sql/oracle/03_views_oracle.sql)

---

## 2. Overall Description

### 2.1 System Context
`SoundPulse` operates as a cohesive local analytics stack:
1. **Batch/Startup Cleaning Layer (`backend/data_pipeline.py`):** Reads raw CSV data, outputs cleaned CSV files, precomputes `analytics_summary.json`, and populates SQLite (`data/clean/spotify_analytics.db`).
2. **Backend API & SPA Host (`backend/main.py`, `backend/oracle_queries.py`):** Serves REST JSON endpoints (`/api/*`) and mounts the built React production bundle (`frontend/dist/`).
3. **Interactive Frontend (`frontend/src/*`):** An 8-route React + TypeScript + Tailwind CSS + Apache ECharts web client featuring a persistent collapsible left sidebar, top-center global search bar, animated night-sky starfall wallpaper, and track audio preview playback.
4. **BI & Database Deliverables:** Standalone Oracle SQL scripts and CSV-backed Power BI Desktop documentation.

### 2.2 User Classes & Characteristics
| User Role | Needs & Primary Workflows |
| :--- | :--- |
| **Music & Data Analysts** | Inspect artist rankings, genre differences, Pearson audio correlations, popularity deciles, SQL results, and Power BI DAX measures. |
| **Casual Listeners / Explorers** | Search tracks globally by song or artist name, filter catalog records by genre/rating, and play Spotify or acoustic synth track previews. |
| **Academic Reviewers / Evaluators** | Audit data-cleaning transparency, verify SQL syntax and execution counts, check non-fabrication rules, and test end-to-end functionality. |

### 2.3 Assumptions
- The primary raw file `data/raw/dataset.csv` (`114,000` rows × `21` columns) is present locally in the workspace.
- Users run the application in modern desktop or mobile browsers (Chrome, Edge, Firefox, Safari) with JavaScript enabled.
- Playing external Spotify embeds inside `TrackPreviewPlayer` assumes internet connectivity in the user's browser; offline environments automatically remain functional via the built-in Web Audio `Telemetry Synth` mode.

### 2.4 Constraints
- **Dataset Limitations:** `dataset.csv` contains neither `stream_count` nor `release_date`/`release_year`. The system must never fabricate play counts or synthetic release dates.
- **Correlation vs. Causation:** Visualizations analyzing popularity vs. audio features must explicitly avoid causal claims.
- **Database & BI Packaging:** Oracle SQL is authored in native Oracle DDL/DML/view syntax; live web execution mirrors clean data into local SQLite when no remote Oracle server is configured, and Power BI is delivered as clean CSVs + DAX guide rather than a fabricated `.pbix` screenshot.

---

## 3. Functional Requirements

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR1** | **Raw Data Ingestion & Cleaning:** Ingest `data/raw/dataset.csv`, drop the `1` row with missing metadata / `0 ms` duration, remove `450` exact `(track_id, track_genre)` duplicates, and separate `24,259` cross-genre overlaps into `clean_tracks.csv` (`89,740` unique rows) and `clean_track_genres.csv` (`113,549` rows). | Must-Have |
| **FR2** | **Audit & Summary Generation:** Precompute KPIs, `10`-feature Pearson correlation matrix, `10` popularity decile tiers (`0–9` to `90–100`), popularity histogram, `1,500`-point stratified scatter sample (`seed=42`), and data-quality test case counters into `data/clean/analytics_summary.json`. | Must-Have |
| **FR3** | **REST Analytics API:** Provide FastAPI `GET` endpoints `/api/health`, `/api/overview`, `/api/artists` (search, `min_tracks`, sort, limit), `/api/tracks` (text query, artist, genre, explicit filter, popularity bounds, sorting, pagination), `/api/sql-insights`, and `/api/powerbi-info`. | Must-Have |
| **FR4** | **Oracle SQL Artifacts & Live Showcase:** Deliver `01_ddl_oracle.sql` (`2` tables with `CHECK`/`PK` constraints and `3` indexes), `03_views_oracle.sql` (`vw_artist_popularity_scorecard`, `vw_genre_audio_profile`), and `02_queries_oracle.sql` (`6` queries) viewable with Copy button and verified query output in the Methodology UI. | Must-Have |
| **FR5** | **Persistent Left Navigation Sidebar & 8 Dedicated Routes:** Render a collapsible vertical sidebar (`Home`, `Overview`, `Artist Intelligence`, `Genre Analysis`, `Yearly Trends`, `Audio Features`, `Track Explorer`, `Data Quality & Methodology`) with active-page highlight, responsive mobile drawer, and History API routing. | Must-Have |
| **FR6** | **Global Top-Center Music Search Bar:** Provide a shared search bar across all routes querying `/api/tracks` with case-insensitive partial matching on song title, artist name, and album; keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`, `/` shortcut), empty state message, clear button, and direct jump into `/explorer`. | Must-Have |
| **FR7** | **Executive Overview & Artist Intelligence:** Render animated KPI tiles from verified metrics; display top-10 artist bar chart (toggling `Avg Popularity` vs. `Catalog Volume` with podium highlights) and searchable Artist Leaderboard table where clicking routes to `/explorer?artist=...`. | Must-Have |
| **FR8** | **Genre Analysis & Yearly/Tier Trends:** Display Top-10 genre donut share and filterable horizontal bar comparison (`Top 12`, `Lowest 12`, `Search 114`) linking to `/explorer?genre=...`, plus multi-line progression and volume/BPM area charts across selectable popularity deciles. | Must-Have |
| **FR9** | **Audio Feature Science Visualizations:** Render Pearson Correlation Heatmap, interactive Feature-vs-Popularity Scatter Plot selector (`danceability`, `energy`, `valence`, `acousticness`, `tempo`, `loudness`), interactive Genre Audio DNA Radar (up to `4` genres), and Popularity Histogram. | Must-Have |
| **FR10** | **Interactive Track Catalog Explorer & Preview Playback:** Provide 2-row responsive filter controls (`q`, `artist`, `genre`, `sort_by`, `sort_dir`, `explicit`, reset button), paginated table (`15` tracks/page), and Sticky Inspector displaying acoustic bars alongside real **Spotify Embed** playback (using real `track_id`) and **Web Audio Telemetry Synth**. | Should-Have |
| **FR11** | **Animated Night-Sky Starfall Wallpaper:** Render a layered night-sky background across all routes featuring multi-layer falling twinkling stars, subtle shooting stars, and horizon sound-wave motion without obstructing text readability or pointer interaction. | Should-Have |
| **FR12** | **Power BI Blueprint Documentation:** Expose CSV star-schema join steps (`clean_tracks[track_id] 1 → * clean_track_genres[track_id]`) and `5` verified DAX formulas inside `docs/powerbi_guide.md` and `/api/powerbi-info`. | Must-Have |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement | How Measured |
| :--- | :--- | :--- | :--- |
| **NFR1** | **Responsiveness & Layout** | No horizontal filter clipping, truncated primary dropdowns, or stretched blank table voids across desktop (`>=1280px`), laptop (`1024px`), tablet (`768px`), and mobile (`375px`). | Responsive grid rules verified in CSS/TSX inspection and live viewport resizing across all `8` routes. |
| **NFR2** | **API Performance** | Precomputed `/api/overview` and indexed SQLite `/api/tracks` / `/api/artists` queries respond rapidly without recomputing the full ETL pipeline per request. | `_SUMMARY_CACHE` in-memory caching + SQLite indexed queries; full `pytest` suite runs all API assertions in under `10s`. |
| **NFR3** | **Accessibility & Motion** | Animations respect `prefers-reduced-motion`; all interactive controls support keyboard focus (`focus-visible`), `aria-label`, and sufficient foreground-to-background contrast (`#F0EDF5` / `#D6BD91` on `#080D1B` / `#101A30`). | Verified ARIA attributes (`listbox`, `tablist`, `dialog`), keyboard handlers in `GlobalSearchBar.tsx`, and CSS `@media (prefers-reduced-motion: reduce)` guards. |
| **NFR4** | **Data Honesty & Traceability** | Zero fabricated stream counts, album covers, or release dates; KPIs must equal cleaned dataset aggregates. | Unit assertions in `tests/test_backend.py` validating `has_stream_counts=False`, `has_release_date=False`, and exact row counts. |
| **NFR5** | **Code Modularity & Build Hygiene** | Strict TypeScript compilation (`tsc -b`) and clean modular separation between backend ETL, Oracle SQL catalog, chart theme tokens, and page views. | `npm run build` (`tsc -b && vite build`) exits with code `0` and zero TypeScript errors. |
| **NFR6** | **Reproducibility** | Local development and production builds start cleanly from standardized commands (`npm run dev`, `npm start`, `npm test`). | Verified via `package.json` scripts and `scripts/dev.py` multi-process launcher. |

---

## 5. Data Requirements

### 5.1 Raw Input Dataset
- **Location:** `data/raw/dataset.csv`
- **Volume:** `114,000` raw records, `21` columns (`unnamed index`, `track_id`, `artists`, `album_name`, `track_name`, `popularity`, `duration_ms`, `explicit`, `danceability`, `energy`, `key`, `loudness`, `mode`, `speechiness`, `acousticness`, `instrumentalness`, `liveness`, `valence`, `tempo`, `time_signature`, `track_genre`).

### 5.2 Cleaned & Derived Relational Tables
1. **`spotify_tracks` / `data/clean/clean_tracks.csv` (`89,740` rows):**
   - Primary Key: `track_id` (`VARCHAR2(32)`)
   - Enforced Constraints (`01_ddl_oracle.sql`): `popularity BETWEEN 0 AND 100`, `duration_ms > 0`, `explicit IN (0, 1)`, non-null metadata (`artists`, `primary_artist`, `album_name`, `track_name`, `track_genre`, `popularity_tier`), plus indexes on `primary_artist` and `popularity DESC`.
2. **`spotify_track_genres` / `data/clean/clean_track_genres.csv` (`113,549` rows):**
   - Composite Primary Key: `(track_id, track_genre)`
   - Indexed on `track_genre` to support exact multi-genre aggregation without duplicating unique track counts.
3. **Analytical Cache & Query Mirror:**
   - `data/clean/analytics_summary.json` (KPIs, top artists/genres, correlation matrix, stratified scatter sample, deciles, DQ report)
   - `data/clean/spotify_analytics.db` (SQLite mirror backing `/api/artists`, `/api/tracks`, and live `/api/sql-insights`)

### 5.3 Data Quality Rules
- Reject corrupt rows missing track/artist/album names or with `duration_ms <= 0` (`1` row removed).
- Remove exact within-genre `(track_id, track_genre)` duplicates (`450` rows removed).
- Preserve legitimate cross-genre appearances (`24,259` overlaps) in `clean_track_genres.csv` while deduplicating unique tracks in `clean_tracks.csv`.
- Flag `157` zero-tempo tracks and `9,347` zero-popularity tracks transparently without fabricating values.

---

## 6. Acceptance Criteria

The system is considered complete and accepted when **all** of the following criteria pass:

1. **Cleaning Audit Verified:** Running `backend/data_pipeline.py` yields `raw_rows == 114,000`, `corrupt_null_duration_rows_removed == 1`, `same_genre_duplicate_rows_removed == 450`, `clean_genre_rows == 113,549`, and `clean_unique_tracks == 89,740`, with `out_of_range_popularity_rows == 0`.
2. **Backend API & SQL Pass:** `GET` requests to `/api/health`, `/api/overview`, `/api/artists`, `/api/tracks`, `/api/sql-insights` (`6` queries returning `>0` rows each), and `/api/powerbi-info` all return HTTP `200`, and `/api/tracks` supports partial case-insensitive search and clean zero-match handling (`total == 0`).
3. **SPA Routing & UI Build Pass:** `npm run build` (`tsc -b && vite build`) compiles cleanly with exit code `0`, and every SPA route (`/`, `/overview`, `/artists`, `/genres`, `/yearly`, `/features`, `/explorer`, `/methodology`) renders HTTP `200` cleanly from the mounted FastAPI server.
4. **Interactive Exploration & Playback:** Clicking an artist on `/artists`, a genre on `/genres`, or a dropdown result from `GlobalSearchBar` navigates to `/explorer` with matching filters populated and loads the track into the Inspector featuring both Spotify Embed and Telemetry Synth audio preview controls.
5. **Automated Test Suite Pass:** `npm test` (`pytest tests/test_backend.py -q`) executes with `0` failures (`4 passed`).
