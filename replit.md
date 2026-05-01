# BrickStory - Home History Preservation Platform

## Overview
BrickStory is a community-driven platform for preserving and sharing the stories, photos, and ancestral history of American homes. Users can add homes, write stories about them, build timelines, and search/browse homes across America.

## Architecture
- **Framework**: Next.js 16 (App Router) + Turbopack
- **Frontend**: React + TailwindCSS + shadcn/ui + TanStack Query
- **Backend**: Next.js API Routes + Drizzle ORM + PostgreSQL
- **Auth**: Replit Auth (OpenID Connect) via iron-session + openid-client
- **Styling**: TailwindCSS v3 + Playfair Display + Plus Jakarta Sans

## Project Structure
```
src/
  app/                    # Next.js App Router pages + API routes
    api/                  # API route handlers
      auth/user/          # GET current user
      homes/              # CRUD homes
      homes/[id]/         # Single home + stories
      my-homes/           # User's homes (auth required)
      login/              # OIDC login redirect
      callback/           # OIDC callback
      logout/             # Logout
      house-scan/         # AI style scan
      contact/            # Contact form
      home-styles/        # Architectural styles reference
    home/[id]/            # Home detail page
    add-home/             # Add home page (auth)
    add-story/[homeId]/   # Add story page (auth)
    my-homes/             # User's homes list (auth)
    search/               # Search homes
    near-me/              # Proximity search
    house-scan/           # AI house scan
    house-scan-add/       # Add scanned home
    about/                # About page
    how-it-works/         # How it works
    contact/              # Contact page
  components/             # React components
    ui/                   # shadcn/ui components
    navbar.tsx
    footer.tsx
    home-card.tsx
    flag-dialog.tsx
    seo.tsx
    theme-provider.tsx
  hooks/                  # Custom React hooks
    use-auth.ts           # Auth state
    use-toast.ts
    use-mobile.tsx
  lib/                    # Server + client utilities
    auth.ts               # OIDC + iron-session auth
    db.ts                 # Drizzle ORM database connection
    storage.ts            # Database CRUD operations
    queryClient.ts        # TanStack Query client
    auth-utils.ts         # Auth utility functions
    house-scan.ts         # OpenAI house style scan
    seed.ts               # Database seed data
    utils.ts              # Utility functions
shared/
  schema.ts               # Drizzle schema (homes, stories, flags, etc.)
  models/auth.ts          # Users + sessions schema (Replit Auth)
public/
  images/                 # Static images (hero bg, seed home photos)
```

## Key Pages
- `/` - Landing page with hero, latest homes, featured stories
- `/search` - Search/filter homes by query, state, type
- `/near-me` - Find homes near user's geolocation
- `/home/:id` - Home detail with stories timeline, flag system
- `/add-home` - Add a new home with fuzzy address match (auth required)
- `/add-story/:homeId` - Add story to a home (auth required)
- `/my-homes` - User's added homes (auth required)
- `/house-scan` - AI-powered home style identification via photo
- `/house-scan-add` - Add scanned home or match to existing
- `/about` - About BrickStory
- `/how-it-works` - How it works guide
- `/contact` - Contact form

## API Routes
- `GET /api/homes` - List latest homes
- `GET /api/homes/featured` - Featured homes
- `GET /api/homes/search?q=&state=&homeType=` - Search homes
- `GET /api/homes/nearby?lat=&lng=&radius=` - Proximity search
- `GET /api/homes/fuzzy-match?address=&city=&state=` - Fuzzy address match
- `GET /api/homes/by-style/:style` - Homes by architectural style
- `GET /api/homes/:id` - Single home details
- `GET /api/homes/:id/stories` - Stories for a home
- `POST /api/homes/:id/stories` - Add story (auth)
- `GET /api/my-homes` - User's homes (auth)
- `POST /api/my-homes` - Create home (auth)
- `POST /api/stories/:storyId/flags` - Flag a story
- `POST /api/house-scan` - AI house style scan
- `GET /api/home-styles` - All architectural styles
- `GET /api/home-styles/:name` - Single style info
- `POST /api/contact` - Submit contact form
- `GET /api/login` - Start OIDC login flow
- `GET /api/callback` - OIDC callback handler
- `GET /api/logout` - Logout
- `GET /api/auth/user` - Current authenticated user

## Database Tables
- `users` - Replit Auth users (shared/models/auth.ts)
- `sessions` - Auth sessions (iron-session in cookies, but table kept for Replit Auth compatibility)
- `homes` - Home listings with address, year, type, photos, lat/lng, etc.
- `stories` - Stories/memories about homes
- `flags` - Flagged stories (inappropriate/trademark)
- `home_styles` - Reference table of 12 architectural styles
- `contact_messages` - Contact form submissions

## Auth Flow
1. User clicks Sign In → GET /api/login
2. Login handler creates PKCE verifier + state, saves to iron-session cookie
3. Redirects to Replit OIDC provider
4. Callback at GET /api/callback → validates response, extracts user claims
5. Upserts user in DB, saves user to iron-session cookie
6. Frontend /api/auth/user returns current user from session

## Design
- Warm brick-toned color scheme (hue 16, warm oranges)
- Playfair Display serif font for headings
- Plus Jakarta Sans for body text
- Dark mode support via ThemeProvider

## Development
- Workflow: `next dev --port 5000`
- DB push: `npm run db:push`
