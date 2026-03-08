# TriCoach - Progress Report

## Architecture Decisions

### Tech Stack
- **Expo SDK 55** with TypeScript strict mode
- **Expo Router** for file-based navigation with role-based routing
- **Supabase** for backend (Postgres, Auth, RLS, Realtime)
- **Zustand** for local state (auth, workoutBuilder, UI)
- **TanStack React Query** for server state and caching
- **NativeWind/Tailwind** configured (with StyleSheet.create for complex styles)
- **Reanimated + GestureHandler** for animations

### Routing Strategy
- `/(auth)` — Login, Register, Onboarding (no session required)
- `/(athlete)` — 4-tab layout: Calendrier, Ma Semaine, Activité, Profil
- `/(coach)` — 3-tab layout: Athlètes, Entraînements, Réglages
- Root `index.tsx` redirects by role after auth check

### State Management
- `authStore` — Session, user, profile, loading state
- `workoutBuilderStore` — Full workout creation state with segments, repeat blocks, computed estimates
- `uiStore` — Calendar view, sport filter, selected date, dark mode

---

## File Inventory (90 source files)

### App Routing (35 files)
- `app/_layout.tsx` — Root layout with QueryClient, GestureHandler, dark mode
- `app/index.tsx` — Role-based redirect
- `app/(auth)/` — Login, Register, Onboarding (4 files)
- `app/(athlete)/` — Calendar (3 views), Week stats, Activity feed, Profile, Physiology, Connections (13 files)
- `app/(coach)/` — Athletes list/detail/calendar/assign, Workout builder/list/edit, Settings (15 files)

### Components (16 files)
- `src/components/ui/` — Card, Button, Badge, ProgressBar, Avatar, BottomSheet, SegmentedControl, Chip (9 files)
- `src/components/shared/` — SportIcon, ZoneBadge, ConnectionCard (4 files)
- `src/components/calendar/` — WorkoutCard, MonthView, WeekView, ListView (4 files)

### Services (7 files)
- `src/services/supabase.ts` — Client with AsyncStorage auth
- `src/services/api/` — workouts, athletes, physiology, assignments (4 files)
- `src/services/integrations/` — garmin, strava, polar stubs (3 files)

### Hooks (5 files)
- `useAuth`, `useWorkouts`, `useAthletes`, `useWeekStats`, `usePhysiology`

### Stores (3 files)
- `authStore`, `workoutBuilderStore`, `uiStore`

### Types (6 files)
- `database.ts` — Full Supabase DB types with Row/Insert/Update
- `workout.ts`, `athlete.ts`, `physiology.ts`, `zones.ts`, `index.ts`

### Constants (4 files)
- `sports.ts`, `zones.ts`, `theme.ts`, `index.ts`

### Utils (5 files)
- `zones.ts` — HR/pace/power zone calculators
- `colors.ts`, `formatting.ts`, `workout-chart.ts`, `index.ts`

### Database (5 files)
- `supabase/config.toml`
- `001_initial_schema.sql` — 8 enums, 10 tables, indexes
- `002_rls_policies.sql` — Full RLS on all tables
- `003_functions.sql` — updated_at triggers
- `seed.sql` — 2 coaches, 4 athletes, physiology data, 17 templates, 23 workouts, race goals

### Config (7 files)
- `app.json`, `tsconfig.json`, `tailwind.config.js`, `metro.config.js`, `babel.config.js`, `global.css`, `nativewind-env.d.ts`, `.env.example`

---

## Known Limitations & TODOs

### v1 Deferred
- [ ] Real-time workout sync via Supabase Realtime (wiring exists, not active)
- [ ] Drag-and-drop segment reordering (reorderSegments in store, no gesture binding)
- [ ] Victory Native charts for detailed visualizations
- [ ] Image upload for avatars via expo-image-picker
- [ ] Push notifications for new workout assignments
- [ ] Offline mode with optimistic updates

### v2 Planned
- [ ] Garmin Connect, Strava, Polar, Zwift integrations (stubs in place)
- [ ] Sport color customization (display-only for now)
- [ ] Advanced analytics and periodization
- [ ] Team/group workout assignments
- [ ] Export to .fit/.tcx file formats

### Technical Debt
- Calendar screen has inline sub-components (could extract)
- Some duplicate type definitions between services and types/ (pragmatic choice for decoupling)
- Zone calculation formulas need validation against real athlete data
- The `setSportFilter` type in uiStore accepts string but screens pass typed values

---

## Setup Instructions

1. `cd tricoach && npm install`
2. Copy `.env.example` to `.env` and add your Supabase credentials
3. Run Supabase migrations: `supabase db push`
4. Seed data: `supabase db seed`
5. Start: `npx expo start`
