# FocusFlow

> **Flow into focus. Own your time.**

FocusFlow is a premium gamified screen-time control app built with React Native + Expo. It helps users reduce phone addiction through focus sessions, daily goals, streaks, and a rewarding XP system.

---

## Features

### 📊 Dashboard
- Today's total screen time with SVG ring chart
- Per-app usage breakdown with progress bars
- Category breakdown (Social, Entertainment, Productivity)
- 7-day weekly bar chart with goal indicators
- Over-limit warnings with red highlights

### ⏱ Focus Timer
- Pomodoro-style sessions: 25/5, 50/10, and 30/5 Sprint modes
- Live SVG arc progress ring with gold → purple gradient
- Breathing glow pulse animation while running
- App blocking toggles (Social & Entertainment apps)
- Motivational quotes that rotate each session
- Session completion banner with points earned
- Haptic feedback on start, pause, and complete

### 🏆 Rewards
- XP points system — earn 50–100 pts per session
- 6-level progression: Beginner → Focused → Consistent → Dedicated → Expert → Master
- XP progress bar with gradient fill
- 9 achievements across 4 rarity tiers: Common, Rare, Epic, Legendary
- Real-time stats: streak, best streak, sessions, focus hours

### 👤 Profile
- Gradient avatar with level indicator
- Weekly report with animated bar chart
- Goal management (daily limit, weekly target, streak goal)
- Settings: notifications, reminders, privacy, terms, support

### 🎯 Onboarding
- 3-slide cinematic intro with animated transitions
- Goal picker (1h / 2h / 3h / 4h daily limits)
- Optional name entry

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 55 |
| Navigation | Expo Router (file-based) |
| Auth | Supabase (OTP passwordless) |
| Database | Supabase (PostgreSQL) |
| Animations | React Native Reanimated 4 |
| Charts | React Native SVG |
| Subscriptions | RevenueCat |
| Analytics | PostHog |
| Styling | NativeWind + custom theme |
| Font | Inter (400–800) |

---

## Design System

```
Background:   #060608  (deep black with purple tint)
Surface:      #0E0E14
Gold accent:  #C8A96B  (primary brand color)
Purple:       #7C3AED  (gradient partner)
Text:         #F4F0E8  (warm white)
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Scan QR code with Expo Go on your device
```

### Environment Setup

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Project Structure

```
app/
  (auth)/         # Login screen (OTP)
  (onboarding)/   # 3-slide onboarding + goal setup
  (tabs)/
    index.tsx     # Dashboard — screen time overview
    focus.tsx     # Focus timer with app blocking
    rewards.tsx   # XP, levels, achievements
    profile.tsx   # Stats, goals, settings
  detail/[id].tsx # Session / achievement detail
  upgrade.tsx     # Pro subscription screen

components/
  TabBar.tsx      # Custom floating tab bar with gold pill
  ui/             # Card, Button, Text, Modal, etc.

lib/
  theme.ts        # Design tokens (colors, spacing)
  mockData.ts     # Demo data for all screens
  constants.ts    # App-wide constants

hooks/
  useProfile.ts   # User profile data hook
  useNotifications.ts
```

---

## Contest Submission

Built for the **8xEngineer BePresent Clone Challenge**.

- Reference app: BePresent: Screen Time Control
- Challenge: Build a gamified screen-time control app
- Scoring: Tracking accuracy, gamification design, habit-forming UX

---

## License

MIT — built on the 8xEngineer mobile starter template.