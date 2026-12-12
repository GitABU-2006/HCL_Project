-- ============================================================================
-- SQLite Star Schema DDL: Music Streaming Trends Analysis (SoundPulse)
-- Maps directly to Oracle DDL in sql/oracle/01_ddl_oracle.sql
-- ============================================================================

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS bridge_track_genres;
DROP TABLE IF EXISTS fact_tracks;
DROP TABLE IF EXISTS dim_popularity_tier;
DROP TABLE IF EXISTS dim_genre;
DROP TABLE IF EXISTS dim_artist;

CREATE TABLE dim_artist (
    artist_key     INTEGER PRIMARY KEY AUTOINCREMENT,
    primary_artist TEXT    NOT NULL UNIQUE CHECK (LENGTH(TRIM(primary_artist)) > 0)
);

CREATE TABLE dim_genre (
    genre_key   INTEGER PRIMARY KEY AUTOINCREMENT,
    track_genre TEXT    NOT NULL UNIQUE CHECK (LENGTH(TRIM(track_genre)) > 0)
);

CREATE TABLE dim_popularity_tier (
    tier_key        INTEGER PRIMARY KEY,
    popularity_tier TEXT    NOT NULL UNIQUE,
    min_score       INTEGER NOT NULL CHECK (min_score BETWEEN 0 AND 100),
    max_score       INTEGER NOT NULL CHECK (max_score BETWEEN 0 AND 100),
    CHECK (min_score <= max_score)
);

CREATE TABLE fact_tracks (
    track_id             TEXT    PRIMARY KEY CHECK (LENGTH(TRIM(track_id)) > 0),
    artist_key           INTEGER NOT NULL,
    primary_genre_key    INTEGER NOT NULL,
    tier_key             INTEGER NOT NULL,
    artists              TEXT    NOT NULL,
    album_name           TEXT    NOT NULL,
    track_name           TEXT    NOT NULL,
    popularity           INTEGER NOT NULL CHECK (popularity BETWEEN 0 AND 100),
    duration_ms          INTEGER NOT NULL CHECK (duration_ms > 0),
    duration_sec         REAL    NOT NULL CHECK (duration_sec > 0),
    explicit             INTEGER NOT NULL CHECK (explicit IN (0, 1)),
    danceability         REAL    NOT NULL CHECK (danceability BETWEEN 0.0 AND 1.0),
    energy               REAL    NOT NULL CHECK (energy BETWEEN 0.0 AND 1.0),
    musical_key          INTEGER NOT NULL CHECK (musical_key BETWEEN 0 AND 11),
    loudness             REAL    NOT NULL,
    musical_mode         INTEGER NOT NULL CHECK (musical_mode IN (0, 1)),
    speechiness          REAL    NOT NULL CHECK (speechiness BETWEEN 0.0 AND 1.0),
    acousticness         REAL    NOT NULL CHECK (acousticness BETWEEN 0.0 AND 1.0),
    instrumentalness     REAL    NOT NULL CHECK (instrumentalness BETWEEN 0.0 AND 1.0),
    liveness             REAL    NOT NULL CHECK (liveness BETWEEN 0.0 AND 1.0),
    valence              REAL    NOT NULL CHECK (valence BETWEEN 0.0 AND 1.0),
    tempo                REAL    NOT NULL CHECK (tempo >= 0.0),
    time_signature       INTEGER NOT NULL CHECK (time_signature BETWEEN 0 AND 5),
    tempo_anomaly_flag   INTEGER NOT NULL CHECK (tempo_anomaly_flag IN (0, 1)),
    zero_popularity_flag INTEGER NOT NULL CHECK (zero_popularity_flag IN (0, 1)),
    FOREIGN KEY (artist_key)        REFERENCES dim_artist(artist_key),
    FOREIGN KEY (primary_genre_key) REFERENCES dim_genre(genre_key),
    FOREIGN KEY (tier_key)          REFERENCES dim_popularity_tier(tier_key)
);

CREATE TABLE bridge_track_genres (
    track_id   TEXT    NOT NULL,
    genre_key  INTEGER NOT NULL,
    popularity INTEGER NOT NULL CHECK (popularity BETWEEN 0 AND 100),
    PRIMARY KEY (track_id, genre_key),
    FOREIGN KEY (track_id)  REFERENCES fact_tracks(track_id),
    FOREIGN KEY (genre_key) REFERENCES dim_genre(genre_key)
);

CREATE INDEX idx_fact_tracks_artist ON fact_tracks(artist_key);
CREATE INDEX idx_fact_tracks_genre  ON fact_tracks(primary_genre_key);
CREATE INDEX idx_fact_tracks_tier   ON fact_tracks(tier_key);
CREATE INDEX idx_fact_tracks_pop    ON fact_tracks(popularity DESC);
CREATE INDEX idx_bridge_genre       ON bridge_track_genres(genre_key);
