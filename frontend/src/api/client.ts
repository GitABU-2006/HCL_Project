import type {
  ArtistMetric,
  OverviewResponse,
  PowerBiInfo,
  SqlQueryResult,
  TracksResponse,
} from '../types/analytics';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API error (${res.status}) for ${url}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getOverview: () => fetchJson<OverviewResponse>('/api/overview'),
  getArtists: (params: { search?: string; min_tracks?: number; sort_by?: string; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.min_tracks !== undefined) qs.set('min_tracks', String(params.min_tracks));
    if (params.sort_by) qs.set('sort_by', params.sort_by);
    if (params.limit !== undefined) qs.set('limit', String(params.limit));
    return fetchJson<{ artists: ArtistMetric[]; count: number }>(`/api/artists?${qs.toString()}`);
  },
  getTracks: (params: {
    q?: string;
    artist?: string;
    genre?: string;
    explicit?: string;
    min_popularity?: number;
    max_popularity?: number;
    sort_by?: string;
    sort_dir?: string;
    page?: number;
    page_size?: number;
  }) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
    return fetchJson<TracksResponse>(`/api/tracks?${qs.toString()}`);
  },
  getSqlInsights: () => fetchJson<{ queries: SqlQueryResult[] }>('/api/sql-insights'),
  getPowerBiInfo: () => fetchJson<PowerBiInfo>('/api/powerbi-info'),
};
