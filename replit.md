# TrndX - Comprehensive Trend Analysis Platform

## Overview

TrndX is a full-stack trend analysis platform that enables users to track, analyze, and visualize trends from multiple data sources including Reddit, manual entry, and Google Trends. The application provides comprehensive analytics, real-time monitoring, and personalized insights for trend discovery and analysis.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Library**: Shadcn/UI components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Recharts for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Session Management**: Express sessions with PostgreSQL store
- **External APIs**: Reddit API integration for trend data collection

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Type-safe schema definitions with Zod validation
- **Tables**: Users, trends, trend_data, sources, analytics, notifications, activities
- **Migrations**: Managed through Drizzle Kit

## Key Components

### Authentication System
- JWT token-based authentication
- Password hashing with bcryptjs
- Session management with express-session
- Role-based access control with user plans (FREE/PREMIUM)
- Onboarding flow for new users

### Trend Management
- Multiple data source integration (Reddit, manual entry, Google Trends)
- Real-time trend data collection and storage
- Trend categorization and tagging system
- Active/inactive trend toggling
- Bulk trend operations

### Analytics Engine
- Momentum calculation based on recent data points
- Volatility analysis using statistical methods
- Linear regression for trend prediction
- Sentiment analysis integration
- Custom analytics metrics

### Data Sources
- **Reddit Integration**: Subreddit monitoring and post analysis
- **Manual Entry**: User-defined trend data points
- **Google Trends**: API integration for search trend data
- Configurable source parameters and API credentials

### User Interface
- Responsive design with mobile-first approach
- Dark theme with glass morphism effects
- Interactive charts and data visualizations
- Real-time updates and notifications
- Onboarding wizard for new users

## Data Flow

1. **Data Collection**: External APIs (Reddit, Google Trends) and manual entry
2. **Data Processing**: Cleaning, validation, and storage in PostgreSQL
3. **Analytics Calculation**: Real-time computation of trend metrics
4. **API Layer**: REST endpoints serving processed data to frontend
5. **UI Rendering**: React components displaying charts and insights
6. **Real-time Updates**: WebSocket-like polling for live data updates

## External Dependencies

### Core Dependencies
- **Database**: PostgreSQL 16 with Neon serverless driver
- **UI Components**: Radix UI primitives for accessibility
- **Charts**: Recharts for data visualization
- **Authentication**: JWT and bcrypt for security
- **HTTP Client**: Native fetch API with custom request handling

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast production bundling
- **Vite**: Development server with HMR
- **Tailwind CSS**: Utility-first styling

### External APIs
- **Reddit API**: Public endpoints for subreddit data
- **Google Trends**: (Future integration planned)
- **Neon Database**: Serverless PostgreSQL hosting

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20 with npm package management
- **Database**: PostgreSQL 16 module in Replit
- **Development Server**: Vite dev server on port 5000
- **API Server**: Express server with middleware integration

### Production Build
- **Frontend**: Vite build generating optimized static assets
- **Backend**: ESBuild bundling server code for Node.js
- **Database**: Drizzle migrations for schema deployment
- **Deployment**: Replit autoscale deployment target

### Build Process
1. Frontend assets built with Vite to `dist/public`
2. Backend server bundled with ESBuild to `dist/index.js`
3. Database schema pushed using Drizzle Kit
4. Environment variables configured for production

### Environment Configuration
- **Development**: Local development with hot reload
- **Production**: Optimized builds with environment-specific configs
- **Database**: Environment-based connection strings
- **API Keys**: Secure credential management for external services

