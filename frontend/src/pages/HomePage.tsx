import {
  Activity,
  ArrowRight,
  BarChart2,
  CalendarRange,
  Compass,
  Database,
  Disc3,
  Layers,
  Mic2,
  Sparkles,
} from 'lucide-react';
import { Link } from '../router';
import type { KpiSummary } from '../types/analytics';

const WAVE_HEIGHTS = [24, 54, 38, 86, 62, 96, 46, 74, 90, 40, 88, 56, 78, 34, 84, 50, 68, 32, 60, 42];

const CHAPTERS = [
  {
    num: '01',
    to: '/overview',
    title: 'Overview',
    subtitle: 'Executive KPI benchmarks & cross-genre corpus verification',
    accent: 'border-l-4 border-l-[#D6BD91]',
    icon: BarChart2,
  },
  {
    num: '02',
    to: '/artists',
    title: 'Artist Intelligence',
    subtitle: 'Popularity leaders, catalog volume & searchable roster',
    accent: 'border-l-4 border-l-[#672D48]',
    icon: Mic2,
  },
  {
    num: '03',
    to: '/genres',
    title: 'Genre Analysis',
    subtitle: '114-genre hierarchy, track share & popularity contrast',
    accent: 'border-l-4 border-l-[#80658E]',
    icon: Layers,
  },
  {
    num: '04',
    to: '/yearly',
    title: 'Yearly Trends',
    subtitle: 'Audio trajectory curves & catalog tempo volume across deciles',
    accent: 'border-l-4 border-l-[#D6BD91]',
    icon: CalendarRange,
  },
  {
    num: '05',
    to: '/features',
    title: 'Audio Features',
    subtitle: 'Pearson correlations, scatter analysis, radar DNA & histogram',
    accent: 'border-l-4 border-l-[#672D48]',
    icon: Activity,
  },
  {
    num: '06',
    to: '/explorer',
    title: 'Track Explorer',
    subtitle: 'Search 89,740 songs & stream real Spotify track previews',
    accent: 'border-l-4 border-l-[#80658E]',
    icon: Compass,
  },
  {
    num: '07',
    to: '/methodology',
    title: 'Data Quality & Methodology',
    subtitle: 'Python cleaning audit, Oracle SQL queries & Power BI DAX',
    accent: 'border-l-4 border-l-[#D6BD91]',
    icon: Database,
  },
] as const;

