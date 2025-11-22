# Design Guidelines: AI-Powered Study Notes App

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern productivity tools like Notion, Linear, and Obsidian for a futuristic, minimal aesthetic with focus on content and functionality.

## Core Visual Identity

### Typography
- **Primary Font**: Inter or Manrope
- **Hierarchy**: 
  - Hero/Page Titles: 2xl to 4xl, font-semibold
  - Section Headers: xl to 2xl, font-medium
  - Body Text: base to lg, font-normal
  - UI Labels: sm to base, font-medium

### Layout System
- **Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20 for consistent rhythm
- **Container Strategy**: max-w-7xl for main content areas, full-width sidebar
- **Roundedness**: Consistent rounded-lg for cards, rounded-xl for modals, rounded-full for avatar/profile elements

### Visual Treatment
- **Default Theme**: Dark mode with deep backgrounds
- **Gradient Usage**: Muted, subtle gradients for cards and buttons (avoid harsh contrasts)
- **Spacing**: Generous padding and margins - prioritize breathing room
- **Hover Effects**: Smooth transitions (transition-all duration-200), subtle scale or shadow changes

## Theme System Architecture

### Five Theme Variants
Each theme defines:
1. **Dark** (Default): Deep charcoal backgrounds, white/gray text, blue/purple accent
2. **Light**: Off-white backgrounds, dark text, vibrant accent
3. **Midnight Blue**: Navy/deep blue base, cyan accents, high contrast
4. **Purple Neon**: Dark purple base, neon purple/pink accents, cyberpunk feel
5. **Minimal Grey**: True grayscale, no color accents, ultra-clean

**Implementation Note**: Store theme preference in Firestore, apply via CSS classes or Tailwind variants

## Navigation Structure

### Top Navbar
- **Layout**: Horizontal bar, fixed to top, backdrop-blur effect
- **Left**: App logo/name (text or icon+text combination)
- **Right**: Profile circle avatar (rounded-full, 10-12 units size)
- **Profile Dropdown**: Appears below avatar on click
  - Profile option (with user icon)
  - Themes option (with palette icon)
  - Logout option (with exit icon)
  - Dropdown has rounded corners, shadow, smooth slide-down animation

### Sidebar Navigation (Dashboard/Workspace)
- **Position**: Fixed left, full height
- **Width**: 64 to 72 units on desktop, collapsible on mobile
- **Items**: 
  - Home (house icon)
  - Subjects (book/folder icon)
  - Progress (chart/graph icon)
- **Active State**: Highlighted background, accent color border-left indicator

## Page Layouts

### Authentication Pages (/login, /signup)
- **Layout**: Centered card on gradient background
- **Card**: max-w-md, generous padding (p-8 to p-12), rounded-xl, shadow-2xl
- **Form Fields**: Stacked vertically, full-width inputs with rounded borders, focus states with accent color ring
- **CTA Button**: Full-width, rounded-lg, gradient or solid accent color
- **Links**: "Already have an account?" / "Don't have an account?" - small text below form

### Dashboard Page
- **Layout**: Sidebar + Main Content Area
- **Main Area**:
  - Top section: "Add Subject" button (prominent, accent colored, with plus icon)
  - Subject Grid: 2-3 columns on desktop, 1 column mobile, gap-6
  - Subject Cards: Rounded cards with subject name, last edited timestamp, preview of note count, hover lift effect

### Subject Workspace Page
- **Layout**: Two-column split (60/40 or 50/50)
- **Left Column - Note Editor**:
  - Rich text area or textarea, full height, minimal chrome
  - Auto-save indicator (small text showing "Saved" or "Saving...")
  - Markdown support visual hints if applicable
- **Right Column - AI Tools Panel**:
  - Stacked button group with icons:
    - "Explain my notes" (lightbulb icon)
    - "Summarise my notes" (document icon)
    - "Generate a quiz" (question mark icon)
    - "Ask me questions" (chat bubble icon)
  - Image uploader component below buttons (drag-drop area, rounded border, dashed outline)
  - Results display area (appears when AI generates content)

### Themes Modal/Panel
- **Presentation**: Modal overlay or slide-over from right
- **Content**: Grid of theme cards (2 columns)
- **Theme Cards**: Show preview colors, theme name, radio button or checkmark for selected state
- **Save Button**: Accent colored, saves to Firestore and applies immediately

## Component Specifications

### Buttons
- **Primary**: Accent color background, white text, rounded-lg, px-6 py-3, shadow-sm, hover shadow-md and slight scale
- **Secondary**: Border with accent color, transparent background, hover fills with accent
- **On Images**: Backdrop-blur background (bg-white/10 backdrop-blur-md), no special hover states

### Cards
- **Style**: Rounded-lg, padding p-6, shadow-md, hover shadow-lg transition
- **Subject Cards**: Include thumbnail or icon, title, metadata, subtle gradient overlay

### Form Inputs
- **Style**: Rounded-md, border-2, px-4 py-3, focus ring-2 with accent color
- **Labels**: Above input, text-sm font-medium, mb-2

### Loading States
- **Spinner**: Simple circular spinner with accent color
- **Skeleton Screens**: Use for card grids while loading subjects
- **Transitions**: Fade-in animations for content appearing (animate-fade-in)

## Images
- **Dashboard**: No large hero image needed - focus on functionality
- **Auth Pages**: Optional subtle abstract background pattern or gradient
- **Subject Cards**: Small thumbnail/icon per subject (user-uploaded or auto-generated icon)
- **Image Upload Preview**: Show uploaded image in workspace before OCR processing

## Animations & Interactions
- **Page Transitions**: Smooth fade-in on route changes
- **Hover States**: All interactive elements scale slightly (scale-105) or lift (shadow increase)
- **Dropdown Animations**: Slide-down with fade (200ms duration)
- **Loading Animations**: Gentle pulse on skeleton screens, rotating spinner
- **Keep Minimal**: Avoid excessive motion - prioritize functional feedback over decoration

## Accessibility & Polish
- **Focus States**: Clear accent-colored rings on all interactive elements
- **Icon Consistency**: Use Heroicons throughout for unified visual language
- **Responsive Breakpoints**: Mobile-first, sidebar collapses to hamburger menu on mobile
- **Dark Mode Optimization**: Ensure sufficient contrast ratios in all themes
- **Empty States**: Friendly messages when no subjects or notes exist ("Get started by creating your first subject")