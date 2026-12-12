export interface KpiSummary {
  total_raw_rows: number;
  total_unique_tracks: number;
  total_clean_genre_rows: number;
  total_unique_artists: number;
  total_unique_primary_artists: number;
  total_genres: number;
  avg_popularity: number;
  median_popularity: number;
  most_popular_genre: string;
  most_popular_genre_avg: number;
  most_popular_artist: string;
  most_popular_artist_avg: number;
  most_popular_artist_tracks: number;
  explicit_pct: number;
  avg_duration_sec: number;
}

export interface ArtistMetric {
  primary_artist: string;
  track_count: number;
  avg_popularity: number;
  max_popularity: number;
  total_popularity_score?: number;
  avg_danceability: number;
  avg_energy: number;
  avg_valence: number;
  avg_tempo: number;
  primary_genre?: string;
  sample_genre?: string;
}

export interface GenreMetric {
  track_genre: string;
  track_count: number;
  avg_popularity: number;
  max_popularity: number;
  avg_danceability: number;
  avg_energy: number;
  avg_acousticness: number;
  avg_valence: number;
  avg_tempo: number;
  avg_loudness: number;
  avg_speechiness: number;
  avg_instrumentalness: number;
}

export interface TierEvolution {
  pop_decile: number;
  tier_label: string;
  track_count: number;
  avg_popularity: number;
  danceability: number;
  energy: number;
  acousticness: number;
  valence: number;
  instrumentalness: number;
  tempo_norm: number;
  avg_tempo: number;
  avg_duration_sec: number;
}

export interface ScatterPoint {
  track_id: string;
  track_name: string;
  primary_artist: string;
  track_genre: string;
  popularity: number;
  danceability: number;
  energy: number;
  valence: number;
  acousticness: number;
  tempo: number;
  loudness: number;
  duration_sec: number;
}

export interface DqTestCase {
  id: string;
  name: string;
  finding: string;
  handling: string;
  status: string;
}

export interface DataQualityReport {
  raw_rows: number;
  raw_columns: number;
  clean_unique_tracks: number;
  clean_genre_rows: number;
  null_counts_raw: Record<string, number>;
  exact_full_row_duplicates: number;
  track_id_cross_genre_duplicates: number;
  same_genre_duplicate_rows_removed: number;
  corrupt_null_duration_rows_removed: number;
  missing_release_date_rows: number;
  out_of_range_popularity_rows: number;
  zero_popularity_tracks: number;
  zero_tempo_anomaly_tracks: number;
  zero_duration_raw_rows: number;
  long_tracks_over_15min: number;
  test_cases: DqTestCase[];
}

export interface OverviewResponse {
  dataset_metadata: {
    source_file: string;
    has_stream_counts: boolean;
    has_release_date: boolean;
    limitation_notes: string[];
  };
  kpis: KpiSummary;
  data_quality: DataQualityReport;
  top_artists_by_avg_popularity: ArtistMetric[];
  top_artists_by_track_count: ArtistMetric[];
  all_genres: GenreMetric[];
  top_genres: GenreMetric[];
  radar_genres: GenreMetric[];
  popularity_histogram: { bin: string; count: number }[];
  popularity_tier_evolution: TierEvolution[];
  correlation_matrix: { columns: string[]; values: number[][] };
  scatter_sample: ScatterPoint[];
  audio_feature_summary: Record<string, { mean: number; median: number; std: number; min: number; max: number }>;
}

export interface TrackRow {
  track_id: string;
  track_name: string;
  artists: string;
  primary_artist: string;
  album_name: string;
  track_genre: string;
  popularity: number;
  duration_sec: number;
  explicit: number | boolean;
  danceability: number;
  energy: number;
  valence: number;
  acousticness: number;
  instrumentalness: number;
  speechiness: number;
  liveness: number;
  loudness: number;
  tempo: number;
}

export interface TracksResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  tracks: TrackRow[];
}

export interface SqlQueryResult {
  id: string;
  title: string;
  purpose: string;
  oracle_sql: string;
  execution_engine: string;
  columns: string[];
  rows: Record<string, string | number>[];
}

export interface PowerBiInfo {
  pbix_available: boolean;
  notice: string;
  kpis: KpiSummary;
  dax_measures: { name: string; formula: string }[];
}
