import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { EChartBox } from '../charts/EChartBox';
import {
  NIGHT_AXIS_LABEL,
  NIGHT_AXIS_NAME,
  NIGHT_SPLIT_LINE,
  NIGHT_TOOLTIP,
} from '../charts/nightTheme';
import { useRouter } from '../router';
import type { ArtistMetric } from '../types/analytics';

interface ArtistsPageProps {
  topByPop: ArtistMetric[];
  topByCount: ArtistMetric[];
}

export function ArtistsPage({ topByPop, topByCount }: ArtistsPageProps) {
  const { navigate } = useRouter();
  const [metricMode, setMetricMode] = useState<'avg_popularity' | 'track_count'>('avg_popularity');
  const [search, setSearch] = useState('');
  const [minTracks, setMinTracks] = useState(5);
  const [tableArtists, setTableArtists] = useState<ArtistMetric[]>(topByPop);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.getArtists({
          search,
          min_tracks: minTracks,
          sort_by: metricMode,
          limit: 30,
        });
        if (active) setTableArtists(res.artists);
      } catch {
        // Keep current list on transient error
      }
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, minTracks, metricMode]);

  const top10 = useMemo(() => {
    const src = metricMode === 'avg_popularity' ? topByPop : topByCount;
    return src.slice(0, 10).slice().reverse();
  }, [metricMode, topByPop, topByCount]);

  const barOption = useMemo(() => {
    const names = top10.map((a) => a.primary_artist);
    const values = top10.map((a, idx) => {
      const rankFromTop = top10.length - idx;
      const color =
        rankFromTop === 1
          ? '#D6BD91' // Champagne #1
          : rankFromTop === 2
          ? '#80658E' // Muted Purple #2
          : rankFromTop === 3
          ? '#672D48' // Wine #3
          : '#3B4D70'; // Midnight Slate #4-10
      return {
        value: metricMode === 'avg_popularity' ? a.avg_popularity : a.track_count,
        itemStyle: { color, borderRadius: [0, 6, 6, 0] },
        artist: a,
      };
    });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        ...NIGHT_TOOLTIP,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(214, 189, 145, 0.06)' } },
        formatter: (params: Array<{ data: { artist: ArtistMetric } }>) => {
          const a = params[0]?.data?.artist;
          if (!a) return '';
          return `
            <div style="font-family:'Cormorant Garamond',serif;font-weight:700;font-size:17px;margin-bottom:4px;color:#D6BD91">${a.primary_artist}</div>
            <div>Avg Popularity: <b>${a.avg_popularity}</b> / 100</div>
            <div>Unique Tracks: <b>${a.track_count}</b> · Peak: <b>${a.max_popularity}</b></div>
          `;
        },
      },
      grid: { left: 150, right: 44, top: 12, bottom: 36 },
      xAxis: {
        type: 'value',
        name: metricMode === 'avg_popularity' ? 'Avg Popularity (0–100)' : 'Unique Tracks',
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: NIGHT_AXIS_NAME,
        axisLabel: NIGHT_AXIS_LABEL,
        splitLine: NIGHT_SPLIT_LINE,
      },
      yAxis: {
        type: 'category',
        data: names,
        axisLabel: { color: '#F0EDF5', fontSize: 13.5, fontWeight: 500, fontFamily: '"Manrope", sans-serif' },
        axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } },
      },
      series: [
        {
          type: 'bar',
          data: values,
          barWidth: 20,
          label: { show: true, position: 'right', color: '#D6BD91', fontSize: 13, fontWeight: 600 },
        },
      ],
    };
  }, [top10, metricMode]);

  const openArtistInExplorer = (artistName: string) => {
    navigate(`/explorer?artist=${encodeURIComponent(artistName)}`);
  };

  return (
    <div className="page-enter page-shell">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6BD91]/20 pb-6">
        <div>
          <p className="editorial-kicker">Chapter 02 · Artist Intelligence</p>
          <h1 className="page-title mt-1.5">
            Top Artists &amp; <span className="italic text-[#D6BD91]">Popularity</span> Rankings
          </h1>
          <p className="body-copy mt-2 max-w-2xl">
            Ranked by Spotify Popularity (0–100) and unique track count, as stream counts are absent from the source CSV. Click any artist to explore their tracks.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#80658E]/40 bg-[#101A30] p-1">
          <button
            type="button"
            onClick={() => setMetricMode('avg_popularity')}
            className={`rounded-lg px-4 py-2 text-[13.5px] font-semibold transition-all ${
              metricMode === 'avg_popularity'
                ? 'bg-[#672D48] text-[#F0EDF5] ring-1 ring-[#D6BD91]/40'
                : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
            }`}
          >
            Avg Popularity
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('track_count')}
            className={`rounded-lg px-4 py-2 text-[13.5px] font-semibold transition-all ${
              metricMode === 'track_count'
                ? 'bg-[#381C32] text-[#D6BD91] ring-1 ring-[#D6BD91]/40'
                : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
            }`}
          >
            Catalog Volume
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h2 className="card-heading">
              Top 10 Artists ({metricMode === 'avg_popularity' ? 'Min 5 Tracks' : 'Unique Track Count'})
            </h2>
            <span className="rounded-full border border-[#D6BD91]/35 bg-[#080D1B]/80 px-3 py-0.5 font-metrics text-[12px] font-semibold text-[#D6BD91]">
              TOP 3 HIGHLIGHTED
            </span>
          </div>
          <p className="card-sub mb-3">
            #1 Champagne · #2 Muted Purple · #3 Wine. Click any bar to filter tracks.
          </p>
          <EChartBox
            option={barOption}
            height={380}
            ariaLabel="Horizontal bar chart of top 10 artists"
            onPointClick={(params: unknown) => {
              const p = params as { name?: string };
              if (p?.name) openArtistInExplorer(p.name);
            }}
          />
        </div>

        <div className="night-card flex flex-col rounded-2xl p-6 xl:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="card-heading">Artist Leaderboard</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#D6BD91]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search artist..."
                  aria-label="Search artist leaderboard"
                  className="night-input h-9.5 rounded-xl pl-9 pr-3 text-[13.5px]"
                />
              </div>
              <select
                value={minTracks}
                onChange={(e) => setMinTracks(Number(e.target.value))}
                aria-label="Minimum unique tracks per artist"
                className="night-input h-9.5 rounded-xl px-3 text-[13.5px] font-medium"
              >
                <option value={1}>1+ tracks</option>
                <option value={5}>5+ tracks</option>
                <option value={10}>10+ tracks</option>
                <option value={25}>25+ tracks</option>
              </select>
            </div>
          </div>

          <div className="max-h-[380px] overflow-auto rounded-xl border border-[#D6BD91]/20">
            <table className="w-full border-collapse text-left tabular-nums">
              <thead className="sticky top-0 bg-[#080D1B] font-metrics text-[13.5px] uppercase tracking-wider text-[#D6BD91]">
                <tr className="border-b border-[#D6BD91]/20">
                  <th className="px-3.5 py-3.5 font-semibold">#</th>
                  <th className="px-3.5 py-3.5 font-semibold">Artist</th>
                  <th className="px-3.5 py-3.5 font-semibold text-right">Tracks</th>
                  <th className="px-3.5 py-3.5 font-semibold text-right">Avg Pop.</th>
                  <th className="px-3.5 py-3.5 font-semibold text-right">Peak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6BD91]/12 text-[15px]">
                {tableArtists.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-[14px] text-[#F0EDF5]/65">
                      No artists match that filter.
                    </td>
                  </tr>
                ) : (
                  tableArtists.map((a, idx) => (
                    <tr
                      key={a.primary_artist}
                      onClick={() => openArtistInExplorer(a.primary_artist)}
                      className="cursor-pointer transition-colors hover:bg-[#381C32]/50"
                    >
                      <td className="px-3.5 py-2.5 text-[13px] font-semibold text-[#D6BD91]">
                        {idx < 3 ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#672D48] text-[12px] font-bold text-[#F0EDF5]">
                            {idx + 1}
                          </span>
                        ) : (
                          idx + 1
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-[#F0EDF5]">{a.primary_artist}</td>
                      <td className="px-3.5 py-2.5 text-right font-metrics text-[#F0EDF5]/80">{a.track_count}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        <span className="inline-flex rounded-full border border-[#D6BD91]/35 bg-[#381C32]/75 px-2.5 py-0.5 font-metrics text-[13px] font-bold text-[#D6BD91]">
                          {a.avg_popularity}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-metrics text-[#C7B7D4]">{a.max_popularity}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
