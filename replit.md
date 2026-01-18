# Harpa Cristã - Digital Hymnal

## Overview

A digital hymnal application for the Harpa Cristã (Christian Harp), the official hymnal of the Assemblies of God in Brazil. The app allows users to browse, search, and view the lyrics of 640+ traditional Christian hymns. Built as a full-stack TypeScript application with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite with HMR support

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful JSON API with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Data Storage
- **Database**: PostgreSQL (required via DATABASE_URL environment variable)
- **Schema**: Single `hymns` table with fields for number, title, chorus, and verses (stored as JSONB)
- **Seeding**: Automatic seeding from JSON file on first run when database is empty

### Key Design Patterns
- **Shared Types**: Schema and route definitions shared between client and server via `@shared` path alias
- **Type-safe API**: Zod schemas define both request validation and response types
- **Component Library**: Radix UI primitives wrapped with Tailwind styling (shadcn/ui pattern)

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components
│       ├── hooks/        # Custom React hooks
│       ├── pages/        # Route pages
│       └── lib/          # Utilities
├── server/           # Express backend
├── shared/           # Shared types and schemas
└── attached_assets/  # Static data (hymn JSON)
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **connect-pg-simple**: Session storage (available but sessions not currently implemented)

### UI Framework
- **shadcn/ui**: Pre-built accessible components based on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend bundler with React plugin
- **Drizzle Kit**: Database schema migrations (`db:push` command)
- **esbuild**: Server bundling for production

### Fonts
- Libre Baskerville (serif - body text)
- Inter (sans-serif)  
- Playfair Display (display font - headings)