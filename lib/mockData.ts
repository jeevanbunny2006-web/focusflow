// ═══════════════════════════════════════════════════════════════
// FocusFlow — Mock Data
// ═══════════════════════════════════════════════════════════════

export type AppEntry = {
  id: string
  name: string
  category: 'social' | 'entertainment' | 'productivity' | 'games' | 'other'
  iconEmoji: string
  todayMinutes: number
  dailyLimitMinutes: number
  isBlocked: boolean
  color: string
  weeklyAvgMinutes: number
}

export type FocusSession = {
  id: string
  date: string
  durationMinutes: number
  completed: boolean
  pointsEarned: number
  label: string
  mood: 'great' | 'good' | 'okay'
}

export type Achievement = {
  id: string
  title: string
  description: string
  iconEmoji: string
  earned: boolean
  earnedDate?: string
  pointsValue: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

export type DayUsage = {
  day: string
  minutes: number
  goalMet: boolean
}

// ── Demo user ────────────────────────────────────────────────────

export const demoUser = {
  fullName: 'Alex Rivera',
  email: 'alex@example.com',
  role: 'FocusFlow Pro',
  initials: 'AR',
  totalPoints: 3240,
  currentStreak: 12,
  longestStreak: 21,
  weeklyGoalMinutes: 180,
  level: 4,
  levelName: 'Dedicated',
  joinedDaysAgo: 34,
  totalFocusHours: 47,
  totalSessionsCompleted: 89,
}

// ── App usage ────────────────────────────────────────────────────

export const appEntries: AppEntry[] = [
  { id: 'app-1', name: 'Instagram',   category: 'social',        iconEmoji: '📸', todayMinutes: 52, dailyLimitMinutes: 30,  isBlocked: true,  color: '#E1306C', weeklyAvgMinutes: 61 },
  { id: 'app-2', name: 'YouTube',     category: 'entertainment', iconEmoji: '▶️', todayMinutes: 78, dailyLimitMinutes: 60,  isBlocked: false, color: '#FF0000', weeklyAvgMinutes: 84 },
  { id: 'app-3', name: 'TikTok',      category: 'social',        iconEmoji: '🎵', todayMinutes: 31, dailyLimitMinutes: 20,  isBlocked: true,  color: '#69C9D0', weeklyAvgMinutes: 45 },
  { id: 'app-4', name: 'Twitter / X', category: 'social',        iconEmoji: '🐦', todayMinutes: 18, dailyLimitMinutes: 30,  isBlocked: false, color: '#1DA1F2', weeklyAvgMinutes: 22 },
  { id: 'app-5', name: 'Reddit',      category: 'social',        iconEmoji: '👾', todayMinutes: 24, dailyLimitMinutes: 25,  isBlocked: false, color: '#FF4500', weeklyAvgMinutes: 28 },
  { id: 'app-6', name: 'Netflix',     category: 'entertainment', iconEmoji: '🎬', todayMinutes: 42, dailyLimitMinutes: 60,  isBlocked: false, color: '#E50914', weeklyAvgMinutes: 55 },
  { id: 'app-7', name: 'Notion',      category: 'productivity',  iconEmoji: '📝', todayMinutes: 38, dailyLimitMinutes: 120, isBlocked: false, color: '#FFFFFF', weeklyAvgMinutes: 44 },
  { id: 'app-8', name: 'Snapchat',    category: 'social',        iconEmoji: '👻', todayMinutes: 11, dailyLimitMinutes: 20,  isBlocked: false, color: '#FFFC00', weeklyAvgMinutes: 14 },
]

// ── Focus sessions ────────────────────────────────────────────────

export const focusSessions: FocusSession[] = [
  { id: 'fs-1', date: 'Today',      durationMinutes: 25, completed: true,  pointsEarned: 50,  label: 'Deep Work',     mood: 'great' },
  { id: 'fs-2', date: 'Today',      durationMinutes: 25, completed: true,  pointsEarned: 50,  label: 'Reading',       mood: 'good'  },
  { id: 'fs-3', date: 'Yesterday',  durationMinutes: 50, completed: true,  pointsEarned: 100, label: 'Study Session', mood: 'great' },
  { id: 'fs-4', date: 'Yesterday',  durationMinutes: 25, completed: false, pointsEarned: 0,   label: 'Interrupted',   mood: 'okay'  },
  { id: 'fs-5', date: '2 days ago', durationMinutes: 25, completed: true,  pointsEarned: 50,  label: 'Morning Focus', mood: 'good'  },
  { id: 'fs-6', date: '2 days ago', durationMinutes: 50, completed: true,  pointsEarned: 100, label: 'Project Work',  mood: 'great' },
  { id: 'fs-7', date: '3 days ago', durationMinutes: 25, completed: true,  pointsEarned: 50,  label: 'Writing',       mood: 'good'  },
]

// ── Achievements ──────────────────────────────────────────────────

export const achievements: Achievement[] = [
  { id: 'a-1', title: 'First Focus',       description: 'Completed your very first focus session',              iconEmoji: '🎯', earned: true,  earnedDate: '12 days ago', pointsValue: 100, rarity: 'common'    },
  { id: 'a-2', title: '3-Day Streak',      description: 'Stayed on goal 3 days in a row',                       iconEmoji: '🔥', earned: true,  earnedDate: '9 days ago',  pointsValue: 150, rarity: 'common'    },
  { id: 'a-3', title: 'Social Detox',      description: 'Stayed under all social media limits for a full day',  iconEmoji: '📵', earned: true,  earnedDate: '6 days ago',  pointsValue: 200, rarity: 'rare'      },
  { id: 'a-4', title: 'Week Warrior',      description: 'Hit your goal every day for 7 days straight',          iconEmoji: '⚔️', earned: true,  earnedDate: '5 days ago',  pointsValue: 300, rarity: 'rare'      },
  { id: 'a-5', title: '10 Sessions',       description: 'Completed 10 total focus sessions',                    iconEmoji: '🧠', earned: true,  earnedDate: '3 days ago',  pointsValue: 250, rarity: 'rare'      },
  { id: 'a-6', title: 'Deep Worker',       description: 'Completed a full 50-minute uninterrupted session',     iconEmoji: '💎', earned: false, pointsValue: 200, rarity: 'epic'      },
  { id: 'a-7', title: 'Screen Minimalist', description: 'Kept total screen time under 2h for a full day',       iconEmoji: '🏆', earned: false, pointsValue: 400, rarity: 'epic'      },
  { id: 'a-8', title: 'Fortnight Focus',   description: 'Maintained a 14-day goal streak',                      iconEmoji: '🌟', earned: false, pointsValue: 600, rarity: 'legendary' },
  { id: 'a-9', title: 'Month Master',      description: 'Hit your goal every single day for 30 days',           iconEmoji: '👑', earned: false, pointsValue: 1000, rarity: 'legendary'},
]

// ── Weekly usage ──────────────────────────────────────────────────

export const weeklyUsage: DayUsage[] = [
  { day: 'Mon', minutes: 312, goalMet: false },
  { day: 'Tue', minutes: 164, goalMet: true  },
  { day: 'Wed', minutes: 195, goalMet: false },
  { day: 'Thu', minutes: 148, goalMet: true  },
  { day: 'Fri', minutes: 220, goalMet: false },
  { day: 'Sat', minutes: 172, goalMet: true  },
  { day: 'Sun', minutes: 294, goalMet: false },
]

// ── Helpers ───────────────────────────────────────────────────────

export function getTotalTodayMinutes(): number {
  return appEntries.reduce((s, a) => s + a.todayMinutes, 0)
}

export function getOverLimitApps(): AppEntry[] {
  return appEntries.filter((a) => a.todayMinutes > a.dailyLimitMinutes)
}

export function minutesToHM(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export const RARITY_COLORS: Record<string, string> = {
  common:    '#9CA3AF',
  rare:      '#60A5FA',
  epic:      '#A78BFA',
  legendary: '#C8A96B',
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  timeAgo: string
  category: string
  read: boolean
}

export const notificationItems: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Focus Goal Achieved!',
    body: 'You completed your 45-minute deep focus session. Great job!',
    timeAgo: 'Today',
    category: 'achievement',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Daily Limit Reminder',
    body: 'You have 15 minutes left on Instagram today.',
    timeAgo: 'Today',
    category: 'system',
    read: true,
  },
]
