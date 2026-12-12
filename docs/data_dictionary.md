# Data Dictionary — Spotify Tracks Dataset (`SoundPulse`)

> **Copy-paste ready for Excel or GitHub Markdown readers.** All ranges, types, and sample values below are verified directly against `data/raw/dataset.csv` (`114,000` rows × `21` columns) and `data/clean/` outputs.

---

## 1. Raw & Cleaned Track Fields

| Table | Column | Type | Description | Example / Rule |
| :--- | :--- | :--- | :--- | :--- |
| `raw/dataset.csv` | `Unnamed: 0` | `int64` | Raw zero-based CSV index artifact (`0–113,999`). | Example: `0` · **Rule:** Dropped on ingestion in `backend/data_pipeline.py`. |
| `clean_tracks` (`spotify_tracks`) | `track_id` | `string` / `VARCHAR2(32)` | Unique Spotify Base-62 track identifier. | Example: `5SuOikwiRyPMVoIQDJUgSV` · **Rule:** `PRIMARY KEY`; non-null, trimmed, deduplicated cleanly. |
| `clean_tracks` (`spotify_tracks`) | `artists` | `string` / `VARCHAR2(500)` | Full artist attribution; multiple artists separated by `;`. | Example: `Ingrid Michaelson;ZAYN` · **Rule:** `NOT NULL`; `1` null corrupt row removed, `8` padded strings trimmed. |
| `clean_tracks` (`spotify_tracks`) | `album_name` | `string` / `VARCHAR2(400)` | Name of the album containing the track. | Example: `Ghost (Acoustic)` · **Rule:** `NOT NULL`; `1` null corrupt row removed, whitespace trimmed. |
| `clean_tracks` (`spotify_tracks`) | `track_name` | `string` / `VARCHAR2(400)` | Title of the music track. | Example: `Comedy` · **Rule:** `NOT NULL`; `1` null corrupt row removed, whitespace trimmed. |
| `clean_tracks` (`spotify_tracks`) | `popularity` | `int64` / `NUMBER(3)` | Spotify track popularity score (`0` = lowest/unplayed, `100` = peak hit). **Not raw stream count.** | Example: `73` · **Rule:** `CHECK (popularity BETWEEN 0 AND 100)`; `0` out-of-range rows; `9,347` zero-score tracks kept. |
| `clean_tracks` (`spotify_tracks`) | `duration_ms` | `int64` / `NUMBER(10)` | Track duration in milliseconds. | Example: `230666` · **Rule:** `CHECK (duration_ms > 0)`; `1` zero-duration row (`65900`) removed; clean max `5,237,295`. |
| `clean_tracks` (`spotify_tracks`) | `explicit` | `bool` / `NUMBER(1)` | Explicit lyric content flag (`False`/`0` = clean, `True`/`1` = explicit). | Example: `False` (`0`) · **Rule:** `CHECK (explicit IN (0, 1))`; `8.58%` of unique tracks are explicit. |
| `clean_tracks` (`spotify_tracks`) | `danceability` | `float64` / `NUMBER(6,4)` | Suitability of a track for dancing based on tempo, rhythm stability, and beat strength (`0.0–1.0`). | Example: `0.676` · **Rule:** Continuous value (`0.0` to `0.985` observed). |
| `clean_tracks` (`spotify_tracks`) | `energy` | `float64` / `NUMBER(6,4)` | Perceptual measure of intensity and activity (`0.0–1.0`). | Example: `0.461` · **Rule:** Continuous value (`0.0` to `1.0` observed). |
| `clean_tracks` (`spotify_tracks`) | `key` (`musical_key`) | `int64` / `NUMBER(2)` | Estimated overall musical pitch class (`0` = C, `1` = C♯/D♭, ..., `11` = B). | Example: `1` · **Rule:** Integer range `0–11` (`NOT NULL`). |
| `clean_tracks` (`spotify_tracks`) | `loudness` | `float64` / `NUMBER(7,3)` | Overall track loudness in decibels (dB). | Example: `-6.746` · **Rule:** Negative to slightly positive float (`-49.531` to `4.532` dB observed). |
| `clean_tracks` (`spotify_tracks`) | `mode` (`musical_mode`) | `int64` / `NUMBER(1)` | Modality / scale polarity (`1` = Major, `0` = Minor). | Example: `0` · **Rule:** Binary integer (`0` or `1`). |
| `clean_tracks` (`spotify_tracks`) | `speechiness` | `float64` / `NUMBER(6,4)` | Presence of spoken words in a track (`> 0.66` indicates spoken-word/podcast style). | Example: `0.143` · **Rule:** Continuous value (`0.0` to `0.965` observed). |
| `clean_tracks` (`spotify_tracks`) | `acousticness` | `float64` / `NUMBER(6,4)` | Confidence measure (`0.0–1.0`) of whether the track is acoustic. | Example: `0.0322` · **Rule:** Continuous value (`0.0` to `0.996` observed). |
| `clean_tracks` (`spotify_tracks`) | `instrumentalness` | `float64` / `NUMBER(8,6)` | Predicts whether a track contains no vocals (`> 0.5` leans instrumental). | Example: `0.00000101` · **Rule:** Continuous value (`0.0` to `1.0` observed). |
| `clean_tracks` (`spotify_tracks`) | `liveness` | `float64` / `NUMBER(6,4)` | Detects presence of a live audience in the recording (`0.0–1.0`). | Example: `0.358` · **Rule:** Continuous value (`0.0` to `1.0` observed). |
| `clean_tracks` (`spotify_tracks`) | `valence` | `float64` / `NUMBER(6,4)` | Musical positiveness/mood conveyed (`0.0` = somber/sad, `1.0` = cheerful/euphoric). | Example: `0.715` · **Rule:** Continuous value (`0.0` to `0.995` observed). |
| `clean_tracks` (`spotify_tracks`) | `tempo` | `float64` / `NUMBER(7,3)` | Overall estimated tempo in beats per minute (BPM). | Example: `87.917` · **Rule:** Range `0.0` to `243.372`; `157` zero-BPM tracks flagged via `tempo_anomaly_flag`. |
| `clean_tracks` (`spotify_tracks`) | `time_signature` | `int64` / `NUMBER(2)` | Estimated beats per measure/bar (`0–5` in dataset, commonly `4`). | Example: `4` · **Rule:** Integer range `0–5` (`NOT NULL`). |
| `clean_tracks` / `clean_track_genres` | `track_genre` | `string` / `VARCHAR2(80)` | Genre classification label associated with the track. | Example: `acoustic` · **Rule:** `114` distinct genres; part of composite PK `(track_id, track_genre)` in `clean_track_genres`. |

