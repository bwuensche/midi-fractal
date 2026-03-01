export type Route = 'viewer' | 'editor';

export type RouteChangeCallback = (route: Route) => void;

export class Router {
  private current: Route = 'viewer';
  private listeners: RouteChangeCallback[] = [];

  constructor() {
    this.current = this.parseHash();
    window.addEventListener('hashchange', () => {
      const route = this.parseHash();
      if (route !== this.current) {
        this.current = route;
        this.listeners.forEach(cb => cb(route));
      }
    });
  }

  private parseHash(): Route {
    const hash = window.location.hash;
    if (hash === '#/editor') return 'editor';
    return 'viewer';
  }

  getRoute(): Route {
    return this.current;
  }

  navigate(route: Route): void {
    window.location.hash = route === 'editor' ? '#/editor' : '#/';
  }

  onChange(cb: RouteChangeCallback): void {
    this.listeners.push(cb);
  }
}
