import { useEffect, useRef, useState } from 'react';
import { Disc3, Menu, Music2, Search, X } from 'lucide-react';
import { api } from '../api/client';
import { useRouter } from '../router';
import type { TrackRow } from '../types/analytics';

interface GlobalSearchBarProps {
  onOpenMobileMenu: () => void;
  onSelectTrack: (track: TrackRow) => void;
}

export function GlobalSearchBar({ onOpenMobileMenu, onSelectTrack }: GlobalSearchBarProps) {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TrackRow[]>([]);
  const [totalMatches, setTotalMatches] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    window.addEventListener('keydown', onGlobalKey);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      window.removeEventListener('keydown', onGlobalKey);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotalMatches(0);
      setLoading(false);
      setActiveIdx(-1);
      return;
    }

    let active = true;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.getTracks({
          q: trimmed,
          sort_by: 'popularity',
          sort_dir: 'desc',
          page: 1,
          page_size: 8,
        });
        if (!active) return;
        setResults(res.tracks);
        setTotalMatches(res.total);
        setActiveIdx(-1);
        setOpen(true);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  const handleChooseTrack = (track: TrackRow) => {
    onSelectTrack(track);
    setOpen(false);
    navigate(`/explorer?q=${encodeURIComponent(track.track_name)}&trackId=${encodeURIComponent(track.track_id)}`);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setTotalMatches(0);
    setOpen(false);
    setActiveIdx(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && e.key === 'ArrowDown' && results.length > 0) {
      setOpen(true);
      setActiveIdx(0);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIdx >= 0 && results[activeIdx]) {
      e.preventDefault();
      handleChooseTrack(results[activeIdx]);
    }
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <header className="sticky top-0 z-30 border-b border-[#D6BD91]/20 bg-[#080D1B]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-11">
        {/* Mobile Sidebar Toggle */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D6BD91]/35 bg-[#101A30] text-[#D6BD91] transition-colors hover:bg-[#672D48] hover:text-[#F0EDF5] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Full-Space Centered Global Song / Artist Search */}
        <div ref={containerRef} className="relative mx-auto w-full max-w-2xl flex-1">
          <div className="group relative flex items-center">
            <Search className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-[#D6BD91] transition-transform duration-200 group-focus-within:scale-110" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onFocus={() => {
                if (query.trim()) setOpen(true);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search any song or artist across 89,740 tracks..."
              aria-label="Global music search by song or artist"
              aria-expanded={showDropdown}
              aria-autocomplete="list"
              className="night-input h-11 w-full rounded-full pl-11 pr-16 text-[15px] shadow-md"
            />

            {query ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#381C32] text-[#F0EDF5] transition-colors hover:bg-[#672D48]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-4 hidden rounded-md border border-[#80658E]/40 bg-[#101A30] px-2 py-0.5 font-metrics text-[12px] font-semibold text-[#D6BD91] sm:inline-block">
                /
              </kbd>
            )}
          </div>

          {showDropdown && (
            <div
              role="listbox"
              aria-label="Matching tracks and artists"
              className="absolute left-0 right-0 top-13 z-50 overflow-hidden rounded-2xl border border-[#D6BD91]/35 bg-[#101A30]/98 shadow-2xl shadow-black/75 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-[#D6BD91]/18 bg-[#080D1B]/75 px-4 py-2.5 font-metrics text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[#D6BD91]">
                <span>
                  {loading
                    ? 'Searching catalog...'
                    : `${totalMatches.toLocaleString()} match${totalMatches === 1 ? '' : 'es'} found`}
                </span>
                {results.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/explorer?q=${encodeURIComponent(query.trim())}`);
                    }}
                    className="text-[#F0EDF5] underline-offset-2 hover:text-[#D6BD91] hover:underline"
                  >
                    View all in Explorer
                  </button>
                )}
              </div>

              {loading && results.length === 0 ? (
                <div className="px-4 py-7 text-center text-[15px] text-[#F0EDF5]/80">
                  Scanning dataset tracks...
                </div>
              ) : results.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Music2 className="mx-auto h-6 w-6 text-[#D6BD91]" />
                  <p className="mt-2 text-[15.5px] font-medium text-[#F0EDF5]">
                    No songs or artists found matching &ldquo;{query.trim()}&rdquo;
                  </p>
                  <p className="mt-1 text-[14px] text-[#CFC7DE]">
                    Try a partial song title, artist name, or album keyword.
                  </p>
                </div>
              ) : (
                <ul className="max-h-88 divide-y divide-[#D6BD91]/12 overflow-y-auto">
                  {results.map((track, idx) => {
                    const isHighlighted = idx === activeIdx;
                    return (
                      <li key={track.track_id} role="option" aria-selected={isHighlighted}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => handleChooseTrack(track)}
                          className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                            isHighlighted ? 'bg-[#381C32]/75' : 'hover:bg-[#672D48]/35'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D6BD91]/35 bg-gradient-to-br from-[#672D48] to-[#101A30] text-[#D6BD91]">
                              <Disc3 className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[15.5px] font-semibold text-[#F0EDF5]">
                                {track.track_name}
                              </div>
                              <div className="truncate text-[14px] text-[#D6BD91]">
                                {track.artists.replaceAll(';', ', ')}
                                <span className="text-[#CFC7DE]"> · {track.album_name}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 font-metrics text-[13px]">
                            <span className="hidden whitespace-nowrap rounded-full border border-[#80658E]/40 bg-[#080D1B]/70 px-2.5 py-0.5 font-medium text-[#F0EDF5] sm:inline-block">
                              {track.track_genre}
                            </span>
                            <span className="rounded-lg bg-[#672D48] px-2.5 py-0.5 font-semibold text-[#F0EDF5]">
                              {track.popularity}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="hidden shrink-0 items-center xl:flex">
          <span className="rounded-full border border-[#D6BD91]/30 bg-[#101A30] px-3.5 py-1.5 font-metrics text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[#D6BD91]">
            Real Dataset Search
          </span>
        </div>
      </div>
    </header>
  );
}