export function HomePage({ kpis }: { kpis: KpiSummary }) {
  return (
    <div className="page-enter">
      {/* Night-Sky Editorial Hero */}
      <section className="page-shell pb-10 pt-8 lg:pb-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6BD91]/35 bg-[#381C32]/65 px-4 py-1.5 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#D6BD91]">
              <Sparkles className="h-3.5 w-3.5 text-[#D6BD91]" />
              <span>Midnight Music Intelligence</span>
            </div>

            <h1 className="page-title mt-5">
              Music Streaming{' '}
              <span className="italic font-semibold text-[#D6BD91]">Trends</span> Analysis
            </h1>

            <p className="font-editorial mt-4 text-2xl italic font-medium text-[#DED4EB] sm:text-[28px]">
              &ldquo;The Science Behind Every Sound&rdquo;
            </p>

            <p className="body-copy mt-5 max-w-xl">
              An atmospheric analytics platform built on{' '}
              <strong className="font-metrics font-semibold text-[#D6BD91]">
                {kpis.total_raw_rows.toLocaleString()}
              </strong>{' '}
              Spotify records across{' '}
              <strong className="font-metrics font-semibold text-[#F0EDF5]">
                {kpis.total_genres}
              </strong>{' '}
              distinct genres&mdash;combining Python statistical analysis, Oracle SQL queries, and interactive audio playback across{' '}
              <strong className="font-metrics font-semibold text-[#D6BD91]">
                {kpis.total_unique_tracks.toLocaleString()}
              </strong>{' '}
              cleaned unique tracks.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/overview"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#672D48] to-[#381C32] px-6 py-3.5 text-[14.5px] font-semibold text-[#F0EDF5] ring-1 ring-[#D6BD91]/45 shadow-lg transition-all hover:-translate-y-0.5 hover:from-[#7A3555] hover:to-[#672D48]"
              >
                Explore Overview <ArrowRight className="h-4 w-4 text-[#D6BD91]" />
              </Link>
              <Link
                to="/explorer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#80658E]/45 bg-[#101A30]/80 px-5 py-3.5 text-[14.5px] font-semibold text-[#F0EDF5] transition-all hover:border-[#D6BD91] hover:bg-[#101A30]"
              >
                Open Track Explorer
              </Link>
            </div>
          </div>

          {/* Nocturnal Equalizer Telemetry Monitor */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#D6BD91]/30 bg-gradient-to-br from-[#101A30]/92 via-[#191E38]/92 to-[#381C32]/90 p-6 text-[#F0EDF5] shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-[#D6BD91]/20 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Disc3 className="spin-vinyl h-5 w-5 text-[#D6BD91]" />
                  <span className="font-metrics text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#F0EDF5]">
                    Sonic Signature Monitor
                  </span>
                </div>
                <span className="rounded-full border border-[#D6BD91]/35 bg-[#672D48]/60 px-2.5 py-0.5 font-metrics text-[12px] font-medium text-[#D6BD91]">
                  LIVE CORPUS
                </span>
              </div>

              <div
                className="flex h-32 items-end justify-between gap-1.5 rounded-2xl border border-[#D6BD91]/18 bg-[#080D1B]/75 px-4 py-4"
                aria-hidden="true"
              >
                {WAVE_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="eq-bar flex-1 rounded-full bg-gradient-to-t from-[#672D48] via-[#80658E] to-[#D6BD91]"
                    style={{ height: `${h}%`, animationDelay: `${(i % 7) * 0.16}s` }}
                  />
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-[#D6BD91]/20 bg-[#080D1B]/65 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-[0.12em] text-[#80658E]">
                    Unique Tracks
                  </div>
                  <div className="stat-value mt-1 text-2xl font-bold text-[#F0EDF5]">
                    {kpis.total_unique_tracks.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6BD91]/25 bg-[#381C32]/55 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-[0.12em] text-[#D6BD91]">
                    Top Genre
                  </div>
                  <div className="font-editorial mt-1 truncate text-[22px] italic font-semibold capitalize text-[#F0EDF5]">
                    {kpis.most_popular_genre}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6BD91]/20 bg-[#080D1B]/65 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-[0.12em] text-[#80658E]">
                    Unique Artists
                  </div>
                  <div className="stat-value mt-1 text-2xl font-bold text-[#F0EDF5]">
                    {kpis.total_unique_artists.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6BD91]/30 bg-[#672D48]/35 p-3.5">
                  <div className="font-metrics text-[12px] uppercase tracking-[0.12em] text-[#F0EDF5]/85">
                    Mean Popularity
                  </div>
                  <div className="stat-value mt-1 text-2xl font-bold text-[#D6BD91]">
                    {kpis.avg_popularity}
                    <span className="ml-1 text-[13px] font-normal text-[#F0EDF5]/65">/ 100</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analytical Sections Directory */}
      <section className="page-shell pt-2">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6BD91]/20 pb-5">
          <div>
            <p className="editorial-kicker">Explore Sections</p>
            <h2 className="section-heading mt-1.5">
              Analytics <span className="italic text-[#D6BD91]">Workspace</span> Directory
            </h2>
          </div>
          <p className="body-copy max-w-md">
            Select any chapter from the sidebar or below, or search any song and artist immediately using the top search bar.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((ch) => {
            const Icon = ch.icon;
            return (
              <Link
                key={ch.to}
                to={ch.to}
                className={`night-card group flex flex-col justify-between rounded-2xl p-6 no-underline ${ch.accent}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-metrics text-[13px] font-bold tracking-[0.16em] text-[#D6BD91]">
                      SECTION {ch.num}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6BD91]/25 bg-[#080D1B]/70 text-[#D6BD91] transition-colors group-hover:bg-[#672D48] group-hover:text-[#F0EDF5]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <h3 className="card-heading mt-4 group-hover:text-[#D6BD91]">{ch.title}</h3>
                  <p className="card-sub mt-2">{ch.subtitle}</p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 font-metrics text-[14px] font-semibold text-[#D6BD91]">
                  <span>Open Section</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
