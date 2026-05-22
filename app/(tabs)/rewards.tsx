import { View, ScrollView, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  GOLD, GOLD_DIM, GOLD_BORDER, GOLD_LIGHT,
  PURPLE, PURPLE_LIGHT, PURPLE_DIM, PURPLE_BORDER,
  BG, SURFACE, SURFACE2, SURFACE3,
  BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, WARNING,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { achievements, demoUser, focusSessions, RARITY_COLORS } from '@/lib/mockData'

const LEVEL_THRESHOLDS = [0, 500, 1000, 2000, 3500, 5000]
const LEVEL_DATA = [
  { name: 'Beginner',   emoji: '🌱', color: '#9CA3AF' },
  { name: 'Focused',    emoji: '🎯', color: '#60A5FA' },
  { name: 'Consistent', emoji: '⚡', color: '#34D399' },
  { name: 'Dedicated',  emoji: '🔥', color: PURPLE_LIGHT },
  { name: 'Expert',     emoji: '💎', color: GOLD_LIGHT },
  { name: 'Master',     emoji: '👑', color: GOLD },
]

function getLevel(pts: number) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (pts >= LEVEL_THRESHOLDS[i]) {
      const next = LEVEL_THRESHOLDS[i + 1] ?? LEVEL_THRESHOLDS[i]
      return {
        index: i,
        ...LEVEL_DATA[i],
        current: pts - LEVEL_THRESHOLDS[i],
        next: next - LEVEL_THRESHOLDS[i],
        isMax: i === LEVEL_THRESHOLDS.length - 1,
        progress: (pts - LEVEL_THRESHOLDS[i]) / Math.max(1, next - LEVEL_THRESHOLDS[i]),
      }
    }
  }
  return { index: 0, ...LEVEL_DATA[0], current: 0, next: 500, isMax: false, progress: 0 }
}