## Changelog
- October 20, 2025. Completed comprehensive AI-powered trend analysis integration: Groq-based AI analysis with subsidized FREE tier (10 analyses/month), user-provided AI keys support (OpenAI, Anthropic, Google Gemini) for unlimited usage, automated batch processing running every 6 hours analyzing stale trends, on-demand analysis via "Analyze Now" button for instant insights, Settings page AI usage tracking with visual progress bars and recent analyses history, tier-based enforcement with proper limit handling, AI insights displaying sentiment analysis/predictions/confidence scores on Dashboard and Trends pages, complete end-to-end AI workflow from data collection to insight visualization
- October 15, 2025. Implemented comprehensive multi-API integration system: user-provided API keys with AES-256 encryption, Reddit API adapter with OAuth & rate limiting, API orchestrator for parallel multi-source data fetching, normalized data output (volume/sentiment/growth/confidence), caching layer (5min Reddit, 1hr Google Trends), monthly usage tracking in user metadata with auto-reset, FREE tier enforcement (1 API + 50 searches/month), Settings page API management UI, Trends page search interface with API key selection
- June 18, 2025. Initial setup
- June 18, 2025. Updated brand colors to official TrndX specifications: #1a1e3f (navy), #ff5a5f (vibrant red), #d1fe00 (bright yellow)
- June 18, 2025. Updated brand colors to use pink and mint palette: #1a1e3f (navy), #ff6b9d (vibrant pink), #4ecdc4 (bright mint)
- June 18, 2025. Enhanced UI readability by updating login/register pages and onboarding tour with off-white card backgrounds and darker text colors for better contrast and visibility
- June 18, 2025. Implemented comprehensive light/dark theme system with toggle button in sidebar, improved text contrast across all components, and made sidebar sticky with bottom section always visible
- June 18, 2025. Fixed light mode text contrast by darkening foreground colors from hsl(222, 84%, 12%) to hsl(222, 84%, 8%) and muted text from hsl(215, 16%, 45%) to hsl(215, 16%, 35%) for better readability
- June 18, 2025. Completed comprehensive light mode visibility fixes by updating sidebar, header, dashboard cards, and all UI components to use proper CSS variables instead of hardcoded colors, ensuring full theme compatibility
- June 18, 2025. Fixed all dashboard component text visibility issues in light mode by updating stat cards, trend chart, top trends section, and loading states to use theme-aware CSS variables for optimal contrast in both light and dark themes
- June 18, 2025. Implemented comprehensive global tagging system with 30 curated default tags (AI, Tech, Finance, Health, Politics, etc.), complete CRUD operations, color-coded visual interface, and database schema with junction tables for many-to-many relationships between trends/sources and tags
- June 18, 2025. Completed comprehensive performance optimization system with node-cache middleware (30-second TTL), winston logging infrastructure, and Google Trends API integration for expanded data sources beyond Reddit
- June 18, 2025. Implemented pagination system with configurable page sizes (10, 20, 50, 100) and search/filter capabilities for handling large datasets efficiently across tags and trends pages
- June 18, 2025. Added comprehensive caching for dashboard stats, tag statistics, and frequently accessed endpoints with automatic cache invalidation on data modifications for optimal performance
- June 18, 2025. Fixed critical authentication performance issue by removing problematic caching middleware that was causing 500 errors and slow loading times, temporarily switched to in-memory storage to ensure stable authentication system
- June 18, 2025. Implemented comprehensive Collaboration Area for Trend Boards enabling users to create, share, and collaborate on trend collections with public/private visibility, complete with board creation, trend management, comments, likes, invitations, and access control
- June 18, 2025. Completed comprehensive testing and debugging session: Backend APIs perform excellently (1-5ms response times), identified and fixed critical frontend API integration issues with inconsistent client configurations, authentication system stabilized, all major features tested and validated for production readiness
- June 19, 2025. Fixed console errors on Collaboration Page by updating SelectItem components to use proper "all" values instead of empty strings
- June 19, 2025. Resolved application loading issue by correcting auth hook loading state logic to prevent infinite loading screen
- June 19, 2025. Updated selected option icon colors to mint green (#d1f4e0) for better visual consistency across all Select and dropdown components
- June 19, 2025. Implemented fully functional Sources page (/sources) with comprehensive CRUD operations, dynamic form fields for 11 source types (Google Keywords, Social Media, Reddit, etc.), advanced filtering, sorting, pagination, bulk operations, global tagging system integration, and default sample entries for new users
- June 19, 2025. Implemented comprehensive mobile responsiveness with collapsible sidebar functionality: hamburger menu for mobile navigation, overlay backdrop, smooth animations, touch-friendly interface, responsive breakpoints at 768px, and mobile-first design patterns ensuring optimal user experience across all device sizes
- June 19, 2025. Fixed mobile sidebar collapsibility issues by implementing proper toggle functionality with hamburger menu, resolved layout problems with extraneous divs, added escape key support, prevented body scroll when sidebar is open, improved accessibility with ARIA attributes, and ensured consistent content preservation between mobile and desktop views
- June 20, 2025. Completely resolved mobile sidebar layout issues by restructuring the responsive sidebar architecture: separated mobile/desktop rendering logic, fixed positioning to use fixed layout on mobile with proper z-index management, ensured main content fills full width when sidebar is collapsed, eliminated residual spacing elements, and implemented seamless toggle functionality with smooth animations and overlay backdrop
- June 20, 2025. Eliminated dark/light theme system and standardized application on light mode only: removed ThemeToggle components, theme providers, theme hooks, and all dark mode CSS variables. Updated entire application to use consistent light mode colors (#1a1e3f navy, #ff5a5f vibrant pink, #d1f4e0 mint, #f9f9f6 light background) for improved visual consistency and eliminated persistent visibility issues reported by user
- June 20, 2025. Created comprehensive Settings page (/settings) with tabbed navigation for Profile, Notifications, Privacy, and API & Data sections. Added full CRUD functionality with mutation handling and proper authentication integration. Fixed 404 error and added route to App.tsx navigation system
- June 20, 2025. Updated page background color to #f6fffb (light mint green) as requested by user, maintaining visual consistency across main content areas while preserving sidebar design
- June 26, 2025. Fixed critical Sources page issues: resolved accessibility warning by adding proper aria-describedby attribute to DialogContent component, fixed 400 form submission error by implementing proper date field validation (null instead of empty strings), added comprehensive error handling with user-friendly messages, and implemented localStorage fallback for manual source tracking when API fails
- June 30, 2025. Implemented comprehensive real-time collaborative features with WebSocket support: real-time shared boards with live presence indicators showing active users, instant notifications for board activities (comments, trends, likes), live activity feed displaying user actions with timestamps, seamless WebSocket connection with automatic reconnection, and enhanced board detail pages with real-time collaboration UI components
- November 20, 2025. Fixed mobile sidebar double-toggle bug by implementing comprehensive touch event handling: added onTouchEnd handlers with preventDefault to prevent synthetic click events from firing after touch events, implemented 300ms debouncing in toggle function to prevent rapid open/close cycles, applied fixes to all interactive elements (hamburger button, close X, backdrop overlay), ensuring mobile sidebar opens smoothly and stays open when tapped without flickering or immediate closure

## User Preferences

Preferred communication style: Simple, everyday language.