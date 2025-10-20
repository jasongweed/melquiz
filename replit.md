# Melanoma Identification Quiz

## Overview

This is an interactive medical training application designed to help users practice identifying melanoma from skin sample images. The application presents pairs of images (one melanoma, one non-melanoma) and allows users to select which they believe is melanoma. Images are organized into batches, with the quiz presenting randomized pairs while ensuring one of each type appears side-by-side.

The application includes both a user-facing quiz interface and an administrative interface for managing image metadata and descriptions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing with two main routes:
- `/` - Main quiz interface
- `/admin` - Administrative interface for managing image metadata

**UI Component System**: Shadcn UI library built on Radix UI primitives with Tailwind CSS for styling. The design follows a hybrid approach combining Material Design and Apple HIG principles, emphasizing clinical clarity and mobile-first touch interactions.

**State Management**: 
- TanStack Query (React Query) for server state management and API data fetching
- Local React state for UI interactions and quiz flow
- Custom hooks for mobile detection and toast notifications

**Design System**:
- Dark mode primary theme (background: `220 15% 12%`)
- Medical blue primary color (`210 80% 45%`) for trust and professionalism
- Success/error feedback colors for quiz responses
- System fonts (San Francisco/Roboto) for optimal readability
- Touch-optimized spacing and interactions for mobile devices

### Backend Architecture

**Server Framework**: Express.js running on Node.js with TypeScript.

**API Endpoints**:
- `GET /api/images` - Retrieve all image metadata
- `GET /api/images/:filename` - Retrieve metadata for a specific image
- `PATCH /api/images/:filename` - Update description for a specific image

**Static File Serving**: Express serves static files from the `public` directory, including:
- `public/melanoma/` - Red-colored melanoma sample images (50 images: red1.jpg through red50.jpg)
- `public/non-melanoma/` - Blue-colored non-melanoma sample images (20 images: blue1.jpg through blue10.jpg)
- `public/images.json` - Metadata file containing filename, folder, and description for each image

**Data Storage**: File-system based storage using a JSON file for image metadata. The application reads and writes to `public/images.json` to persist image descriptions.

**Development Architecture**: 
- Vite middleware integration for hot module replacement during development
- Custom error overlay and debugging tools via Replit-specific plugins
- Development server runs on the Express backend with Vite serving React assets

### Data Schema

**Database Configuration**: Drizzle ORM configured for PostgreSQL with connection via `@neondatabase/serverless`. The schema defines a users table, though the current application features don't require authentication.

**Users Table** (defined but not actively used):
- `id` - UUID primary key with auto-generation
- `username` - Unique text field
- `password` - Text field for credential storage

**Image Metadata Structure**:
```typescript
{
  filename: string;    // e.g., "blue1.jpg", "red5.jpg"
  folder: string;      // "melanoma" or "non-melanoma"
  description: string; // User-editable description
}
```

**Quiz Logic**: Images are organized into batches of 5, where:
- Batch 1: melanoma images red1-red5, non-melanoma images blue1-blue5
- Batch 2: melanoma images red6-red10, non-melanoma images blue6-blue10
- And so on...

### External Dependencies

**UI Component Libraries**:
- Radix UI primitives (accordion, alert-dialog, avatar, checkbox, dialog, dropdown-menu, etc.)
- Embla Carousel for image carousels
- Lucide React for icons
- react-zoom-pan-pinch for image zoom functionality

**Styling**:
- Tailwind CSS with custom configuration
- class-variance-authority for component variants
- clsx and tailwind-merge for className management

**Form Handling**:
- React Hook Form with @hookform/resolvers
- Zod for schema validation (via drizzle-zod)

**Date Utilities**:
- date-fns for date formatting and manipulation

**Development Tools**:
- Replit-specific plugins (cartographer, dev-banner, runtime-error-modal)
- Sharp for image generation/manipulation in scripts
- ESBuild for server bundling in production

**Database & ORM**:
- Drizzle ORM with drizzle-kit for migrations
- @neondatabase/serverless for PostgreSQL connectivity
- connect-pg-simple for session storage (if implemented)

**Build & Bundling**:
- Vite with @vitejs/plugin-react
- TypeScript compiler
- PostCSS with Autoprefixer for CSS processing