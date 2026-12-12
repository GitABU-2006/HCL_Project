"""End-to-end verification tests for Music Streaming Trends Analysis."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.main import app


class TestMusicStreamingPlatform(unittest.TestCase):
    """Verify real dataset cleaning, API endpoints, SQL queries, and frontend bundle."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def test_cleaning_and_data_honesty(self) -> None:
        summary = json.loads((PROJECT_ROOT / "data" / "clean" / "analytics_summary.json").read_text(encoding="utf-8"))
        dq = summary["data_quality"]
        meta = summary["dataset_metadata"]

        self.assertEqual(dq["raw_rows"], 114000)
        self.assertEqual(dq["same_genre_duplicate_rows_removed"], 450)
        self.assertEqual(dq["corrupt_null_duration_rows_removed"], 1)
        self.assertEqual(dq["clean_genre_rows"], 113549)
        self.assertEqual(dq["clean_unique_tracks"], 89740)
        self.assertEqual(dq["out_of_range_popularity_rows"], 0)
        self.assertEqual(dq["zero_tempo_anomaly_tracks"], 157)
        self.assertFalse(meta["has_stream_counts"])
        self.assertFalse(meta["has_release_date"])

        import csv
        dq_log_path = PROJECT_ROOT / "data" / "clean" / "data_quality_log.csv"
        self.assertTrue(dq_log_path.exists(), "data/clean/data_quality_log.csv missing")
        with dq_log_path.open("r", encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f))
        self.assertGreaterEqual(len(rows), 8)
        for col in ("issue", "rule_applied", "rows_affected", "explanation"):
            self.assertIn(col, rows[0])

    def test_star_schema_sql_and_p9_reports(self) -> None:
        self.assertTrue((PROJECT_ROOT / "sql" / "schema.sql").exists())
        self.assertTrue((PROJECT_ROOT / "sql" / "queries.sql").exists())
        self.assertTrue((PROJECT_ROOT / "data" / "clean" / "star_schema.db").exists())
        self.assertTrue((PROJECT_ROOT / "reports" / "kpis.json").exists())
        for png in [
            "01_popularity_tier_trend.png",
            "02_top10_artists_popularity.png",
            "03_top12_genres_popularity.png",
            "04_anomalies_and_audio_correlations.png",
        ]:
            self.assertTrue((PROJECT_ROOT / "reports" / png).exists(), f"Missing PNG: {png}")
        sql_csvs = list((PROJECT_ROOT / "reports" / "sql").glob("q*.csv"))
        self.assertEqual(len(sql_csvs), 7)

    def test_api_endpoints_and_filters(self) -> None:
        for path in [
            "/api/health",
            "/api/overview",
            "/api/artists?search=Olivia&min_tracks=1",
            "/api/tracks?genre=pop-film&sort_by=popularity&sort_dir=desc&page=1&page_size=10",
            "/api/tracks?sort_by=tempo&sort_dir=asc&page=2&page_size=5",
            "/api/sql-insights",
            "/api/powerbi-info",
        ]:
            resp = self.client.get(path)
            self.assertEqual(resp.status_code, 200, f"Failed endpoint: {path}")

        tracks_resp = self.client.get("/api/tracks?genre=pop-film&page=1&page_size=10").json()
        self.assertGreater(tracks_resp["total"], 0)
        for row in tracks_resp["tracks"]:
            self.assertEqual(row["track_genre"], "pop-film")

        sql_resp = self.client.get("/api/sql-insights").json()
        self.assertEqual(len(sql_resp["queries"]), 6)
        for q in sql_resp["queries"]:
            self.assertGreater(len(q["rows"]), 0)

    def test_frontend_dist_served(self) -> None:
        dist_index = PROJECT_ROOT / "frontend" / "dist" / "index.html"
        self.assertTrue(dist_index.exists(), "frontend/dist/index.html missing; run npm build")
        for route in ["/", "/overview", "/artists", "/genres", "/yearly", "/features", "/explorer", "/methodology"]:
            resp = self.client.get(route)
            self.assertEqual(resp.status_code, 200)
            self.assertIn("Music Streaming Trends Analysis", resp.text)

    def test_global_search_song_artist_and_empty(self) -> None:
        song_resp = self.client.get("/api/tracks?q=shape&sort_by=popularity&sort_dir=desc&page=1&page_size=8")
        self.assertEqual(song_resp.status_code, 200)
        song_data = song_resp.json()
        self.assertGreater(song_data["total"], 0)
        self.assertIn("shape", song_data["tracks"][0]["track_name"].lower())

        low = self.client.get("/api/tracks?q=taylor&sort_by=popularity&sort_dir=desc&page=1&page_size=8").json()
        high = self.client.get("/api/tracks?q=TAYLOR&sort_by=popularity&sort_dir=desc&page=1&page_size=8").json()
        self.assertGreater(low["total"], 0)
        self.assertEqual(low["total"], high["total"])

        empty = self.client.get("/api/tracks?q=zzznomatch999xyz&page=1&page_size=8").json()
        self.assertEqual(empty["total"], 0)
        self.assertEqual(empty["tracks"], [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
