-- ============================================================================
-- Oracle SQL DDL: Spotify Tracks Analytics Schema
-- ============================================================================

BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE spotify_track_genres CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/
BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE spotify_tracks CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

CREATE TABLE spotify_tracks (
    track_id             VARCHAR2(32)  CONSTRAINT pk_spotify_tracks PRIMARY KEY,
    artists              VARCHAR2(500) NOT NULL,
    primary_artist       VARCHAR2(250) NOT NULL,
    album_name           VARCHAR2(400) NOT NULL,
    track_name           VARCHAR2(400) NOT NULL,
    popularity           NUMBER(3)     NOT NULL CONSTRAINT chk_pop_range CHECK (popularity BETWEEN 0 AND 100),
    duration_ms          NUMBER(10)    NOT NULL CONSTRAINT chk_dur_pos CHECK (duration_ms > 0),
    duration_sec         NUMBER(10,2)  NOT NULL,
    explicit             NUMBER(1)     NOT NULL CONSTRAINT chk_explicit_bool CHECK (explicit IN (0, 1)),
    danceability         NUMBER(6,4)   NOT NULL,
    energy               NUMBER(6,4)   NOT NULL,
    musical_key          NUMBER(2)     NOT NULL,
    loudness             NUMBER(7,3)   NOT NULL,
    musical_mode         NUMBER(1)     NOT NULL,
    speechiness          NUMBER(6,4)   NOT NULL,
    acousticness         NUMBER(6,4)   NOT NULL,
    instrumentalness     NUMBER(8,6)   NOT NULL,
    liveness             NUMBER(6,4)   NOT NULL,
    valence              NUMBER(6,4)   NOT NULL,
    tempo                NUMBER(7,3)   NOT NULL,
    time_signature       NUMBER(2)     NOT NULL,
    track_genre          VARCHAR2(80)  NOT NULL,
    popularity_tier      VARCHAR2(30)  NOT NULL
);

CREATE TABLE spotify_track_genres (
    track_id       VARCHAR2(32)  NOT NULL,
    track_genre    VARCHAR2(80)  NOT NULL,
    primary_artist VARCHAR2(250) NOT NULL,
    popularity     NUMBER(3)     NOT NULL,
    danceability   NUMBER(6,4)   NOT NULL,
    energy         NUMBER(6,4)   NOT NULL,
    acousticness   NUMBER(6,4)   NOT NULL,
    valence        NUMBER(6,4)   NOT NULL,
    tempo          NUMBER(7,3)   NOT NULL,
    loudness       NUMBER(7,3)   NOT NULL,
    CONSTRAINT pk_track_genres PRIMARY KEY (track_id, track_genre)
);

CREATE INDEX idx_ora_tracks_artist ON spotify_tracks(primary_artist);
CREATE INDEX idx_ora_tracks_pop    ON spotify_tracks(popularity DESC);
CREATE INDEX idx_ora_tg_genre      ON spotify_track_genres(track_genre);
