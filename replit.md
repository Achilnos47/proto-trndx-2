# TrndX - Comprehensive Trend Analysis Platform

## Overview
TrndX is a full-stack trend analysis platform designed to track, analyze, and visualize trends from diverse data sources like Hacker News, GitHub, Google Trends, and manual entries. It offers comprehensive analytics, real-time monitoring, and personalized insights to empower users in trend discovery and analysis. Features three free trending data banners on the dashboard (no API keys required): Google Trends, Hacker News, and GitHub Trending.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
- **Framework**: React 18 with TypeScript
- **UI Library**: Shadcn/UI built on Radix UI
- **Styling**: Tailwind CSS with custom design system
- **Theming**: Standardized on light mode with specific brand colors (#1a1e3f navy, #ff5a5f vibrant pink, #d1f4e0 mint, #f9f9f6 light background).
- **Responsiveness**: Mobile-first design with collapsible sidebar and touch-friendly interface.
- **Interactivity**: Interactive charts (Recharts), real-time updates, and an onboarding wizard.

### Technical Implementations
- **Frontend**: Vite for fast development and optimized builds, Wouter for lightweight routing, TanStack Query for server state management.
- **Backend**: Node.js with Express.js REST API (TypeScript), Drizzle ORM with PostgreSQL.
- **Authentication**: JWT-based with bcrypt hashing, Express sessions, and role-based access control.
- **Trend Management**: Multi-source data integration, real-time collection, categorization, and bulk operations.
- **Analytics Engine**: Momentum, volatility, linear regression for prediction, sentiment analysis, custom metrics.
- **Data Flow**: Data collection -> Processing (cleaning, validation) -> Analytics calculation -> REST API -> UI rendering -> Real-time updates (polling).
- **Collaboration**: Real-time shared boards with live presence, instant notifications, and activity feeds via WebSockets.
- **AI Integration**: Groq-based AI analysis (with support for OpenAI, Anthropic, Google Gemini keys), automated batch processing, on-demand analysis, and usage tracking.

### Feature Specifications
- **Authentication**: JWT, bcrypt, session management, role-based access, onboarding, password reset via email.
- **Password Reset**: Secure token-based password reset flow using Resend email service with 1-hour token expiration.
- **Trend Management**: Reddit, Google Trends, manual entry, categorization, tagging, bulk operations.
- **Analytics**: Momentum, volatility, prediction, sentiment analysis.
- **User Interface**: Responsive, light theme, interactive charts, real-time notifications, onboarding.
- **Settings Page**: Tabbed navigation for Profile, Notifications, Privacy, and API & Data with CRUD.
- **Sources Page**: CRUD operations for 11 source types, filtering, sorting, pagination, global tagging.
- **Google Trends Integration**: Top 15 trending searches banner with quick-create trend functionality, collapse/expand toggle with localStorage persistence.
- **Hacker News Banner**: "Trending in Tech" widget displaying top stories from Hacker News (Firebase API), horizontal scrolling with points/comments, one-click "Track This Trend" functionality, "Go To Article" button to visit source in new tab, collapse/expand toggle with localStorage persistence. Orange theme (#ff6600) with mock fallback data.
- **GitHub Trending Banner**: "Hot Repos Today" widget displaying trending repositories from GitHub public API, horizontal scrolling with stars/language, one-click "Track This Trend" functionality, "Go To Repository" button to visit source in new tab, collapse/expand toggle with localStorage persistence. Purple theme (#ff1af7) with mock fallback data.
- **Momentum Alert Bar**: Automated alerts for trends with 15%+ momentum changes or 20%+ volatility spikes, dismissible color-coded cards with quick actions (view details, compare, AI analysis).
- **Global Tagging System**: 30 curated default tags, CRUD operations, color-coded interface.
- **Performance Optimization**: Node-cache middleware, winston logging, pagination, caching for dashboard stats.

## External Dependencies

- **Database**: PostgreSQL 16 (Neon serverless driver)
- **UI Components**: Radix UI
- **Charts**: Recharts
- **Authentication**: JWT, bcrypt
- **External APIs**:
    - Hacker News Firebase API (public, no authentication required)
    - GitHub Public API (trending repositories, no authentication required)
    - Google Trends (public API)
    - Groq (for AI analysis)
    - OpenAI, Anthropic, Google Gemini (user-provided API keys for AI analysis)
    - Resend (for transactional emails, password resets)
- **Development Tools**: TypeScript, ESBuild, Vite, Tailwind CSS