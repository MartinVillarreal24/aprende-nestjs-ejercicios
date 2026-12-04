// The shape of the object `rewrites()` returns in next.config.ts. Next.js
// tries its own pages and route handlers first; `fallback` rules only apply
// when nothing in Next matches, so routes can move to Nest one at a time.
export interface Reescritura {
  source: string;
  destination: string;
}

export interface Reescrituras {
  beforeFiles: Reescritura[];
  afterFiles: Reescritura[];
  fallback: Reescritura[];
}

// Exercise: forward every /api/... request that Next.js does not answer
// itself to the Nest API at `apiUrl` (for example http://localhost:3001),
// keeping the /api prefix. Use `fallback`, and leave the other two lists
// empty.
export function crearReescrituras(apiUrl: string): Reescrituras {
  return {
    beforeFiles: [],
    afterFiles: [],
    fallback: [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }],
  };
}
