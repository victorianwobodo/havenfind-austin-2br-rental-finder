# HavenFind — Austin 2BR Rental Finder

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/victorianwobodo/havenfind-austin-2br-rental-finder)

## Overview

HavenFind is a visually driven, minimal, and delightfully interactive web application designed to help a single woman in her 30s find a safe, stylish 2-bedroom rental property (house, duplex, or townhome) in central Austin, Texas. The app focuses on properties within a $1,800–$2,400 monthly budget, in safe, walkable neighborhoods like South Lamar, Zilker, Cherrywood, East Austin (78702), Mueller, North Loop, or Rosedale, and no more than a 20-minute drive to Cloudflare's office at 405 Comal St.

It emphasizes modern amenities such as stainless steel appliances, in-unit washer/dryer, AC, and on-site parking, while highlighting safety, commute times, and kitchen features in property descriptions. Built as a single-page React application with a Cloudflare Workers backend, it includes filterable search, interactive property cards, a detail modal, map integration, and persistent favorites stored via Durable Objects.

## Key Features

- **Search & Filter UI**: Hero section with neighborhood chips, rent slider ($1,800–$2,400), property type toggles (house, duplex, townhome), and must-have switches (parking, in-unit W/D, AC, stainless appliances). Results toggle between list view and interactive map.
- **Property Cards**: Image-first cards with safety badges, commute estimates, and quick-favorite actions. Hover effects and micro-interactions for engaging UX.
- **Property Detail Modal**: Full-screen modal with hero images, safety scores, commute badges (e.g., "12 min drive to Cloudflare"), kitchen highlights, amenities list, image gallery, and CTAs for saving or contacting.
- **Favorites Management**: Persistent favorites for a mock user, saved via Durable Object. Accessible via a slide-over sheet with add/remove functionality.
- **Map Integration**: React Leaflet map with property markers, clustering, and drive-time heuristics to Cloudflare office. Mobile-optimized toggle.
- **Backend Persistence**: Seeded mock properties matching criteria; API endpoints for filtered searches, details, and favorites.
- **Responsive & Accessible**: Mobile-first design with smooth animations (Framer Motion), loading skeletons, toasts (Sonner), and high contrast for accessibility.
- **Visual Excellence**: Minimalist palette (warm orange #F38020, charcoal #111827, violet #4F46E5) with shadcn/ui components, Tailwind v3-safe utilities, and professional polish.

The app is production-ready, deployable to Cloudflare Workers, and focuses on intuitive workflows for quick property discovery.

## Technology Stack

### Frontend
- **React 18** with TypeScript for the core SPA.
- **React Router 6** for navigation.
- **shadcn/ui** for reusable, accessible components (Button, Card, Input, Slider, Toggle, Dialog, Sheet, etc.).
- **Tailwind CSS 3** with custom extensions for styling, animations, and responsive design.
- **Framer Motion 12** for micro-interactions and smooth transitions.
- **@tanstack/react-query 5** for data fetching, caching, and optimistic updates.
- **Zustand 5** for lightweight state management (e.g., UI toggles).
- **React Leaflet 4** & Leaflet for map visualization with OpenStreetMap tiles (no API key needed).
- **Lucide React** for icons (e.g., Shield for safety, Car for commute).
- **Sonner** for toast notifications.
- **clsx** & **tailwind-merge** for dynamic class composition.
- **date-fns** for date handling and **uuid** for IDs.

### Backend
- **Hono 4** as the web framework for Cloudflare Workers.
- **Cloudflare Workers** with Durable Objects for persistent storage (favorites and seeded properties).
- **IndexedEntity utilities** for atomic CRUD operations on entities (e.g., UserEntity for favorites, PropertyEntity for listings).

### Shared & Utilities
- **TypeScript** for type-safe shared types (`shared/types.ts`).
- **Zod** for schema validation.
- **Immer** for immutable updates in state management.
- **Recharts** (optional for any data viz needs).

### Development Tools
- **Vite** for fast bundling and dev server.
- **Bun** as the package manager and runtime.
- **ESLint** & **TypeScript 5** for linting and type checking.
- **Wrangler** for Cloudflare deployment.

## Prerequisites

- Node.js 18+ (or Bun 1.0+ recommended for faster installs).
- A Cloudflare account (free tier sufficient).
- Basic familiarity with React and Cloudflare Workers.

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd havenfind
   ```

2. Install dependencies using Bun:
   ```
   bun install
   ```

3. Generate Cloudflare Worker types (if needed):
   ```
   bun run cf-typegen
   ```

This sets up the full stack, including the frontend (Vite + React) and backend (Hono + Workers).

## Development

### Local Development

1. Start the development server (frontend + proxied Worker backend):
   ```
   bun run dev
   ```
   - The app runs at `http://localhost:3000`.
   - API endpoints are available at `/api/*` (seeded data auto-populates on first request).

2. In a separate terminal, for Worker-only testing (optional):
   ```
   bunx wrangler dev
   ```

3. Open `http://localhost:3000` in your browser. The app will seed mock properties on initial load.

### Key Development Notes

- **Seeding Data**: Mock properties (matching Austin criteria) are seeded via `PropertyEntity.ensureSeed` in API routes. Edit `shared/mock-data.ts` to add more listings.
- **State Management**: Use Zustand for UI state (e.g., filters, modal open). Follow primitive selectors to avoid re-render loops.
- **API Calls**: Use the `api` helper in `src/lib/api-client.ts` for type-safe fetches (e.g., `api('/api/properties?neighborhood=Zilker')`).
- **Favorites**: Mock user ID is hardcoded; persists via `UserEntity` in Durable Object.
- **Map**: Uses OpenStreetMap; ensure `react-leaflet` CSS is imported if customizing markers.
- **Linting & Formatting**:
  ```
  bun run lint
  ```
- **Type Checking**:
  ```
  bun tsc --noEmit
  ```

Hot-reload works for both frontend and Worker changes. Test filters, modals, and favorites end-to-end.

## Usage

### User Flow

1. **Landing on Home/Search**: View hero with filters. Select neighborhoods (e.g., Zilker), adjust rent slider, toggle must-haves. Results load with skeletons, showing property cards or map.
2. **Browsing Properties**: Click a card to open the detail modal. Review safety score, commute time (e.g., "15 min drive"), stainless kitchen highlights, and gallery. Use "Save to Favorites" or "Contact Agent".
3. **Favorites**: Open the favorites sheet to view/manage saved properties. Changes persist across sessions via Durable Object.
4. **Map View**: Toggle to map for visual neighborhood exploration and commute visualization.

### Example API Usage (from Browser DevTools)

- Fetch filtered properties:
  ```
  fetch('/api/properties?neighborhood=Zilker&minRent=1800&maxRent=2400&type=house&parking=true')
  ```
- Get property details:
  ```
  fetch('/api/properties/property-123')
  ```
- Add to favorites (mock user):
  ```
  POST /api/users/mock-user/favorites { "propertyId": "property-123", "action": "add" }
  ```

The app is fully functional out-of-the-box with seeded data emphasizing safe, modern rentals.

## Deployment

Deploy to Cloudflare Workers for global edge performance with Durable Object persistence. No additional configuration needed beyond the provided `wrangler.jsonc`.

1. Ensure your Cloudflare account is set up and Wrangler is authenticated:
   ```
   bunx wrangler login
   ```

2. Build the frontend:
   ```
   bun run build
   ```

3. Deploy the full app (frontend assets + Worker):
   ```
   bun run deploy
   ```
   - This publishes to your Cloudflare Workers account.
   - The app will be available at `<worker-name>.<subdomain>.workers.dev` (customizable via Wrangler).

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/victorianwobodo/havenfind-austin-2br-rental-finder)

### Post-Deployment

- **Custom Domain**: Use `bunx wrangler deploy --name my-havenfind` and configure a custom domain in the Cloudflare dashboard.
- **Environment Variables**: No secrets needed for this app, but add via `wrangler.toml` if extending (e.g., for real auth).
- **Monitoring**: Enable via Cloudflare dashboard; logs are in real-time.
- **Migrations**: Durable Object schema is handled automatically; no manual DB setup.

The deployment bundles everything: React SPA, Hono routes, and Durable Object logic. Updates are atomic and fast.

## Contributing

1. Fork the repo and create a feature branch.
2. Install dependencies with `bun install`.
3. Make changes and test locally with `bun run dev`.
4. Commit with conventional messages and push.
5. Open a Pull Request.

Focus on visual polish, accessibility, and performance. Review the UI non-negotiables for Tailwind/shadcn compliance.

## License

This project is MIT licensed. See [LICENSE](LICENSE) for details.

## Support

For issues, open a GitHub issue. For Cloudflare-specific help, refer to [developers.cloudflare.com/workers](https://developers.cloudflare.com/workers).