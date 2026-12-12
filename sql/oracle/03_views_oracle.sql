-- ============================================================================
-- Oracle SQL Views: Artist & Genre Scorecards
-- ============================================================================

CREATE OR REPLACE VIEW vw_artist_popularity_scorecard AS
SELECT
    primary_artist,
    COUNT(*)                        AS track_count,
    ROUND(AVG(popularity), 2)       AS avg_popularity,
    MAX(popularity)                 AS peak_popularity,
    ROUND(AVG(danceability), 3)     AS avg_danceability,
    ROUND(AVG(energy), 3)           AS avg_energy,
    ROUND(AVG(valence), 3)          AS avg_valence,
    ROUND(AVG(tempo), 2)            AS avg_tempo
FROM spotify_tracks
GROUP BY primary_artist
HAVING COUNT(*) >= 5;

CREATE OR REPLACE VIEW vw_genre_audio_profile AS
SELECT
    track_genre,
    COUNT(*)                        AS track_count,
    ROUND(AVG(popularity), 2)       AS avg_popularity,
    MAX(popularity)                 AS peak_popularity,
    ROUND(AVG(danceability), 3)     AS avg_danceability,
    ROUND(AVG(energy), 3)           AS avg_energy,
    ROUND(AVG(acousticness), 3)     AS avg_acousticness,
    ROUND(AVG(instrumentalness), 3) AS avg_instrumentalness,
    ROUND(AVG(valence), 3)          AS avg_valence,
    ROUND(AVG(tempo), 2)            AS avg_tempo,
    ROUND(AVG(loudness), 2)         AS avg_loudness
FROM spotify_track_genres
GROUP BY track_genre;
