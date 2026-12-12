import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

export type AppRoute =
  | '/'
  | '/overview'
  | '/artists'
  | '/genres'
  | '/yearly'
  | '/features'
  | '/explorer'
  | '/methodology';

const ROUTE_ALIASES: Record<string, AppRoute> = {
  '/audio-dna': '/features',
};

const VALID_ROUTES = new Set<string>([
  '/',
  '/overview',
  '/artists',
  '/genres',
  '/yearly',
  '/features',
  '/explorer',
  '/methodology',
]);

interface RouterState {
  path: AppRoute;
  search: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterState | null>(null);

function normalizePath(raw: string): AppRoute {
  const clean = raw.replace(/\/+$/, '') || '/';
  if (clean in ROUTE_ALIASES) return ROUTE_ALIASES[clean];
  return (VALID_ROUTES.has(clean) ? clean : '/') as AppRoute;
}

function parseLocation(): { path: AppRoute; search: string } {
  return {
    path: normalizePath(window.location.pathname),
    search: window.location.search,
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(parseLocation);

  useEffect(() => {
    const onPop = () => setLoc(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    const targetFull = `${nextPath}${url.search}`;
    if (`${window.location.pathname}${window.location.search}` !== targetFull) {
      window.history.pushState({}, '', targetFull);
    }
    setLoc({ path: nextPath, search: url.search });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <RouterContext.Provider value={{ path: loc.path, search: loc.search, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterState {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function Link({
  to,
  className = '',
  title,
  onClick,
  children,
}: {
  to: string;
  className?: string;
  title?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      title={title}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
