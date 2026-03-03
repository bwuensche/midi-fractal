export type Route = 'viewer' | 'editor' | 'playground' | 'gallery';

export type RouteChangeCallback = (route: Route) => void;

export interface QueryParams {
  obs: boolean;
  bg: string | null;
  composition: string | null;
}

export class Router {
  private current: Route = 'viewer';
  private listeners: RouteChangeCallback[] = [];
  private queryParams: QueryParams;

  constructor() {
    this.queryParams = Router.parseQueryParams();
    this.current = this.parseHash();
    window.addEventListener('hashchange', () => {
      const route = this.parseHash();
      if (route !== this.current) {
        this.current = route;
        this.listeners.forEach(cb => cb(route));
      }
    });
  }

  static parseQueryParams(): QueryParams {
    const params = new URLSearchParams(window.location.search);
    return {
      obs: params.has('obs') || params.has('stream') || params.has('clean'),
      bg: params.get('bg'),
      composition: params.get('c'),
    };
  }

  private parseHash(): Route {
    const hash = window.location.hash;
    if (hash === '#/editor') return 'editor';
    if (hash === '#/playground') return 'playground';
    if (hash === '#/gallery') return 'gallery';
    return 'viewer';
  }

  getRoute(): Route {
    return this.current;
  }

  getQueryParams(): QueryParams {
    return this.queryParams;
  }

  isOBSMode(): boolean {
    return this.queryParams.obs;
  }

  navigate(route: Route): void {
    if (route === 'editor') {
      window.location.hash = '#/editor';
    } else if (route === 'playground') {
      window.location.hash = '#/playground';
    } else if (route === 'gallery') {
      window.location.hash = '#/gallery';
    } else {
      window.location.hash = '#/';
    }
  }

  onChange(cb: RouteChangeCallback): void {
    this.listeners.push(cb);
  }
}