---

## 2. Derived Clean & Analytical Fields

| Table | Column | Type | Description | Example / Rule |
| :--- | :--- | :--- | :--- | :--- |
| `clean_tracks` / `clean_track_genres` | `primary_artist` | `string` / `VARCHAR2(250)` | First billed artist extracted from semicolon-delimited `artists`. | Example: `Ingrid Michaelson` · **Rule:** `artists.split(';')[0].strip()`; prevents group credit fragmentation in artist charts. |
| `clean_tracks` / `clean_track_genres` | `duration_sec` | `float64` / `NUMBER(10,2)` | Human-readable track duration in seconds. | Example: `230.67` · **Rule:** Derived as `ROUND(duration_ms / 1000.0, 2)`. |
| `clean_tracks` | `tempo_anomaly_flag` | `bool` | Boolean indicator flagging tracks with `tempo <= 0` BPM. | Example: `False` · **Rule:** `True` for `157` cleaned tracks without detected BPM. |
| `clean_tracks` | `zero_popularity_flag` | `bool` | Boolean indicator flagging tracks with `popularity == 0`. | Example: `False` · **Rule:** `True` for `9,347` zero-popularity tracks. |
| `clean_tracks` | `popularity_tier` | `string` / `VARCHAR2(30)` | Bucketed popularity band used when `release_date` is absent. | Example: `60-79 (Popular)` · **Rule:** Binned into `0-19 (Long Tail)`, `20-39 (Emerging)`, `40-59 (Moderate)`, `60-79 (Popular)`, `80-100 (Hit)`. |