export default function RewardsScreen() {
  const insets = useSafeAreaInsets()
  const lv = getLevel(demoUser.totalPoints)
  const earnedCount = achievements.filter((a) => a.earned).length
  const sessions = focusSessions.filter((s) => s.completed).length

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 20 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.header}>
        <Text style={s.title}>Rewards</Text>
        <Text style={s.subtitle}>Earn points. Unlock your potential.</Text>
      </View>

      {/* ── Hero level card ──────────────────────────────────────── */}
      <View style={s.heroOuter}>
        <LinearGradient
          colors={['rgba(200,169,107,0.24)', 'rgba(124,58,237,0.16)', 'rgba(6,6,8,0)']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Top row */}
        <View style={s.heroTop}>
          <View>
            <Text style={s.heroEyebrow}>TOTAL POINTS</Text>
            <Text style={s.heroPoints}>{demoUser.totalPoints.toLocaleString()}</Text>
          </View>
          <View style={[s.levelBadge, { borderColor: lv.color + '55', backgroundColor: lv.color + '15' }]}>
            <Text style={s.levelEmoji}>{lv.emoji}</Text>
            <Text style={[s.levelNum, { color: lv.color }]}>Lv.{lv.index + 1}</Text>
            <Text style={[s.levelName, { color: lv.color }]}>{lv.name}</Text>
          </View>
        </View>

        {/* XP bar */}
        <View style={s.xpTrack}>
          <LinearGradient
            colors={[GOLD, PURPLE_LIGHT]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[s.xpFill, { width: `${Math.round(lv.progress * 100)}%` as any }]}
          />
          {/* Glow on the fill edge */}
        </View>
        <Text style={s.xpLabel}>
          {lv.isMax ? '👑 Maximum level achieved' : `${lv.current} / ${lv.next} XP — Level ${lv.index + 2}: ${LEVEL_DATA[lv.index + 1]?.name ?? ''}`}
        </Text>

        {/* Level milestones row */}
        <View style={s.milestoneRow}>
          {LEVEL_DATA.map((ld, i) => (
            <View key={i} style={s.milestoneItem}>
              <Text style={[s.milestoneEmoji, i > lv.index && { opacity: 0.25 }]}>{ld.emoji}</Text>
              <Text style={[s.milestoneName, i > lv.index && { opacity: 0.25 }, { color: ld.color }]}>{i + 1}</Text>
            </View>
          ))}
        </View>

        {/* Stats row */}
        <View style={s.statsRow}>
          {[
            { emoji: '🔥', value: `${demoUser.currentStreak}d`, label: 'Streak' },
            { emoji: '🏆', value: `${demoUser.longestStreak}d`, label: 'Best' },
            { emoji: '🎯', value: `${sessions}`,              label: 'Sessions' },
            { emoji: '⏱',  value: `${demoUser.totalFocusHours}h`, label: 'Focus hrs' },
          ].map((stat, i) => (
            <View key={i} style={[s.statItem, i > 0 && s.statDiv]}>
              <Text style={s.statEmoji}>{stat.emoji}</Text>
              <Text style={s.statVal}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── How to earn ──────────────────────────────────────────── */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>How to Earn Points</Text>
        {[
          { icon: '🎯', label: 'Complete 25-min session',    pts: '+50 pts',  color: GOLD },
          { icon: '🧠', label: 'Complete 50-min session',    pts: '+100 pts', color: GOLD },
          { icon: '✅', label: 'Hit daily screen time goal', pts: '+50 pts',  color: PURPLE_LIGHT },
          { icon: '🔥', label: 'Extend your streak (daily)', pts: '+25 pts',  color: WARNING },
          { icon: '🏆', label: 'Unlock achievement',         pts: 'Varies',   color: GOLD_LIGHT },
        ].map((item, idx) => (
          <View key={idx} style={[s.earnRow, idx < 4 && s.rowDiv]}>
            <Text style={{ fontSize: 19 }}>{item.icon}</Text>
            <Text style={[s.earnLabel, { flex: 1 }]}>{item.label}</Text>
            <View style={[s.earnBadge, { backgroundColor: item.color + '18', borderColor: item.color + '40' }]}>
              <Text style={[s.earnBadgeText, { color: item.color }]}>{item.pts}</Text>
            </View>
          </View>
        ))}
      </Card>

      {/* ── Achievements ─────────────────────────────────────────── */}
      <Card style={s.section}>
        <View style={s.achHeader}>
          <Text style={s.sectionTitle}>Achievements</Text>
          <View style={s.achCountChip}>
            <Text style={s.achCountText}>{earnedCount} / {achievements.length} unlocked</Text>
          </View>
        </View>

        <View style={s.achGrid}>
          {achievements.map((ach) => {
            const rc = RARITY_COLORS[ach.rarity]
            return (
              <View key={ach.id} style={[
                s.achCard,
                ach.earned ? { borderColor: rc + '55', backgroundColor: rc + '0A' } : s.achLocked,
              ]}>
                {ach.earned && (
                  <LinearGradient
                    colors={[rc + '18', 'transparent']}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
                <Text style={[s.achEmoji, !ach.earned && { opacity: 0.22 }]}>{ach.iconEmoji}</Text>
                {/* Rarity label */}
                <View style={[s.rarityChip, { backgroundColor: rc + '20', borderColor: rc + '40' }]}>
                  <Text style={[s.rarityText, { color: rc }]}>{ach.rarity.toUpperCase()}</Text>
                </View>
                <Text style={[s.achTitle, !ach.earned && { color: TEXT_TERTIARY }]}>{ach.title}</Text>
                <Text style={s.achDesc} numberOfLines={2}>{ach.description}</Text>
                {ach.earned ? (
                  <Text style={[s.achEarnedDate, { color: rc }]}>✓ {ach.earnedDate}</Text>
                ) : (
                  <Text style={s.achPts}>+{ach.pointsValue} pts</Text>
                )}
              </View>
            )
          })}
        </View>
      </Card>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 18, gap: 14 },
  header: { gap: 2 },
  title: { fontSize: 26, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6 },
  subtitle: { fontSize: 13, color: TEXT_TERTIARY },
  heroOuter: {
    borderRadius: 22, overflow: 'hidden', borderWidth: 1,
    borderColor: GOLD_BORDER, backgroundColor: SURFACE, padding: 18, gap: 14,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '700', letterSpacing: 1.5 },
  heroPoints: { fontSize: 48, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -2.5 },
  levelBadge: {
    borderWidth: 1, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', gap: 2,
  },
  levelEmoji: { fontSize: 22 },
  levelNum: { fontSize: 18, fontWeight: '800' },
  levelName: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  xpTrack: { height: 8, backgroundColor: SURFACE2, borderRadius: 99, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 99 },
  xpLabel: { fontSize: 11, color: TEXT_TERTIARY, fontWeight: '600' },
  milestoneRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  milestoneItem: { alignItems: 'center', gap: 2 },
  milestoneEmoji: { fontSize: 18 },
  milestoneName: { fontSize: 10, fontWeight: '700' },
  statsRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: BORDER, paddingTop: 14 },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statDiv: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: BORDER },
  statEmoji: { fontSize: 14 },
  statVal: { fontSize: 15, fontWeight: '800', color: TEXT_PRIMARY },
  statLabel: { fontSize: 10, color: TEXT_TERTIARY },
  section: { gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  earnRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowDiv: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  earnLabel: { fontSize: 13, color: TEXT_SECONDARY },
  earnBadge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  earnBadgeText: { fontSize: 11, fontWeight: '700' },
  achHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  achCountChip: { backgroundColor: SURFACE2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  achCountText: { fontSize: 11, color: TEXT_SECONDARY, fontWeight: '600' },
  achGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  achCard: {
    width: '47%', backgroundColor: SURFACE2, borderWidth: 1,
    borderColor: BORDER, borderRadius: 18, padding: 14, gap: 5, overflow: 'hidden',
  },
  achLocked: { opacity: 0.55 },
  achEmoji: { fontSize: 26 },
  rarityChip: {
    alignSelf: 'flex-start', borderWidth: 1, borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  rarityText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  achTitle: { fontSize: 12, fontWeight: '700', color: TEXT_PRIMARY },
  achDesc: { fontSize: 11, color: TEXT_TERTIARY, lineHeight: 15 },
  achEarnedDate: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  achPts: { fontSize: 11, color: TEXT_TERTIARY, fontWeight: '600', marginTop: 2 },
})
