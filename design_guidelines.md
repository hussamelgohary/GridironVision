# Football Analytics Platform - Design Guidelines

## Design Approach
**Hybrid Approach**: Combining Material Design principles for data-heavy interfaces with inspiration from modern sports analytics platforms (Hudl, Opta) and sleek productivity tools (Linear, Notion). Focus on clarity, data hierarchy, and quick insights while maintaining a professional, sports-focused aesthetic.

## Typography System
- **Primary Font**: Inter (Google Fonts) - for UI elements, stats, labels
- **Secondary Font**: Space Grotesk (Google Fonts) - for headings, player names, match titles
- **Hierarchy**:
  - Hero stats/scores: text-4xl to text-6xl, font-bold
  - Section headers: text-2xl to text-3xl, font-semibold
  - Player names/labels: text-lg, font-medium
  - Body stats/metrics: text-base, font-normal
  - Timestamps/metadata: text-sm, text-gray-600

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20 consistently
- Component padding: p-4 to p-8
- Section spacing: space-y-6 to space-y-12
- Card gaps: gap-4 to gap-6
- Container max-width: max-w-7xl for dashboard, max-w-6xl for video player

## Core Components

### Video Player Interface
- Full-width video container with 16:9 aspect ratio
- Custom playback controls overlaid on bottom with backdrop blur
- Timeline scrubber showing event markers (goals, shots, passes) as vertical indicators
- Playback speed controls, frame-by-frame navigation
- Side panel for event list (collapsible on mobile)

### Field Visualization
- SVG-based football pitch with proper proportions
- Heatmap overlays using gradient opacity
- Player position markers with jersey numbers
- Movement trails showing player paths
- Toggle between heatmap, positions, and tactical view

### Statistics Dashboard
- Card-based layout using 2-4 column grid (responsive)
- Stat cards with large numbers (text-3xl), small labels above
- Mini charts (simple bar/line) embedded in cards
- Color-coded performance indicators (green for positive, amber for neutral)
- Quick comparison view between players

### Match Timeline
- Horizontal scrollable timeline with event cards
- Event icons (goal, shot, pass, sprint) with timestamps
- Click to jump to video moment
- Filterable by event type and player

### Player Cards
- Compact player profile: photo, name, jersey number, position
- Overall rating badge (0-10 scale) prominently displayed
- Key stats in grid layout below
- Expandable to full performance breakdown

### Upload Interface
- Large drag-and-drop zone with dashed border
- Upload progress with percentage and processing status
- Video thumbnail preview after upload
- Format requirements clearly stated

## Navigation Structure
- Top navigation bar: Logo left, main sections center (Matches, Players, Upload, Analytics), user profile right
- Breadcrumb navigation for deep pages
- Sticky secondary nav for match detail pages (Overview, Events, Heatmaps, Highlights)

## Responsive Behavior
- Desktop (lg): Multi-column dashboards, side-by-side video + stats
- Tablet (md): 2-column grids, stacked video above stats
- Mobile: Single column, collapsible panels, bottom sheet for event details

## Icons
**Library**: Heroicons via CDN
- Use outline variants for navigation, UI actions
- Use solid variants for event markers, status indicators
- Sport-specific icons as comments: `<!-- CUSTOM ICON: football, goal net, whistle -->`

## Animations
- Minimal: Smooth transitions on stat updates (300ms ease)
- Loading states: Skeleton screens for data loading
- Video scrubbing: Smooth frame transitions
- NO elaborate scroll animations or excessive motion

## Images
**Hero Section**: Full-width hero with dynamic match action photo showing players mid-game
- Overlay gradient (dark bottom) with white text
- CTA buttons with backdrop-blur background
- Placement: Homepage hero, marketing landing

**Other Images**:
- Player profile photos (circular crop)
- Match thumbnails (16:9 cards)
- Team logos (square, 48x48px typical)

## Data Visualization Principles
- Use high contrast for readability on field visualizations
- Limit heatmap color range to 3-4 distinct levels
- Ensure stat comparisons are immediately scannable
- Performance ratings use consistent 0-10 scale across platform
- Event icons maintain consistent size and visual weight

## Accessibility
- Video controls keyboard navigable
- Field visualizations include text alternatives
- Stat cards have proper ARIA labels for screen readers
- High contrast mode support for data overlays
- Focus states clearly visible on all interactive elements