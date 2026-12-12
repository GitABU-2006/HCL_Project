import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Disc3 } from 'lucide-react';
import { api } from './api/client';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { Sidebar } from './components/Sidebar';
import { StarfallBackdrop } from './components/StarfallBackdrop';
import { ArtistsPage } from './pages/ArtistsPage';
import { AudioFeaturesPage } from './pages/AudioFeaturesPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { GenresPage } from './pages/GenresPage';
import { HomePage } from './pages/HomePage';
import { MethodologyPage } from './pages/MethodologyPage';
import { OverviewPage } from './pages/OverviewPage';
import { YearlyTrendsPage } from './pages/YearlyTrendsPage';
import { Link, RouterProvider, useRouter } from './router';
import type { OverviewResponse, PowerBiInfo, SqlQueryResult, TrackRow } from './types/analytics';

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-8 px-4 py-12 sm:px-6">
      <div className="h-72 rounded-3xl border border-[#D6BD91]/20 bg-[#101A30]/75" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl border border-[#D6BD91]/20 bg-[#101A30]/65" />
        ))}
      </div>
    </div>
  );
}

function AppShell() {
  const { path } = useRouter();
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [sqlQueries, setSqlQueries] = useState<SqlQueryResult[]>([]);
  const [powerBi, setPowerBi] = useState<PowerBiInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedSearchTrack, setSelectedSearchTrack] = useState<TrackRow | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getOverview(), api.getSqlInsights(), api.getPowerBiInfo()])
      .then(([ov, sq, pbi]) => {
        if (!active) return;
        setOverview(ov);
        setSqlQueries(sq.queries);
        setPowerBi(pbi);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load analytics API');
      });
    return () => {
      active = false;
    };
  }, []);

  const clearSelectedSearchTrack = useCallback(() => {
    setSelectedSearchTrack(null);
  }, []);

  const renderPage = () => {
    if (!overview) return null;
    switch (path) {
      case '/':
        return <HomePage kpis={overview.kpis} />;
      case '/overview':
        return <OverviewPage kpis={overview.kpis} />;
      case '/artists':
        return (
          <ArtistsPage
            topByPop={overview.top_artists_by_avg_popularity}
            topByCount={overview.top_artists_by_track_count}
          />
        );
      case '/genres':
        return <GenresPage allGenres={overview.all_genres} />;
      case '/yearly':
        return <YearlyTrendsPage tiers={overview.popularity_tier_evolution} />;
      case '/features':
        return (
          <AudioFeaturesPage
            correlation={overview.correlation_matrix}
            scatterSample={overview.scatter_sample}
            radarGenres={overview.radar_genres}
            allGenres={overview.all_genres}
            histogram={overview.popularity_histogram}
          />
        );
      case '/explorer':
        return (
          <ExplorerPage
            genres={overview.all_genres}
            initialSelectedTrack={selectedSearchTrack}
            onClearInitialTrack={clearSelectedSearchTrack}
          />
        );
      case '/methodology':
        return (
          <MethodologyPage
            dq={overview.data_quality}
            queries={sqlQueries}
            powerBi={powerBi}
          />
        );
      default:
        return <HomePage kpis={overview.kpis} />;
    }
  };

  return (
    <div className="relative flex min-h-screen bg-[#080D1B] text-[#F0EDF5]">
      {/* Animated Starfall & Horizon Soundwave Wallpaper */}
      <StarfallBackdrop />

      {/* Persistent Left Vertical Sidebar */}
      <div className="relative z-20 shrink-0">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      </div>

      {/* Right Workspace Column: Top-Center Search Bar + Page Content + Footer */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <GlobalSearchBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectTrack={(track) => setSelectedSearchTrack(track)}
        />

        {error ? (
          <div className="mx-auto my-14 max-w-xl rounded-2xl border border-[#D6BD91]/35 bg-[#381C32]/85 p-6 shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-2.5 text-base font-semibold text-[#F0EDF5]">
              <AlertCircle className="h-5 w-5 text-[#D6BD91]" />
              Unable to connect to analytics backend
            </div>
            <p className="mt-2 text-sm text-[#F0EDF5]/80">{error}</p>
            <p className="mt-3 rounded-lg border border-[#D6BD91]/30 bg-[#080D1B] px-3 py-2 font-mono text-xs text-[#D6BD91]">
              Run npm run dev from project root to launch FastAPI + Vite.
            </p>
          </div>
        ) : !overview ? (
          <DashboardSkeleton />
        ) : (
          <main className="flex-1">{renderPage()}</main>
        )}

        <footer className="mt-auto border-t border-[#D6BD91]/18 bg-[#080D1B]/85 py-7 text-[#DED8EA] backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-4 px-5 text-[14px] sm:flex-row sm:px-8 xl:px-11">
            <Link to="/" className="flex items-center gap-2.5 text-[#F0EDF5] no-underline">
              <Disc3 className="h-4.5 w-4.5 text-[#D6BD91]" />
              <span className="font-editorial text-lg font-semibold">
                Sound<span className="italic text-[#D6BD91]">Pulse</span>
              </span>
              <span className="text-[#80658E]">·</span>
              <span className="text-[#F0EDF5]/75">Music Streaming Trends Analysis</span>
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-full border border-[#D6BD91]/30 bg-[#381C32]/75 px-3 py-0.5 font-metrics text-[12px] font-medium text-[#D6BD91]">
                Python + FastAPI
              </span>
              <span className="rounded-full border border-[#80658E]/35 bg-[#101A30] px-3 py-0.5 font-metrics text-[12px] font-medium text-[#F0EDF5]">
                Oracle SQL
              </span>
              <span className="rounded-full border border-[#D6BD91]/30 bg-[#672D48]/60 px-3 py-0.5 font-metrics text-[12px] font-medium text-[#F0EDF5]">
                Power BI Ready
              </span>
              <span className="text-[#80658E]">·</span>
              <span className="font-metrics tabular-nums text-[#D6BD91]">
                {overview?.kpis.total_unique_tracks.toLocaleString() ?? '89,740'} Unique Tracks
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
