# FootballVision AI - Match Analytics Platform

## Overview
FootballVision AI is a computer-vision powered football analytics platform that uses smartphone or fixed camera footage to automatically track players, detect events, and generate professional-level statistics. Built for amateur clubs, academies, coaches, and players who want real analytics without expensive wearables or multi-camera setups.

## Current State
MVP Complete - The application provides:
- Video upload with drag-and-drop support
- AI-powered match analysis simulation
- Player tracking and detection
- Event detection (goals, shots, passes, sprints, tackles)
- Interactive heatmap visualizations
- Match timeline with event markers
- Player statistics and ratings
- Team comparison statistics

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: React with Vite, TypeScript, TanStack Query
- **Styling**: Tailwind CSS with Shadcn/UI components
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state

#### Key Components
- `AppSidebar` - Main navigation sidebar
- `FootballPitch` - SVG-based pitch visualization with heatmap support
- `VideoUpload` - Drag-and-drop video upload
- `PlayerCard` - Player information and stats display
- `MatchTimeline` - Horizontal timeline of match events
- `StatsCard` - Statistics display with trends
- `MatchCard` - Match summary card for listings

#### Pages
- `/` - Dashboard with overview stats
- `/matches` - Match list with filtering
- `/matches/:id` - Match detail with analysis
- `/upload` - Video upload interface
- `/players` - Player directory
- `/statistics` - Overall statistics

### Backend (Express.js)
- **Storage**: In-memory storage (MemStorage)
- **API**: RESTful endpoints under `/api`

#### API Endpoints
- `GET /api/matches` - List all matches
- `GET /api/matches/:id` - Get single match
- `POST /api/matches/upload` - Create match and start analysis
- `PATCH /api/matches/:id` - Update match
- `DELETE /api/matches/:id` - Delete match
- `GET /api/matches/:id/players` - Get players for match
- `GET /api/matches/:id/events` - Get events for match
- `GET /api/matches/:id/stats` - Get match statistics
- `GET /api/matches/:id/heatmap` - Get heatmap data
- `GET /api/players` - Get all players
- `GET /api/players/top` - Get top rated players
- `GET /api/stats/overview` - Get platform overview stats

### Shared Types (`shared/schema.ts`)
- `Match` - Match data with status and scores
- `Player` - Player data with all statistics
- `MatchEvent` - Event data (goals, shots, passes, etc.)
- `MatchStats` - Team statistics comparison
- `HeatmapPoint` - Position and intensity for heatmaps

## Design System
- **Primary Font**: Inter (UI elements, stats, labels)
- **Display Font**: Space Grotesk (headings, player names)
- **Primary Color**: Green (HSL 142) for football theme
- **Dark Mode**: Full support with theme toggle

## Development
- Run with `npm run dev`
- Frontend on port 5000
- Auto-reload enabled

## User Preferences
- Clean, professional sports analytics aesthetic
- Focus on data visualization and quick insights
- Mobile-responsive design
