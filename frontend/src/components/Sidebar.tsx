import {
  Activity,
  BarChart2,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Disc3,
  Home,
  Layers,
  Mic2,
  X,
} from 'lucide-react';
import { Link, useRouter } from '../router';

export const SIDEBAR_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/overview', label: 'Overview', icon: BarChart2 },
  { to: '/artists', label: 'Artist Intelligence', icon: Mic2 },
  { to: '/genres', label: 'Genre Analysis', icon: Layers },
  { to: '/yearly', label: 'Yearly Trends', icon: CalendarRange },
  { to: '/features', label: 'Audio Features', icon: Activity },
  { to: '/explorer', label: 'Track Explorer', icon: Compass },
  { to: '/methodology', label: 'Data Quality & Methodology', icon: Database },
] as const;

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { path } = useRouter();

  const renderLinks = (isCollapsed: boolean, closeOnClick: boolean) => (
    <nav aria-label="Primary sidebar navigation" className="flex flex-1 flex-col justify-start gap-1.5 overflow-y-auto px-3 py-5">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = path === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            title={isCollapsed ? item.label : undefined}
            onClick={closeOnClick ? onCloseMobile : undefined}
            className={`group relative flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-[15px] font-medium no-underline transition-all ${
              active
                ? 'bg-gradient-to-r from-[#672D48] to-[#381C32] text-[#F0EDF5] shadow-md shadow-black/30 ring-1 ring-[#D6BD91]/40'
                : 'text-[#F0EDF5]/80 hover:bg-[#F0EDF5]/[0.07] hover:text-[#F0EDF5]'
            } ${isCollapsed ? 'justify-center px-2' : ''}`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#D6BD91]"
              />
            )}
            <Icon
              className={`h-5 w-5 shrink-0 transition-colors ${
                active ? 'text-[#D6BD91]' : 'text-[#80658E] group-hover:text-[#D6BD91]'
              }`}
            />
            {!isCollapsed && <span className="truncate leading-snug">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:shrink-0 border-r border-[#D6BD91]/20 bg-gradient-to-b from-[#080D1B]/95 via-[#101A30]/95 to-[#381C32]/90 text-[#F0EDF5] backdrop-blur-xl transition-[width] duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#D6BD91]/15 px-3.5">
          <Link
            to="/"
            className={`flex items-center gap-2.5 text-[#F0EDF5] no-underline ${
              collapsed ? 'mx-auto' : ''
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D6BD91]/40 bg-gradient-to-br from-[#672D48] to-[#381C32] shadow-sm">
              <Disc3 className="spin-vinyl h-4.5 w-4.5 text-[#D6BD91]" />
            </span>
            {!collapsed && (
              <div className="min-w-0 leading-none">
                <div className="font-editorial text-[22px] font-bold tracking-tight">
                  Sound<span className="italic text-[#D6BD91]">Pulse</span>
                </div>
                <div className="font-metrics mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#80658E]">
                  Music Analytics
                </div>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse navigation sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D6BD91]/25 bg-[#F0EDF5]/5 text-[#D6BD91] transition-colors hover:bg-[#672D48]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-[#D6BD91]/15 py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand navigation sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D6BD91]/25 bg-[#F0EDF5]/5 text-[#D6BD91] transition-colors hover:bg-[#672D48]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderLinks(collapsed, false)}

        <div className="border-t border-[#D6BD91]/15 p-3">
          {!collapsed ? (
            <div className="rounded-xl border border-[#D6BD91]/20 bg-[#080D1B]/65 px-3.5 py-2.5 text-[13px] text-[#F0EDF5]/85">
              <div className="font-metrics text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6BD91]">
                Verified Corpus
              </div>
              <div className="mt-0.5 font-semibold text-[#F0EDF5]">89,740 Unique Tracks</div>
              <div className="text-[12px] text-[#C7B7D4]">Python · Oracle SQL · Power BI</div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D6BD91]" title="89,740 Verified Tracks" />
            </div>
          )}
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#080D1B]/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[#D6BD91]/30 bg-gradient-to-b from-[#080D1B] via-[#101A30] to-[#381C32] text-[#F0EDF5] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[#D6BD91]/20 px-4">
              <Link to="/" onClick={onCloseMobile} className="flex items-center gap-2.5 text-[#F0EDF5] no-underline">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6BD91]/40 bg-[#672D48]">
                  <Disc3 className="spin-vinyl h-4.5 w-4.5 text-[#D6BD91]" />
                </span>
                <span className="font-editorial text-[22px] font-bold">
                  Sound<span className="italic text-[#D6BD91]">Pulse</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D6BD91]/30 bg-[#F0EDF5]/10 text-[#F0EDF5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderLinks(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
