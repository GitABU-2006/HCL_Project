# Power BI Desktop Connection & Modeling Guide

No pre-built `.pbix` binary or fabricated screenshot is included. Follow these steps to connect the cleaned Spotify dataset in **Power BI Desktop**:

1. Open **Power BI Desktop** -> **Home -> Get data -> Text/CSV**.
2. Load both cleaned files from `data/clean/`:
   - `clean_tracks.csv` (`89,740` unique tracks by `track_id`)
   - `clean_track_genres.csv` (`113,549` deduplicated `(track_id, track_genre)` mappings)
3. In **Model view**, create a **1-to-Many (`1 : *`)** relationship:
   - `clean_tracks[track_id]` (`1`) -> `clean_track_genres[track_id]` (`*`)
4. Create these DAX measures:
   - `Total Unique Tracks = DISTINCTCOUNT(clean_tracks[track_id])`
   - `Avg Track Popularity = AVERAGE(clean_tracks[popularity])`
   - `Explicit Track % = DIVIDE(CALCULATE(COUNTROWS(clean_tracks), clean_tracks[explicit] = TRUE()), COUNTROWS(clean_tracks), 0) * 100`
   - `Genre Avg Popularity = AVERAGE(clean_track_genres[popularity])`
   - `High-Energy Hit Share % = DIVIDE(CALCULATE(COUNTROWS(clean_tracks), clean_tracks[energy] >= 0.7, clean_tracks[popularity] >= 60), COUNTROWS(clean_tracks), 0) * 100`
5. Build 3 report pages with slicers on `track_genre`, `popularity_tier`, and `explicit`:
   - **Page 1 — Executive Overview:** KPI cards, Popularity Histogram, Explicit vs Clean breakdown.
   - **Page 2 — Artist & Genre Ranking:** Top 10 Artists horizontal bar chart (`Avg Track Popularity`), Top Genres bar/donut chart.
   - **Page 3 — Audio Feature Matrix:** Scatter plot (`Danceability` vs `Popularity`), Energy vs Acousticness comparison.
