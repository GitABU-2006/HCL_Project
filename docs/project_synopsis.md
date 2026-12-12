# Project Synopsis — Music Streaming Trends Analysis (`SoundPulse`)

---

## 1. Problem Statement

Music streaming platforms generate large volumes of track-level acoustic and genre metadata, yet raw public datasets often contain cross-genre duplicate records, missing values, and structural gaps such as absent stream counts or release dates. Without disciplined preprocessing, Oracle-compatible SQL modeling, and transparent statistical reporting, analytics workflows risk double-counting artists across genre playlists, mislabeling popularity scores (`0–100`) as raw play counts, or falsely treating audio feature correlations as causal drivers of hit songs. This project addresses those challenges by building an end-to-end data-cleaning pipeline, Oracle SQL analytics layer, Power BI semantic guide, and interactive full-stack web application (`SoundPulse`) over the 114,000-row Spotify Tracks Dataset (`89,740` unique tracks across `114` genres).

---

## 2. Four Measurable Objectives

1. **Data Quality & Deduplication:** Clean `114,000` raw records (`21` columns) using Python (`pandas`/`numpy`) with 100% audit traceability—removing `450` exact same-genre duplicates and `1` corrupt null/`0 ms` record while cleanly separating `24,259` cross-genre `track_id` overlaps into `89,740` unique tracks and `113,549` clean track-genre rows.
2. **Relational & SQL Analytics:** Model normalized fact/mapping tables and `2` analytical views in Oracle SQL (`sql/oracle/01_ddl_oracle.sql`, `03_views_oracle.sql`) and execute `6` verified business queries (`sql/oracle/02_queries_oracle.sql`) covering top artists, genre rankings, explicit share, and popularity tier distributions.
3. **Statistical Audio Feature Profiling:** Compute an interactive `10`-feature Pearson correlation matrix, popularity histogram (`0–100`), decile audio progression (`0–9` through `90–100`), and stratified `1,500`-track scatter analysis without fabricating missing release dates or stream counts.
4. **Decision-Ready Visualization & Exploration:** Deliver an interactive `8`-page React + FastAPI web platform (`SoundPulse`, achieving `100%` pass rate across automated backend/route tests) alongside `5` documented Power BI DAX measures for executive slicing.

---

## 3. Five Business Questions

1. **Artist Performance:** Which primary artists achieve the highest mean popularity (minimum `5` unique tracks, e.g., *Olivia Rodrigo* at `87.4`) and the largest unique track catalogs after eliminating cross-genre duplicate inflation?
2. **Genre Competitiveness:** How are tracks distributed across all `114` genres, and which genres (such as `pop-film` at `59.28` average popularity) outperform the global catalog mean of `33.21`?
3. **Acoustic Profile Progression:** How do danceability, energy, acousticness, valence, tempo (BPM), and catalog volume shift from long-tail tiers (`0–9`, including `9,347` zero-popularity tracks) to top hit tiers (`90–100`)?
4. **Feature Relationships & Anomalies:** Which audio attributes show strong linear association (e.g., Energy vs. Loudness, Energy vs. Acousticness), and how many anomalies (`157` zero-tempo tracks, `141` tracks over 15 minutes) appear in the catalog?
5. **Interactive Discovery & Engineering Integrity:** How can non-technical listeners and analysts search songs/artists cleanly, inspect real Spotify track previews, and verify SQL outputs and Power BI KPIs against one single source of cleaned truth?

---

## 4. One-Page Project Synopsis

### Problem
Raw music catalog exports (`114,000` rows) exhibit cross-genre `track_id` duplication, `1` corrupt null/`0 ms` entry, `450` same-genre duplicate rows, `157` zero-tempo anomalies, and zero `stream_count` or `release_date` columns. Treating raw rows uncritically distorts artist/genre KPIs and misleads listeners and analysts.

### Objectives
Clean and split the corpus into `clean_tracks.csv` (`89,740` rows) and `clean_track_genres.csv` (`113,549` rows); author Oracle SQL DDL, views, and analytical queries; compute verified audio feature correlations and tier trends in Python; prepare a Power BI Desktop connection/DAX blueprint; and deploy an interactive multi-page analytics web app (`SoundPulse`).

