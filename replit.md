# Good News Bible Study Club - High School Community Platform

## Overview

A Progressive Web App (PWA) community platform for high school students to connect through faith. This application serves as a centralized hub for sharing announcements, devotions, prayer requests, discussions, and study materials. Students can install the app on their mobile devices for a native app-like experience. The platform aims to foster community among high school students, leveraging technology to support their spiritual growth and interaction.

## User Preferences

Preferred communication style: Simple, everyday language suitable for high school students.

## System Architecture

### Frontend Architecture

The frontend is built with **React** and **TypeScript**, using **Vite** for tooling. It implements **PWA features** for installability and offline access. **Wouter** handles client-side routing, while **Shadcn UI** (built on Radix UI) provides accessible, customizable components. **Tailwind CSS** is used for styling, featuring a custom design system with HSL-based colors, responsive typography (Inter and Crimson Pro), and light/dark mode support. **TanStack Query** manages server state, and a custom `ThemeProvider` handles theme persistence. The layout uses a responsive sidebar navigation pattern.

### Backend Architecture

The backend is an **Express.js** application written in **TypeScript** running on **Node.js**. It uses **Drizzle ORM** with **Neon serverless PostgreSQL** for database interactions. **JWT-based authentication** is implemented for email/password login with bcrypt hashing. The API is **RESTful**, with endpoints organized by resource and protected by authentication middleware.

### Data Storage

The primary database is **PostgreSQL** via **Neon serverless platform**. The schema includes tables for user management (`users`, `sessions`), various content types (`announcements`, `devotions`, `prayerRequests`, `praiseReports`, `discussions`, `lessons`), and engagement tracking (`comments`, `userInteractions`, `pushSubscriptions`). All tables use UUID primary keys and timestamps. **Google Cloud Storage** is integrated for file uploads via Replit's sidecar service.

### Authentication & Authorization

Authentication is **JWT-based**, utilizing email/password for signup/login with bcrypt hashing. Tokens are stateless, stored in `localStorage` on the client, and expire after 7 days. Authorization is managed through route-level middleware (`isAuthenticated`) that protects API endpoints and enforces user bans. An additional `requireAdmin` middleware protects administrator-only routes. User roles include `isAdmin` (controlled by `ADMIN_EMAILS` environment variable) and `status` (`active` or `banned`).

### System Features

- **Mobile Responsiveness**: Comprehensive mobile optimization for all pages.
- **Admin Dashboard**: Expanded moderation tools for users, announcements, devotions, prayer requests, discussions, praise reports, and lessons.
- **Lessons Feature**: Blog-style lessons with rich content editing, replacing file-based lessons.
- **Discussion Board**: Detailed discussion pages with comment/reply functionality.
- **Comment System**: Users can delete their own comments; admins can delete any comment.
- **Push Notifications**: Web Push API for real-time notifications on new content.
- **Praise Reports**: Dedicated section for students to share testimonies.
- **PWA Implementation**: `manifest.json`, service worker for offline caching, and meta tags for installability.
- **Netlify Deployment**: Configured for serverless deployment with `netlify.toml`.

## External Dependencies

- **Database Provider**: Neon serverless PostgreSQL
- **Object Storage**: Google Cloud Storage (via Replit's sidecar service)
- **UI Components**: Radix UI (via Shadcn UI)
- **Iconography**: Lucide React
- **Date Utilities**: date-fns
- **Typography**: Google Fonts (Inter, Crimson Pro)
- **Build Tools**: Vite (frontend), esbuild (backend)
- **Environment Variables**:
    - `JWT_SECRET` (required for authentication)
    - `ADMIN_EMAILS` (for admin access)
    - `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (for push notifications)
    - `DATABASE_URL` (for PostgreSQL connection)