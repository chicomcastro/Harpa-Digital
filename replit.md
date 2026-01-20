# Harpa Digital

## Overview

Harpa Digital is a digital hymnal application for "Harpa Cristã" (Christian Harp), the official hymnal of the Assemblies of God in Brazil. The application provides access to 640 hymns with search functionality, individual hymn pages, and supports both dynamic server rendering and static site generation (SSG) for GitHub Pages deployment.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Framework
- **Next.js 15** with App Router for routing and rendering
- **TypeScript** for type safety across the codebase
- **React** with client-side components using "use client" directive where needed

### Rendering Strategy
- **Hybrid SSG/SSR**: Individual hymn pages use `generateStaticParams()` to pre-render all 640 hymn pages at build time
- **Static Export**: Supports full static export for GitHub Pages via `next.config.static.js`
- **Dynamic API Routes**: `/api/hymns` endpoints for search and pagination when running with a server

### UI Layer
- **Tailwind CSS** for styling with custom theme configuration
- **shadcn/ui** components (Radix UI primitives) for accessible, consistent UI elements
- **Framer Motion** for animations and transitions
- **Custom CSS variables** for theming with light/dark mode support

### Data Layer
- **Drizzle ORM** with PostgreSQL for database operations
- **Schema defined in `shared/schema.ts`** using Drizzle's pgTable definitions
- **Storage abstraction** in `lib/storage.ts` for database queries

### Project Structure
```
app/           → Next.js App Router pages and API routes
components/    → React components (UI primitives and custom components)
lib/           → Database connection, storage layer, utilities
shared/        → Schema definitions and route contracts
scripts/       → Database seeding and static data generation
data/          → Source JSON file with 640 hymns
```

### Build Modes
1. **Development**: `npm run dev` - runs Next.js dev server with live database
2. **Production Server**: `npm run build && npm run start` - server-side rendering with API routes
3. **Static Export**: Uses `next.config.static.js` with `output: 'export'` for GitHub Pages deployment

### Database Schema
Single `hymns` table with:
- `id`: Auto-incrementing primary key
- `number`: Hymn number (1-640, unique)
- `title`: Hymn title
- `chorus`: Optional chorus text
- `verses`: JSONB field storing verses as `{ "1": "text", "2": "text", ... }`

## External Dependencies

### Database
- **PostgreSQL** - Primary data storage, configured via `DATABASE_URL` environment variable
- **Docker Compose** - Local PostgreSQL container setup in `docker/` directory

### Third-Party Services
- **GitHub Pages** - Static site hosting target with GitHub Actions workflow
- **Google Fonts** - Inter, Libre Baskerville, and Playfair Display fonts loaded via CSS import

### Key NPM Packages
- **drizzle-orm** + **drizzle-kit** - Database ORM and migration tools
- **@radix-ui/*** - Accessible UI component primitives
- **framer-motion** - Animation library
- **zod** - Schema validation
- **react-day-picker** - Calendar component
- **embla-carousel-react** - Carousel functionality
- **vaul** - Drawer component