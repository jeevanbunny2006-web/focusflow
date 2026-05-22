import { useState } from 'react'
import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import { AlertModal } from '@/components/ui/AppModal'
import SettingsRow from '@/components/ui/SettingsRow'
import { useSubscription } from '@/contexts/SubscriptionContext'
import { logoutRevenueCat } from '@/lib/purchases'
import { supabase } from '@/lib/supabase'
import { track } from '@/lib/analytics'
import {
  GOLD, GOLD_DIM, GOLD_BORDER, GOLD_LIGHT,
  PURPLE, PURPLE_LIGHT,
  BG, SURFACE, SURFACE2, SURFACE3,
  BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, ERROR, WARNING,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { demoUser, weeklyUsage, minutesToHM } from '@/lib/mockData'
import { useProfile } from '@/hooks/useProfile'

const DAILY_GOAL = 180

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { isPremium } = useSubscription()
  const { data: profile } = useProfile()
  const [signOutModal, setSignOutModal] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      track('logout')
      await logoutRevenueCat()
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (e: any) {
      setErrorModal(e?.message ?? 'Sign out failed.')
    } finally {
      setSigningOut(false)
    }
  }

  const totalWeek = weeklyUsage.reduce((s, d) => s + d.minutes, 0)
  const avgDaily  = Math.round(totalWeek / 7)
  const daysUnder = weeklyUsage.filter((d) => d.minutes <= DAILY_GOAL).length
  const initials  = profile?.initials ?? demoUser.initials

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 20 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Profile hero ───────────────────────────────────────── */}
      <View style={s.heroOuter}>
        <LinearGradient
          colors={['rgba(200,169,107,0.22)', 'rgba(124,58,237,0.12)', 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={s.avatarRow}>
          <View style={s.avatarWrap}>
            <LinearGradient colors={[GOLD, PURPLE_LIGHT]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.avatarGrad}>
              <Text style={s.avatarInitials}>{initials}</Text>
            </LinearGradient>
            {isPremium && (
              <View style={s.proBadge}><Text style={{ fontSize: 10 }}>⭐</Text></View>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.userName}>{profile?.fullName ?? demoUser.fullName}</Text>
            <Text style={s.userEmail}>{profile?.email ?? demoUser.email}</Text>
            <Text style={s.userRole}>{demoUser.role}</Text>
          </View>
        </View>

        {/* Joined + stats */}
        <View style={s.pillRow}>
          <View style={s.pill}>
            <Text style={s.pillText}>🔥 {demoUser.currentStreak}-day streak</Text>
          </View>
          <View style={s.pill}>
            <Text style={s.pillText}>⭐ {demoUser.totalPoints.toLocaleString()} pts</Text>
          </View>
          <View style={s.pill}>
            <Text style={s.pillText}>📅 {demoUser.joinedDaysAgo}d member</Text>
          </View>
        </View>
      </View>

      {/* ── Weekly report ─────────────────────────────────────── */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>Weekly Report</Text>
        <View style={s.statsGrid}>
          {[
            { label: 'Daily Avg',    value: minutesToHM(avgDaily),        color: GOLD },
            { label: 'Days on Goal', value: `${daysUnder}/7`,             color: daysUnder >= 5 ? GOLD : WARNING },
            { label: 'Week Total',   value: minutesToHM(totalWeek),       color: TEXT_PRIMARY },
          ].map((stat) => (
            <View key={stat.label} style={s.statCell}>
              <Text style={[s.statCellVal, { color: stat.color }]}>{stat.value}</Text>
              <Text style={s.statCellLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Gradient mini bars */}
        <View style={s.miniChart}>
          {weeklyUsage.map((d) => {
            const h = Math.max(4, (d.minutes / 380) * 64)
            return (
              <View key={d.day} style={s.miniBarCol}>
                {d.goalMet ? (
                  <LinearGradient colors={[GOLD, PURPLE_LIGHT]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={[s.miniBar, { height: h }]} />
                ) : (
                  <View style={[s.miniBar, { height: h, backgroundColor: 'rgba(255,107,107,0.45)' }]} />
                )}
                <Text style={s.miniBarDay}>{d.day}</Text>
              </View>
            )
          })}
        </View>
      </Card>

      {/* ── Goals ──────────────────────────────────────────────── */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>Goals</Text>
        {[
          { emoji: '📱', label: 'Daily screen time limit', value: minutesToHM(DAILY_GOAL)                },
          { emoji: '📅', label: 'Weekly target',           value: minutesToHM(demoUser.weeklyGoalMinutes * 7) },
          { emoji: '🔥', label: 'Streak target',           value: '21 days'                              },
          { emoji: '🧠', label: 'Focus sessions / week',   value: '10 sessions'                          },
        ].map((g, idx) => (
          <View key={idx} style={[s.goalRow, idx < 3 && s.rowDiv]}>
            <Text style={{ fontSize: 19 }}>{g.emoji}</Text>
            <Text style={[s.goalLabel, { flex: 1 }]}>{g.label}</Text>
            <Text style={s.goalVal}>{g.value}</Text>
          </View>
        ))}
        <Pressable style={s.editGoalBtn}>
          <LinearGradient colors={[GOLD, PURPLE_LIGHT]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.editGoalGrad}>
            <Text style={s.editGoalText}>Edit Goals</Text>
          </LinearGradient>
        </Pressable>
      </Card>

      {/* ── Settings ───────────────────────────────────────────── */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>Settings</Text>
        <SettingsRow label="Notifications"   onPress={() => {}}                       icon="notifications-outline" />
        <SettingsRow label="Focus Reminders" onPress={() => {}}                       icon="time-outline" />
        <SettingsRow label="Privacy Policy"  onPress={() => router.push('/privacy')}  icon="shield-outline" />
        <SettingsRow label="Terms of Service" onPress={() => router.push('/terms')}   icon="document-text-outline" />
        <SettingsRow label="Support"          onPress={() => router.push('/support')} icon="help-circle-outline" last />
      </Card>

      {/* Upgrade CTA if not premium */}
      {!isPremium && (
        <Pressable onPress={() => router.push('/upgrade')} style={s.upgradeBtnWrap}>
          <LinearGradient colors={[GOLD, PURPLE_LIGHT]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.upgradeBtn}>
            <Text style={s.upgradeBtnText}>⭐  Upgrade to FocusFlow Pro</Text>
          </LinearGradient>
        </Pressable>
      )}

      <Pressable onPress={() => setSignOutModal(true)} style={s.signOutBtn}>
        <Text style={s.signOutText}>Sign Out</Text>
      </Pressable>

      <AlertModal visible={signOutModal} title="Sign out?" message="You'll need to sign in again to access your data." confirmLabel={signingOut ? 'Signing out…' : 'Sign Out'} onConfirm={handleSignOut} onCancel={() => setSignOutModal(false)} />
      <AlertModal visible={!!errorModal} title="Error" message={errorModal ?? ''} confirmLabel="OK" onConfirm={() => setErrorModal(null)} onCancel={() => setErrorModal(null)} />
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 18, gap: 14 },
  heroOuter: {
    borderRadius: 22, overflow: 'hidden', borderWidth: 1,
    borderColor: GOLD_BORDER, backgroundColor: SURFACE, padding: 20, gap: 14,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarWrap: { position: 'relative' },
  avatarGrad: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 28, fontWeight: '800', color: '#fff' },
  proBadge: {
    position: 'absolute', bottom: 0, right: 0, width: 22, height: 22,
    borderRadius: 11, backgroundColor: WARNING, alignItems: 'center', justifyContent: 'center',
  },
  userName: { fontSize: 19, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
  userEmail: { fontSize: 12, color: TEXT_TERTIARY, marginTop: 2 },
  userRole: { fontSize: 11, color: GOLD, fontWeight: '700', marginTop: 3 },
  pillRow: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  pill: {
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5,
  },
  pillText: { fontSize: 11, color: GOLD, fontWeight: '700' },
  section: { gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  statsGrid: { flexDirection: 'row' },
  statCell: { flex: 1, alignItems: 'center', gap: 3 },
  statCellVal: { fontSize: 20, fontWeight: '800' },
  statCellLabel: { fontSize: 10, color: TEXT_TERTIARY, textAlign: 'center' },
  miniChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 80 },
  miniBarCol: { flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end' },
  miniBar: { width: '65%', borderRadius: 5 },
  miniBarDay: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '600' },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowDiv: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  goalLabel: { fontSize: 13, color: TEXT_SECONDARY },
  goalVal: { fontSize: 13, fontWeight: '700', color: TEXT_PRIMARY },
  editGoalBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  editGoalGrad: { paddingVertical: 13, alignItems: 'center' },
  editGoalText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  upgradeBtnWrap: { borderRadius: 16, overflow: 'hidden' },
  upgradeBtn: { paddingVertical: 15, alignItems: 'center' },
  upgradeBtnText: { fontSize: 15, fontWeight: '800', color: '#fff', letterSpacing: 0.2 },
  signOutBtn: {
    borderWidth: 1, borderColor: 'rgba(255,107,107,0.22)',
    backgroundColor: 'rgba(255,107,107,0.07)',
    borderRadius: 16, paddingVertical: 14, alignItems: 'center',
  },
  signOutText: { fontSize: 15, fontWeight: '700', color: ERROR },
})
