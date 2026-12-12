-- ============================================================================
-- SQLite Star Schema Analytical Queries (7 Business Questions)
-- Covers: JOIN, GROUP BY, HAVING, CASE expressions, RANK(), and LAG() windows.
-- ============================================================================

-- QUERY 1: Top 10 Primary Artists by Average Popularity (Min 5 Unique Tracks)
-- ORACLE DIFFERENCE: Replace LIMIT 10 with FETCH FIRST 10 ROWS ONLY.
SELECT
    RANK() OVER (ORDER BY AVG(f.popularity) DESC, COUNT(*) DESC) AS artist_rank,
    a.primary_artist,
    COUNT(*)                    AS unique_tracks,
    ROUND(AVG(f.popularity), 2) AS avg_popularity,
    MAX(f.popularity)           AS peak_popularity,
    ROUND(AVG(f.energy), 3)     AS avg_energy,
    ROUND(AVG(f.valence), 3)    AS avg_valence
FROM fact_tracks f
JOIN dim_artist a ON f.artist_key = a.artist_key
GROUP BY a.artist_key, a.primary_artist
HAVING COUNT(*) >= 5
ORDER BY avg_popularity DESC, unique_tracks DESC
LIMIT 10;

-- QUERY 2: Top 15 Music Genres by Average Popularity via Track-Genre Bridge
-- ORACLE DIFFERENCE: Replace LIMIT 15 with FETCH FIRST 15 ROWS ONLY.
SELECT
    RANK() OVER (ORDER BY AVG(f.popularity) DESC) AS genre_rank,
    g.track_genre,
    COUNT(*)                      AS track_count,
    ROUND(AVG(f.popularity), 2)   AS avg_popularity,
    ROUND(AVG(f.danceability), 3) AS avg_danceability,
    ROUND(AVG(f.energy), 3)       AS avg_energy,
    ROUND(AVG(f.acousticness), 3) AS avg_acousticness,
    ROUND(AVG(f.tempo), 1)        AS avg_tempo
FROM bridge_track_genres b
JOIN dim_genre g   ON b.genre_key = g.genre_key
JOIN fact_tracks f ON b.track_id  = f.track_id
GROUP BY g.genre_key, g.track_genre
ORDER BY avg_popularity DESC
LIMIT 15;

-- QUERY 3: Audio Feature & Volume Shifts Across Popularity Tiers Using LAG()
-- ORACLE DIFFERENCE: Identical ANSI SQL (LAG OVER ORDER BY works identically in Oracle 12c+).
SELECT
    t.tier_key,
    t.popularity_tier,
    COUNT(*)                      AS track_count,
    ROUND(AVG(f.danceability), 3) AS avg_danceability,
    ROUND(AVG(f.danceability) - LAG(AVG(f.danceability)) OVER (ORDER BY t.tier_key), 3) AS danceability_shift_from_prev_tier,
    ROUND(AVG(f.energy), 3)       AS avg_energy,
    ROUND(AVG(f.acousticness), 3) AS avg_acousticness,
    ROUND(AVG(f.tempo), 1)        AS avg_tempo
FROM fact_tracks f
JOIN dim_popularity_tier t ON f.tier_key = t.tier_key
GROUP BY t.tier_key, t.popularity_tier
ORDER BY t.tier_key;

-- QUERY 4: Explicit vs. Clean Track Comparison Using CASE Expression
-- ORACLE DIFFERENCE: Identical ANSI SQL (CASE + ROUND + AVG behave identically in Oracle).
SELECT
    CASE
        WHEN f.explicit = 1 THEN 'Explicit'
        ELSE 'Clean / Non-Explicit'
    END AS content_rating,
    COUNT(*)                      AS track_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_of_catalog,
    ROUND(AVG(f.popularity), 2)   AS avg_popularity,
    ROUND(AVG(f.danceability), 3) AS avg_danceability,
    ROUND(AVG(f.energy), 3)       AS avg_energy,
    ROUND(AVG(f.speechiness), 3)  AS avg_speechiness
FROM fact_tracks f
GROUP BY CASE WHEN f.explicit = 1 THEN 'Explicit' ELSE 'Clean / Non-Explicit' END
ORDER BY avg_popularity DESC;

-- QUERY 5: Catalog Problem Areas & Anomaly Segmentation Using CASE Expression
-- ORACLE DIFFERENCE: Identical ANSI SQL; Oracle stores boolean flags as NUMBER(1).
SELECT
    CASE
        WHEN f.tempo_anomaly_flag = 1   THEN 'Zero-Tempo Anomaly (0 BPM)'
        WHEN f.duration_sec > 900       THEN 'Extended Track (> 15 min)'
        WHEN f.zero_popularity_flag = 1 THEN 'Zero-Popularity Long Tail'
        ELSE 'Standard Catalog Track'
    END AS track_segment,
    COUNT(*)                    AS track_count,
    ROUND(AVG(f.popularity), 2) AS avg_popularity,
    ROUND(AVG(f.duration_sec), 1) AS avg_duration_sec,
    ROUND(AVG(f.tempo), 1)      AS avg_tempo
FROM fact_tracks f
GROUP BY
    CASE
        WHEN f.tempo_anomaly_flag = 1   THEN 'Zero-Tempo Anomaly (0 BPM)'
        WHEN f.duration_sec > 900       THEN 'Extended Track (> 15 min)'
        WHEN f.zero_popularity_flag = 1 THEN 'Zero-Popularity Long Tail'
        ELSE 'Standard Catalog Track'
    END
ORDER BY track_count DESC;

-- QUERY 6: Multi-Genre Crossover Breadth per Track Using JOIN & CASE
-- ORACLE DIFFERENCE: Replace nested GROUP BY subquery or use identical ANSI CTE syntax (supported in both SQLite 3.8+ and Oracle 12c+).
WITH track_genre_counts AS (
    SELECT
        f.track_id,
        f.popularity,
        COUNT(b.genre_key) AS assigned_genres
    FROM fact_tracks f
    JOIN bridge_track_genres b ON f.track_id = b.track_id
    GROUP BY f.track_id, f.popularity
)
SELECT
    CASE
        WHEN assigned_genres = 1 THEN 'Single Genre (1)'
        WHEN assigned_genres = 2 THEN 'Dual Genre Crossover (2)'
        ELSE 'Multi-Genre Crossover (3+)'
    END AS crossover_bucket,
    COUNT(*)                  AS unique_tracks,
    ROUND(AVG(popularity), 2) AS avg_popularity,
    MAX(popularity)           AS peak_popularity
FROM track_genre_counts
GROUP BY
    CASE
        WHEN assigned_genres = 1 THEN 'Single Genre (1)'
        WHEN assigned_genres = 2 THEN 'Dual Genre Crossover (2)'
        ELSE 'Multi-Genre Crossover (3+)'
    END
ORDER BY avg_popularity DESC;

-- QUERY 7: Top 10 Prolific Artists by Catalog Volume vs Mean Popularity
-- ORACLE DIFFERENCE: Replace LIMIT 10 with FETCH FIRST 10 ROWS ONLY.
SELECT
    RANK() OVER (ORDER BY COUNT(*) DESC, AVG(f.popularity) DESC) AS volume_rank,
    a.primary_artist,
    COUNT(*)                    AS unique_tracks,
    ROUND(AVG(f.popularity), 2) AS avg_popularity,
    MAX(f.popularity)           AS peak_popularity
FROM fact_tracks f
JOIN dim_artist a ON f.artist_key = a.artist_key
GROUP BY a.artist_key, a.primary_artist
ORDER BY unique_tracks DESC, avg_popularity DESC
LIMIT 10;
