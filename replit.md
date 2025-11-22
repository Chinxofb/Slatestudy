# StudyAI - AI-Powered Study Notes Application

## Overview

StudyAI is a full-stack web application that helps students organize and enhance their study notes using AI technology. The app allows users to create subjects, write notes, and leverage Google's Gemini AI for explanations, summaries, quiz generation, and OCR text extraction from images. Built with a modern tech stack featuring React on the frontend, Express on the backend, and Firebase for authentication and data storage.

**Current Status**: ✅ MVP Complete - All core features implemented and ready for use.

**Setup Required**: Firebase project needs to be configured in Firebase Console. See FIREBASE_SETUP.md for detailed instructions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing instead of React Router

**UI Component System**
- shadcn/ui component library (New York variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Five theme variants (dark, light, midnight, neon, minimal) stored in user profile
- Theme system implemented via CSS classes applied to document root

**State Management**
- TanStack Query (React Query) for server state management and API caching
- React Context API for authentication and theme state
- Local component state with React hooks for UI interactions

**Design System**
- Custom color system using HSL with CSS variables for theme switching
- Consistent spacing scale based on Tailwind units (2, 4, 6, 8, 12, 16, 20)
- Inter font family for typography
- Generous padding and smooth transitions for modern UX

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for API routes
- Dual entry points: `index-dev.ts` (development with Vite middleware) and `index-prod.ts` (production static serving)
- Custom logging middleware for request/response tracking

**API Structure**
- RESTful endpoints under `/api` prefix
- AI endpoints: `/api/ai/explain`, `/api/ai/summarize`, `/api/ai/quiz`, `/api/ai/tutor`, `/api/ai/ocr`
- All AI routes accept text in request body and return structured JSON responses
- Error handling with appropriate HTTP status codes

**AI Integration**
- Google Gemini AI (gemini-2.0-flash-exp model) via `@google/genai` SDK
- Five core AI features:
  - Note explanation with key points extraction
  - Content summarization with main ideas
  - Quiz generation with multiple-choice questions
  - Tutor-style question generation for active learning
  - OCR text extraction from uploaded images
- Structured prompts for consistent AI responses

### Data Storage

**Firebase Services**
- Firebase Authentication for email/password authentication
- Cloud Firestore for NoSQL document storage with hierarchical structure:
  - `users/{userId}` - User profiles with theme preferences
  - `users/{userId}/subjects/{subjectId}` - Subject documents
  - `users/{userId}/subjects/{subjectId}/notes/{noteId}` - Note documents
- Firebase Storage for image uploads (photo notes feature)

**Data Models**
- UserProfile: email, displayName, photoURL, theme, timestamps
- Subject: name, description, color, icon, noteCount, timestamps
- Note: content, title, timestamps, linked to subject and user
- Real-time subscriptions using Firestore `onSnapshot` for live updates

**Schema Management**
- TypeScript interfaces in `shared/schema.ts` for type safety
- No Drizzle ORM usage despite configuration files (Firebase uses SDK directly)
- Zod validation available but not actively used for Firebase data

### Authentication & Authorization

**Authentication Flow**
- Firebase Authentication handles user sessions
- AuthContext provides `user`, `userProfile`, and auth methods throughout app
- Protected routes using ProtectedRoute component wrapper
- Automatic profile creation in Firestore on signup
- Session persistence handled by Firebase SDK

**Security**
- Firebase security rules (not in repository) control Firestore access
- User-scoped data paths ensure data isolation
- Client-side route protection with redirects

## External Dependencies

### Third-Party Services

**Google Gemini AI**
- API Key required via `GEMINI_API_KEY` environment variable
- Used for all AI-powered features (explain, summarize, quiz, tutor, OCR)
- Model: `gemini-2.0-flash-exp`

**Firebase**
- Project configuration via environment variables (secrets):
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_APP_ID`
- Services: Authentication, Firestore, Storage
- **Important**: Email/Password authentication must be enabled in Firebase Console
- See FIREBASE_SETUP.md for complete setup instructions

**Neon Database (Configured but Unused)**
- PostgreSQL connection configured via `DATABASE_URL`
- Drizzle ORM setup present but not actively used
- Repository currently relies on Firebase instead of Postgres

### Key NPM Packages

**UI & Styling**
- `@radix-ui/*` - Headless UI component primitives (20+ components)
- `tailwindcss` - Utility-first CSS framework
- `class-variance-authority` & `clsx` - Conditional class composition
- `lucide-react` - Icon library

**Data & State**
- `@tanstack/react-query` - Server state management
- `firebase` - Firebase SDK (auth, firestore, storage)
- `zod` - Schema validation
- `react-hook-form` - Form state management
- `@hookform/resolvers` - Form validation integration

**Backend**
- `express` - Web server framework
- `@google/genai` - Gemini AI SDK
- `@neondatabase/serverless` - Postgres driver (configured but unused)
- `drizzle-orm` - ORM for SQL databases (configured but unused)

**Development**
- `vite` - Build tool and dev server
- `typescript` - Type safety
- `tsx` - TypeScript execution for Node.js
- `esbuild` - Production bundling for server code