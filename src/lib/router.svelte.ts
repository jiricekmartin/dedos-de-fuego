/**
 * Minimal hash-based router.
 *
 * Hash routes (#/daily, #/song/<id>, ...) work on GitHub Pages without any
 * server-side rewrite rules, so reloading a deep link never returns a 404.
 * A song link may carry a practice loop: #/song/<id>?loop=3-4 (1-based measures).
 */

export type LoopRange = { from: number; to: number };

export type Route =
  | { name: 'daily' }
  | { name: 'songs' }
  | { name: 'song'; id: string; loop?: LoopRange }
  | { name: 'glossary'; term?: string };

function parseLoop(value: string | null): LoopRange | undefined {
  const match = value?.match(/^(\d+)-(\d+)$/);
  if (!match) return undefined;
  const from = Number(match[1]);
  const to = Number(match[2]);
  return from >= 1 && to >= from ? { from, to } : undefined;
}

function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(query);
  switch (parts[0]) {
    case 'songs':
      return { name: 'songs' };
    case 'song':
      return parts[1] ? { name: 'song', id: parts[1], loop: parseLoop(params.get('loop')) } : { name: 'songs' };
    case 'glossary':
      return { name: 'glossary', term: parts[1] };
    default:
      return { name: 'daily' };
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'daily':
      return '#/daily';
    case 'songs':
      return '#/songs';
    case 'song': {
      const base = `#/song/${encodeURIComponent(route.id)}`;
      return route.loop ? `${base}?loop=${route.loop.from}-${route.loop.to}` : base;
    }
    case 'glossary':
      return route.term ? `#/glossary/${encodeURIComponent(route.term)}` : '#/glossary';
  }
}

class Router {
  current = $state<Route>(parse(location.hash));
  /** Raw hash — changes on every navigation, handy as a {#key} for re-creating views. */
  hash = $state(location.hash);

  constructor() {
    window.addEventListener('hashchange', () => {
      this.current = parse(location.hash);
      this.hash = location.hash;
      window.scrollTo({ top: 0 });
    });
  }

  go(route: Route): void {
    location.hash = href(route);
  }
}

export const router = new Router();