### Scope (In / Out)
- **In Scope:** Automated Python/Pandas ingestion, duplicate & outlier auditing, normalized CSV + SQLite analytics mirror, Oracle SQL scripts (`DDL`, `queries`, `views`), Power BI CSV model & `5` DAX measures, interactive `8`-page FastAPI + React web app with global search and Spotify/Web Audio preview playback, and automated `pytest` verification.
- **Out of Scope:** Fabricating synthetic stream counts or `release_year` values not present in `dataset.csv`; live connection to a hosted remote Oracle Cloud DB instance; committing a pre-built binary `.pbix` file (documented step-by-step for Power BI Desktop in `docs/powerbi_guide.md`).

### Data Source
Spotify Tracks Dataset (`data/raw/dataset.csv`) containing `114,000` raw records across `21` columns (`track_id`, `artists`, `album_name`, `track_name`, `popularity`, `duration_ms`, `explicit`, audio features `danceability` through `tempo`, and `track_genre`).

### Tools & Technology Stack
| Layer | Tools Used | Purpose |
| :--- | :--- | :--- |
| **Data Processing & API** | Python 3.14, Pandas, NumPy, FastAPI, Uvicorn, pytest | Cleaning, deduplication, correlation stats, REST API (`/api/*`), automated verification |
| **Database & SQL** | Oracle SQL (`sql/oracle/*.sql`), SQLite (`spotify_analytics.db`) | Normalized schema, analytical views, ranking & window queries, live Explorer queries |
| **BI & Reporting** | Power BI Desktop (`docs/powerbi_guide.md`), DAX | Relationship model (`1 → *`) and `5` core executive KPI measures |
| **Web Frontend** | React 19, TypeScript, Tailwind CSS, Apache ECharts, Lucide | 8-page Dark Night-Sky UI, Starfall backdrop, Global Search, Track Explorer & Preview |

### Deliverables
- **Cleaned Data & Summary:** `data/clean/clean_tracks.csv`, `data/clean/clean_track_genres.csv`, `data/clean/analytics_summary.json`, `data/clean/spotify_analytics.db`
- **Python Backend & Tests:** `backend/data_pipeline.py`, `backend/oracle_queries.py`, `backend/main.py`, `tests/test_backend.py`
- **Oracle SQL Suite:** `sql/oracle/01_ddl_oracle.sql`, `sql/oracle/02_queries_oracle.sql`, `sql/oracle/03_views_oracle.sql`
- **Interactive Web Application:** `frontend/src/*` (`Home`, `Overview`, `Artists`, `Genres`, `Yearly Trends`, `Audio Features`, `Track Explorer` + Spotify/Synth preview, `Methodology`) launched via `npm run dev`
- **Documentation:** `README.md`, `docs/powerbi_guide.md`, `docs/project_synopsis.md`

### 6-Week Implementation Plan
| Week | Phase | Key Activities & Outputs |
| :---: | :--- | :--- |
| **Week 1** | **Discovery & Profiling** | Inspect `dataset.csv` (`114,000` rows), map column types, verify missing fields (`stream_count`, `release_date`), and finalize KPI definitions. |
| **Week 2** | **Cleaning & Modeling** | Implement `backend/data_pipeline.py`, remove duplicates/corrupt records, export `clean_tracks.csv` & `clean_track_genres.csv`, generate `analytics_summary.json`. |
| **Week 3** | **Oracle SQL & Views** | Author `01_ddl_oracle.sql`, `02_queries_oracle.sql`, and `03_views_oracle.sql`; validate query outputs against SQLite mirror (`backend/oracle_queries.py`). |
| **Week 4** | **FastAPI & Audio Analysis** | Build `/api/overview`, `/api/artists`, `/api/tracks`, `/api/sql-insights`, `/api/powerbi-info`; validate correlations, decile evolution, and `pytest` checks. |
| **Week 5** | **Web UI/UX & Preview** | Build React + TypeScript + ECharts dashboard (`Sidebar`, `GlobalSearchBar`, `StarfallBackdrop`, `ExplorerPage`, and `TrackPreviewPlayer`). |
| **Week 6** | **Power BI & QA Closure** | Document Power BI star relationships & DAX formulas (`docs/powerbi_guide.md`), finalize synopsis/README, run full build (`vite build`) & test verification. |

### Expected Outcome
A reproducible, portfolio-ready analytics solution demonstrating truthful data engineering, Oracle SQL proficiency, Power BI semantic design, and an atmospheric multi-page web platform where stakeholders can explore `89,740` unique Spotify tracks, audit data quality transparently, and audition track previews without relying on fabricated metrics.
