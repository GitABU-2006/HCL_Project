import { useEffect, useState } from 'react';
import { ArrowRight, Award, Disc3, Flame, Layers, Music2, Users } from 'lucide-react';
import { Link } from '../router';
import type { KpiSummary } from '../types/analytics';

function AnimatedNumber({ target, decimals = 0 }: { target: number; decimals?: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const eased = 1 - Math.pow(1 - Math.min(1, frame / totalFrames), 3);
      setVal(target * eased);
      if (frame >= totalFrames) window.clearInterval(timer);
    }, 18);
    return () => window.clearInterval(timer);
  }, [target]);

  return (
    <span className="tabular-nums">
      {decimals > 0
        ? val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : Math.round(val).toLocaleString()}
    </span>
  );
}

export function OverviewPage({ kpis }: { kpis: KpiSummary }) {
  const cards = [
    {
      label: 'Total Tracks Analyzed',
      value: <AnimatedNumber target={kpis.total_unique_tracks} />,
      sub: `Cleaned from ${kpis.total_raw_rows.toLocaleString()} raw rows`,
      icon: Music2,
      surface: 'night-card',
      iconCls: 'bg-[#672D48] text-[#F0EDF5] border border-[#D6BD91]/35',
    },
    {
      label: 'Total Unique Artists',
      value: <AnimatedNumber target={kpis.total_unique_artists} />,
      sub: `${kpis.total_unique_primary_artists.toLocaleString()} primary lead artists`,
      icon: Users,
      surface: 'night-panel',
      iconCls: 'bg-[#101A30] text-[#D6BD91] border border-[#D6BD91]/35',
    },
    {
      label: 'Total Genres Covered',
      value: <AnimatedNumber target={kpis.total_genres} />,
      sub: `${kpis.total_clean_genre_rows.toLocaleString()} track-genre mappings`,
      icon: Layers,
      surface: 'night-card',
      iconCls: 'bg-[#381C32] text-[#D6BD91] border border-[#80658E]/45',
    },
    {
      label: 'Average Popularity Score',
      value: (
        <>
          <AnimatedNumber target={kpis.avg_popularity} decimals={2} />
          <span className="ml-1.5 text-base font-medium text-[#D6BD91]">/ 100</span>
        </>
      ),
      sub: `Median ${kpis.median_popularity} · Avg ${kpis.avg_duration_sec}s duration`,
      icon: Flame,
      surface: 'rounded-2xl border border-[#D6BD91]/30 bg-gradient-to-br from-[#381C32]/85 to-[#101A30]/90 shadow-lg backdrop-blur-xl',
      iconCls: 'bg-[#D6BD91]/15 text-[#D6BD91] border border-[#D6BD91]/40',
    },
    {
      label: 'Most Popular Genre',
      value: <span className="font-editorial italic capitalize text-[#D6BD91]">{kpis.most_popular_genre}</span>,
      sub: `Mean score ${kpis.most_popular_genre_avg} / 100`,
      icon: Disc3,
      surface: 'rounded-2xl border border-[#80658E]/35 bg-gradient-to-br from-[#101A30]/90 to-[#672D48]/55 shadow-lg backdrop-blur-xl',
      iconCls: 'bg-[#672D48] text-[#F0EDF5] border border-[#D6BD91]/35',
    },
    {
      label: 'Highest Rated Artist',
      value: <span className="truncate font-editorial">{kpis.most_popular_artist}</span>,
      sub: `Mean ${kpis.most_popular_artist_avg} / 100 (${kpis.most_popular_artist_tracks} tracks)`,
      icon: Award,
      surface: 'night-panel',
      iconCls: 'bg-[#080D1B] text-[#D6BD91] border border-[#D6BD91]/35',
    },
  ];

  return (
    <div className="page-enter page-shell">
      {/* Night Sky Deep Burgundy Banner */}
      <div className="mb-9 rounded-3xl border border-[#D6BD91]/30 bg-gradient-to-r from-[#381C32]/85 via-[#672D48]/65 to-[#101A30]/90 p-7 text-[#F0EDF5] shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="editorial-kicker">Chapter 01 · Executive Overview</p>
            <h1 className="page-title mt-2">
              Verified Catalog <span className="italic font-normal text-[#D6BD91]">Benchmarks</span>
            </h1>
          </div>
          <p className="body-copy max-w-lg text-[#F0EDF5]/90">
            Calculated directly from cleaned Spotify track records using popularity (0–100); raw stream counts are not included in <code className="rounded bg-[#080D1B]/75 px-1.5 py-0.5 font-mono text-[14px] text-[#D6BD91]">dataset.csv</code>.
          </p>
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <article
              key={c.label}
              className={`rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5 ${c.surface}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-metrics text-[13.5px] font-semibold uppercase tracking-[0.14em] text-[#D6BD91]">
                    {c.label}
                  </p>
                  <div className="stat-value mt-3 truncate text-[2.35rem] font-bold leading-none text-[#F0EDF5]">
                    {c.value}
                  </div>
                </div>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.iconCls}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="card-sub mt-4">{c.sub}</p>
            </article>
          );
        })}
      </div>

      {/* Contextual Summary & Next Step */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="night-panel rounded-2xl p-6 lg:col-span-7">
          <p className="editorial-kicker">Analytical Integrity Note</p>
          <h2 className="card-heading mt-2">
            How <span className="italic text-[#D6BD91]">Cross-Genre Overlap</span> Shapes Catalog Counts
          </h2>
          <p className="body-copy mt-3">
            The source CSV contains <strong className="font-metrics text-[#F0EDF5]">{kpis.total_raw_rows.toLocaleString()}</strong> rows because popular tracks appear in multiple genre playlists. During preprocessing, Python separated these into{' '}
            <strong className="font-metrics text-[#D6BD91]">{kpis.total_unique_tracks.toLocaleString()}</strong> unique songs and{' '}
            <strong className="font-metrics text-[#C7B7D4]">{kpis.total_clean_genre_rows.toLocaleString()}</strong> genre-track mappings—eliminating duplicate bias in artist metrics.
          </p>
        </div>

        <div className="night-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <p className="editorial-kicker">Continue Exploration</p>
            <h2 className="card-heading mt-2">Inspect Artists &amp; Genres</h2>
            <p className="body-copy mt-2">
              Analyze artist leaderboards or compare sonic signatures across all {kpis.total_genres} music genres.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/artists"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#672D48] px-4.5 py-2.5 text-[14.5px] font-semibold text-[#F0EDF5] ring-1 ring-[#D6BD91]/35 hover:bg-[#381C32]"
            >
              Artist Intelligence <ArrowRight className="h-4 w-4 text-[#D6BD91]" />
            </Link>
            <Link
              to="/genres"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#80658E]/45 bg-[#080D1B]/70 px-4.5 py-2.5 text-[14.5px] font-semibold text-[#F0EDF5] hover:border-[#D6BD91]"
            >
              Genre Analysis <ArrowRight className="h-4 w-4 text-[#D6BD91]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
