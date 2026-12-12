import { useMemo, useState } from 'react';
import { EChartBox } from '../charts/EChartBox';
import {
  NIGHT_AXIS_LABEL,
  NIGHT_AXIS_NAME,
  NIGHT_LEGEND_TEXT,
  NIGHT_PALETTE,
  NIGHT_SPLIT_LINE,
  NIGHT_TOOLTIP,
} from '../charts/nightTheme';
import { useRouter } from '../router';
import type { GenreMetric } from '../types/analytics';

export function GenresPage({ allGenres }: { allGenres: GenreMetric[] }) {
  const { navigate } = useRouter();
  const [genreFilter, setGenreFilter] = useState<'top12' | 'bottom12' | 'all_search'>('top12');
  const [query, setQuery] = useState('');

  const visibleGenres = useMemo(() => {
    if (genreFilter === 'top12') return allGenres.slice(0, 12);
    if (genreFilter === 'bottom12') return allGenres.slice(-12).reverse();
    const q = query.trim().toLowerCase();
    return (q ? allGenres.filter((g) => g.track_genre.toLowerCase().includes(q)) : allGenres).slice(0, 12);
  }, [allGenres, genreFilter, query]);

  const donutOption = useMemo(() => {
    const top10 = allGenres.slice(0, 10);
    return {
      backgroundColor: 'transparent',
      tooltip: {
        ...NIGHT_TOOLTIP,
        trigger: 'item',
        formatter: (p: { name: string; value: number; percent: number; data: { avgPop: number } }) =>
          `<b style="font-family:'Cormorant Garamond',serif;font-size:17px;color:#D6BD91">${p.name}</b><br/>Tracks: <b>${p.value}</b> (${p.percent}%)<br/>Avg Popularity: <b>${p.data.avgPop}</b>`,
      },
      legend: { type: 'scroll', bottom: 0, textStyle: NIGHT_LEGEND_TEXT, pageTextStyle: { color: '#D6BD91' } },
      series: [
        {
          type: 'pie',
          radius: ['50%', '76%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: '#101A30', borderWidth: 2.5, borderRadius: 5 },
          label: { show: false },
          data: top10.map((g, i) => ({
            name: g.track_genre,
            value: g.track_count,
            avgPop: g.avg_popularity,
            itemStyle: { color: NIGHT_PALETTE[i % NIGHT_PALETTE.length] },
          })),
        },
      ],
    };
  }, [allGenres]);

  const genreBarOption = useMemo(() => {
    const list = visibleGenres.slice().reverse();
    return {
      backgroundColor: 'transparent',
      tooltip: {
        ...NIGHT_TOOLTIP,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(214, 189, 145, 0.06)' } },
      },
      grid: { left: 125, right: 40, top: 12, bottom: 36 },
      xAxis: {
        type: 'value',
        name: 'Avg Popularity (0–100)',
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: NIGHT_AXIS_NAME,
        axisLabel: NIGHT_AXIS_LABEL,
        splitLine: NIGHT_SPLIT_LINE,
      },
      yAxis: {
        type: 'category',
        data: list.map((g) => g.track_genre),
        axisLabel: { color: '#F0EDF5', fontSize: 13.5, fontWeight: 500 },
        axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } },
      },
      series: [
        {
          name: 'Avg Popularity',
          type: 'bar',
          barWidth: 18,
          data: list.map((g) => ({
            value: g.avg_popularity,
            itemStyle: {
              color: g.avg_popularity >= 50 ? '#D6BD91' : g.avg_popularity >= 35 ? '#80658E' : '#672D48',
              borderRadius: [0, 6, 6, 0],
            },
          })),
          label: { show: true, position: 'right', color: '#F0EDF5', fontSize: 13, fontWeight: 600 },
        },
      ],
    };
  }, [visibleGenres]);

  const openGenreInExplorer = (genreName: string) => {
    navigate(`/explorer?genre=${encodeURIComponent(genreName)}`);
  };

  return (
    <div className="page-enter page-shell">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6BD91]/20 pb-6">
        <div>
          <p className="editorial-kicker">Chapter 03 · Genre Landscapes</p>
          <h1 className="page-title mt-1.5">
            Genre Distribution &amp; <span className="italic text-[#D6BD91]">Popularity</span>
          </h1>
          <p className="body-copy mt-2 max-w-xl">
            Compare all {allGenres.length} Spotify genres. Click any donut slice or bar to explore matching songs with audio preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl border border-[#80658E]/40 bg-[#101A30] p-1 text-[13.5px]">
            {([
              ['top12', 'Top 12'],
              ['bottom12', 'Lowest 12'],
              ['all_search', 'Search 114'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGenreFilter(key)}
                className={`rounded-lg px-3.5 py-1.5 font-semibold transition-all ${
                  genreFilter === key
                    ? 'bg-[#672D48] text-[#F0EDF5] ring-1 ring-[#D6BD91]/40'
                    : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {genreFilter === 'all_search' && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter genre..."
              aria-label="Filter genre name"
              className="night-input h-9.5 rounded-xl px-3.5 text-[13.5px]"
            />
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="night-card rounded-2xl p-6 xl:col-span-5">
          <h2 className="card-heading">Top 10 Genres Track Share</h2>
          <p className="card-sub mb-3 mt-1">
            Track count distribution across top-performing genres.
          </p>
          <EChartBox
            option={donutOption}
            height={360}
            ariaLabel="Donut chart of top 10 genre distribution"
            onPointClick={(p: unknown) => {
              const item = p as { name?: string };
              if (item?.name) openGenreInExplorer(item.name);
            }}
          />
        </div>

        <div className="night-card rounded-2xl p-6 xl:col-span-7">
          <h2 className="card-heading">Average Popularity Comparison</h2>
          <p className="card-sub mb-3 mt-1">
            Champagne (&ge;50) · Muted Purple (35–49) · Wine (&lt;35).
          </p>
          <EChartBox
            option={genreBarOption}
            height={360}
            ariaLabel="Horizontal bar chart comparing genre popularity"
            onPointClick={(p: unknown) => {
              const item = p as { name?: string };
              if (item?.name) openGenreInExplorer(item.name);
            }}
          />
        </div>
      </div>
    </div>
  );
}
