import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Disc3, RotateCcw, Search, X } from 'lucide-react';
import { api } from '../api/client';
import { TrackPreviewPlayer } from '../components/TrackPreviewPlayer';
import { useRouter } from '../router';
import type { GenreMetric, TrackRow, TracksResponse } from '../types/analytics';

interface ExplorerPageProps {
  genres: GenreMetric[];
  initialSelectedTrack: TrackRow | null;
  onClearInitialTrack: () => void;
}

export function ExplorerPage({
  genres,
  initialSelectedTrack,
  onClearInitialTrack,
}: ExplorerPageProps) {
  const { search: urlSearch, navigate } = useRouter();
  const [q, setQ] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('all');
  const [explicit, setExplicit] = useState<'all' | 'true' | 'false'>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'tempo' | 'energy' | 'danceability'>('popularity');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TracksResponse | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<TrackRow | null>(initialSelectedTrack);
  const [targetTrackId, setTargetTrackId] = useState('');

  useEffect(() => {
    if (initialSelectedTrack) {
      setSelectedTrack(initialSelectedTrack);
      setQ(initialSelectedTrack.track_name);
      setArtist('');
      setGenre('all');
      setTargetTrackId(initialSelectedTrack.track_id);
      setPage(1);
      onClearInitialTrack();
    }
  }, [initialSelectedTrack, onClearInitialTrack]);

  useEffect(() => {
    const params = new URLSearchParams(urlSearch);
    const urlQ = params.get('q') || '';
    const urlArtist = params.get('artist') || '';
    const urlGenre = params.get('genre') || '';
    const urlTrackId = params.get('trackId') || '';
    if (urlQ) {
      setQ(urlQ);
      setPage(1);
    }
    if (urlArtist) {
      setArtist(urlArtist);
      setPage(1);
    }
    if (urlGenre) {
      setGenre(urlGenre);
      setPage(1);
    }
    if (urlTrackId) {
      setTargetTrackId(urlTrackId);
    }
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.getTracks({
          q,
          artist,
          genre,
          explicit,
          sort_by: sortBy,
          sort_dir: sortDir,
          page,
          page_size: 15,
        });
        if (!active) return;
        setData(res);
        if (targetTrackId) {
          const matched = res.tracks.find((t) => t.track_id === targetTrackId);
          if (matched) setSelectedTrack(matched);
        } else if (res.tracks.length > 0 && !selectedTrack) {
          setSelectedTrack(res.tracks[0]);
        }
      } catch {
        // Keep prior page on transient error
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [q, artist, genre, explicit, sortBy, sortDir, page, targetTrackId]);

  const clearFilters = () => {
    setQ('');
    setArtist('');
    setGenre('all');
    setExplicit('all');
    setSortBy('popularity');
    setSortDir('desc');
    setPage(1);
    setTargetTrackId('');
    setSelectedTrack(null);
    if (urlSearch) navigate('/explorer');
  };

  return (
    <div className="page-enter page-shell">
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6BD91]/20 pb-6">
        <div>
          <p className="editorial-kicker">Chapter 06 · Interactive Data Explorer</p>
          <h1 className="page-title mt-1.5">
            Track Catalog{' '}
            <span className="font-metrics text-2xl font-bold text-[#D6BD91] sm:text-3xl">
              ({data ? data.total.toLocaleString() : '89,740'})
            </span>
          </h1>
          <p className="body-copy mt-2">
            Search, filter, sort, and listen to real Spotify track previews alongside full acoustic telemetry.
          </p>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D6BD91]/35 bg-[#101A30] px-4 py-2.5 text-[13.5px] font-semibold text-[#F0EDF5] transition-all hover:border-[#D6BD91] hover:bg-[#381C32]"
        >
          <RotateCcw className="h-4 w-4 text-[#D6BD91]" /> Reset Filters
        </button>
      </div>

      {/* Responsive 2-Row Filter Toolbar (Prevents clipping at any width) */}
      <div className="night-panel mb-6 space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#D6BD91]" />
            <input
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); setTargetTrackId(''); setPage(1); }}
              placeholder="Search track title or album..."
              aria-label="Search tracks by name or album"
              className="night-input h-10.5 w-full rounded-xl pl-10 pr-3 text-[14px]"
            />
          </div>

          <input
            type="search"
            value={artist}
            onChange={(e) => { setArtist(e.target.value); setPage(1); }}
            placeholder="Filter by artist name..."
            aria-label="Filter by artist"
            className="night-input h-10.5 w-full rounded-xl px-3.5 text-[14px]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={genre}
            onChange={(e) => { setGenre(e.target.value); setPage(1); }}
            aria-label="Filter by genre"
            className="night-input h-10 rounded-xl px-3.5 text-[13.5px] font-medium"
          >
            <option value="all">All Genres (114)</option>
            {genres
              .slice()
              .sort((a, b) => a.track_genre.localeCompare(b.track_genre))
              .map((g) => (
                <option key={g.track_genre} value={g.track_genre}>{g.track_genre}</option>
              ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value as typeof sortBy); setPage(1); }}
            aria-label="Sort tracks by"
            className="night-input h-10 rounded-xl px-3.5 text-[13.5px] font-medium"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="tempo">Sort: Tempo (BPM)</option>
            <option value="energy">Sort: Energy</option>
            <option value="danceability">Sort: Danceability</option>
          </select>

          <select
            value={sortDir}
            onChange={(e) => { setSortDir(e.target.value as 'asc' | 'desc'); setPage(1); }}
            aria-label="Sort direction"
            className="night-input h-10 rounded-xl px-3.5 text-[13.5px] font-medium"
          >
            <option value="desc">Order: High to Low</option>
            <option value="asc">Order: Low to High</option>
          </select>

          <select
            value={explicit}
            onChange={(e) => { setExplicit(e.target.value as typeof explicit); setPage(1); }}
            aria-label="Explicit filter"
            className="night-input h-10 rounded-xl px-3.5 text-[13.5px] font-medium"
          >
            <option value="all">Rating: All Tracks</option>
            <option value="false">Clean Only</option>
            <option value="true">Explicit Only</option>
          </select>
        </div>
      </div>

      {/* Main Grid: items-start prevents giant empty vertical space below short tables */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="night-card min-w-0 overflow-hidden rounded-2xl xl:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left tabular-nums">
              <thead className="bg-[#080D1B]/90 font-metrics text-[13.5px] uppercase tracking-wider text-[#D6BD91]">
                <tr className="border-b border-[#D6BD91]/20">
                  <th className="px-4 py-3.5 font-semibold">Track</th>
                  <th className="px-4 py-3.5 font-semibold">Artist(s)</th>
                  <th className="px-4 py-3.5 font-semibold">Genre</th>
                  <th className="px-3 py-3.5 font-semibold text-right">Pop.</th>
                  <th className="px-3 py-3.5 font-semibold text-right">BPM</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Dance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6BD91]/12 text-[15px]">
                {!data || data.tracks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-[14.5px] text-[#F0EDF5]/65">
                      {data ? 'No tracks match those filters.' : 'Loading tracks...'}
                    </td>
                  </tr>
                ) : (
                  data.tracks.map((tr) => {
                    const isSelected = selectedTrack?.track_id === tr.track_id;
                    return (
                      <tr
                        key={tr.track_id}
                        onClick={() => setSelectedTrack(tr)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#672D48]/45' : 'hover:bg-[#381C32]/40'
                        }`}
                      >
                        <td className="max-w-[200px] truncate px-4 py-3 font-semibold text-[#F0EDF5]">
                          {tr.track_name}
                        </td>
                        <td className="max-w-[170px] truncate px-4 py-3 text-[#F0EDF5]/75">
                          {tr.artists.replaceAll(';', ', ')}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block whitespace-nowrap rounded-full border border-[#80658E]/45 bg-[#080D1B]/70 px-2.5 py-0.5 font-metrics text-[12px] font-medium text-[#D6BD91]">
                            {tr.track_genre}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-metrics font-bold text-[#D6BD91]">
                          {tr.popularity}
                        </td>
                        <td className="px-3 py-3 text-right font-metrics text-[#F0EDF5]/85">
                          {tr.tempo.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 text-right font-metrics font-semibold text-[#C9A8D6]">
                          {tr.danceability.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D6BD91]/18 bg-[#080D1B]/70 px-4 py-3.5 text-[13.5px] text-[#F0EDF5]/80">
            <span>
              Page <strong className="font-metrics text-[#D6BD91]">{data?.page ?? 1}</strong> of{' '}
              <strong className="font-metrics text-[#D6BD91]">{data?.total_pages.toLocaleString() ?? 1}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D6BD91]/30 bg-[#101A30] px-3 py-1.5 text-[13px] font-semibold text-[#F0EDF5] transition-colors hover:border-[#D6BD91] hover:bg-[#672D48] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                disabled={!data || page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D6BD91]/30 bg-[#101A30] px-3 py-1.5 text-[13px] font-semibold text-[#F0EDF5] transition-colors hover:border-[#D6BD91] hover:bg-[#672D48] disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Track Inspector + Audio Preview Playback */}
        <aside className="rounded-2xl border border-[#D6BD91]/30 bg-gradient-to-b from-[#101A30]/95 via-[#181D36]/95 to-[#381C32]/90 p-6 text-[#F0EDF5] shadow-2xl backdrop-blur-xl xl:sticky xl:top-20 xl:col-span-4">
          {selectedTrack ? (
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center rounded-full border border-[#D6BD91]/40 bg-[#672D48]/50 px-3 py-0.5 font-metrics text-[12px] font-semibold uppercase tracking-[0.14em] text-[#D6BD91]">
                  Selected Track
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTrack(null)}
                  aria-label="Clear selected track"
                  className="rounded-lg p-1 text-[#F0EDF5]/60 hover:bg-[#F0EDF5]/10 hover:text-[#F0EDF5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2 className="font-editorial mt-3 text-[26px] font-bold leading-snug text-[#F0EDF5]">
                {selectedTrack.track_name}
              </h2>
              <p className="mt-1 text-[16px] font-medium text-[#D6BD91]">
                {selectedTrack.artists.replaceAll(';', ', ')}
              </p>
              <p className="mt-1 text-[14px] text-[#DED8EA]">
                {selectedTrack.album_name} · <span className="font-semibold text-[#C7B7D4]">{selectedTrack.track_genre}</span>
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 tabular-nums">
                <div className="rounded-xl border border-[#D6BD91]/25 bg-[#080D1B]/65 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-wider text-[#D6BD91]">Popularity</div>
                  <div className="stat-value mt-1 text-2xl font-bold text-[#F0EDF5]">
                    {selectedTrack.popularity}
                  </div>
                </div>
                <div className="rounded-xl border border-[#80658E]/30 bg-[#080D1B]/65 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-wider text-[#C7B7D4]">Tempo</div>
                  <div className="stat-value mt-1 text-2xl font-bold text-[#F0EDF5]">
                    {selectedTrack.tempo.toFixed(0)} <span className="text-[13px] font-normal text-[#F0EDF5]/65">BPM</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-[13.5px]">
                {[
                  ['Danceability', selectedTrack.danceability, '#D6BD91'],
                  ['Energy', selectedTrack.energy, '#80658E'],
                  ['Valence', selectedTrack.valence, '#F0EDF5'],
                  ['Acousticness', selectedTrack.acousticness, '#B67B94'],
                ].map(([label, rawVal, color]) => (
                  <div key={String(label)}>
                    <div className="mb-1 flex justify-between">
                      <span className="text-[#F0EDF5]/80">{label}</span>
                      <span className="font-metrics tabular-nums font-semibold text-[#F0EDF5]">
                        {Number(rawVal).toFixed(3)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F0EDF5]/12">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.round(Number(rawVal) * 100)}%`, backgroundColor: String(color) }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Actual Music Preview Playback */}
              <TrackPreviewPlayer track={selectedTrack} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6BD91]/35 bg-[#672D48]/35 text-[#D6BD91]">
                <Disc3 className="spin-vinyl h-7 w-7" />
              </span>
              <h2 className="font-editorial mt-4 text-2xl font-bold text-[#F0EDF5]">Select a Track</h2>
              <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-[#F0EDF5]/70">
                Click any row in the table—or pick a track from the top global search—to inspect telemetry and play a preview.
              </p>
            </div>
          )}

          <p className="mt-5 border-t border-[#D6BD91]/18 pt-3 font-metrics text-[12px] uppercase tracking-wider text-[#F0EDF5]/55">
            Release Year: N/A in source CSV
          </p>
        </aside>
      </div>
    </div>
  );
}
