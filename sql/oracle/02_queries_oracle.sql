-- ============================================================================
-- Oracle SQL Analytical Queries (Music Streaming Trends Analysis)
-- Uses Oracle-compatible syntax: FETCH FIRST N ROWS ONLY, RANK() OVER, CASE, HAVING
-- Note: dataset.csv does not contain stream counts or release_date, so queries
-- rank by Spotify popularity score (0-100) and popularity tiers.
-- ============================================================================

-- QUERY 1: Top 10 Artists by Average Popularity (Min 5 Unique Tracks)
SELECT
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
FETCH FIRST 10 ROWS ONLY;

-- QUERY 2: Top 10 Most Popular Genres
SELECT
    RANK() OVER (ORDER BY AVG(popularity) DESC) AS genre_rank,
    track_genre,
    COUNT(*)                  AS track_count,
    ROUND(AVG(popularity), 2) AS avg_popularity,
    MAX(popularity)           AS peak_popularity,
    ROUND(AVG(danceability), 3) AS avg_danceability,
    ROUND(AVG(energy), 3)       AS avg_energy
FROM spotify_track_genres
GROUP BY track_genre
ORDER BY avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;

-- QUERY 3: Audio Feature Profile by Top 10 Genres
SELECT
    track_genre,
    ROUND(AVG(popularity), 2)       AS avg_popularity,
    ROUND(AVG(danceability), 3)     AS avg_danceability,
    ROUND(AVG(energy), 3)           AS avg_energy,
    ROUND(AVG(acousticness), 3)     AS avg_acousticness,
    ROUND(AVG(valence), 3)          AS avg_valence,
    ROUND(AVG(tempo), 1)            AS avg_tempo,
    ROUND(AVG(loudness), 2)         AS avg_loudness
FROM spotify_track_genres
GROUP BY track_genre
ORDER BY avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;

-- QUERY 4: Popularity Tier Breakdown & Audio Evolution (Alternative to Missing Release Dates)
SELECT
    popularity_tier,
    COUNT(*)                        AS track_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_of_catalog,
    ROUND(AVG(danceability), 3)     AS avg_danceability,
    ROUND(AVG(energy), 3)           AS avg_energy,
    ROUND(AVG(acousticness), 3)     AS avg_acousticness,
    ROUND(AVG(instrumentalness), 3) AS avg_instrumentalness,
    ROUND(AVG(valence), 3)          AS avg_valence
FROM spotify_tracks
GROUP BY popularity_tier
ORDER BY popularity_tier;

-- QUERY 5: Explicit vs Non-Explicit Popularity & Energy Comparison
SELECT
    CASE WHEN explicit = 1 THEN 'Explicit' ELSE 'Clean / Non-Explicit' END AS content_rating,
    COUNT(*)                    AS track_count,
    ROUND(AVG(popularity), 2)   AS avg_popularity,
    ROUND(AVG(danceability), 3) AS avg_danceability,
    ROUND(AVG(energy), 3)       AS avg_energy,
    ROUND(AVG(speechiness), 3)  AS avg_speechiness
FROM spotify_tracks
GROUP BY CASE WHEN explicit = 1 THEN 'Explicit' ELSE 'Clean / Non-Explicit' END
ORDER BY avg_popularity DESC;

-- QUERY 6: Top 10 Artists by Catalog Volume (Unique Track Count)
SELECT
    RANK() OVER (ORDER BY COUNT(*) DESC, AVG(popularity) DESC) AS volume_rank,
    primary_artist,
    COUNT(*)                  AS unique_tracks,
    ROUND(AVG(popularity), 2) AS avg_popularity,
    MAX(popularity)           AS peak_popularity
FROM spotify_tracks
GROUP BY primary_artist
ORDER BY unique_tracks DESC, avg_popularity DESC
FETCH FIRST 10 ROWS ONLY;
