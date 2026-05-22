import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  BG, SURFACE, BORDER,
  GOLD, GOLD_DIM, GOLD_BORDER,
  PURPLE_LIGHT,
  TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY,
  SUCCESS, ERROR,
} from '@/lib/theme'
import { focusSessions, achievements, minutesToHM, RARITY_COLORS } from '@/lib/mockData'

export default function DetailScreen() {
  const insets = useSafeAreaInsets()
  const { id } = useLocalSearchParams<{ id: string }>()

  // Try to find a focus session or achievement by id
  const session = focusSessions.find((s) => s.id === id)
  const achievement = achievements.find((a) => a.id === id)

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={GOLD} />
        </Pressable>
        <Text style={s.headerTitle}>
          {session ? 'Session Detail' : achievement ? 'Achievement' : 'FocusFlow'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Session detail */}
        {session && (
          <View style={s.heroOuter}>
            <LinearGradient
              colors={session.completed
                ? ['rgba(200,169,107,0.18)', 'rgba(124,58,237,0.10)', 'transparent']
                : ['rgba(255,107,107,0.12)', 'transparent']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <Text style={s.heroEmoji}>{session.completed ? '✅' : '❌'}</Text>
            <Text style={s.heroTitle}>{session.label}</Text>
            <Text style={s.heroSub}>{session.date} · {minutesToHM(session.durationMinutes)}</Text>
            <View style={s.statsRow}>
              <View style={s.statItem}>
                <Text style={[s.statVal, { color: session.completed ? GOLD : ERROR }]}>
                  {session.completed ? `+${session.pointsEarned}` : '0'}
                </Text>
                <Text style={s.statLabel}>Points Earned</Text>
              </View>
              <View style={s.statDiv} />
              <View style={s.statItem}>
                <Text style={s.statVal}>{minutesToHM(session.durationMinutes)}</Text>
                <Text style={s.statLabel}>Duration</Text>
              </View>
              <View style={s.statDiv} />
              <View style={s.statItem}>
                <Text style={[s.statVal, { color: session.mood === 'great' ? GOLD : session.mood === 'good' ? PURPLE_LIGHT : TEXT_SECONDARY }]}>
                  {session.mood === 'great' ? '😊' : session.mood === 'good' ? '🙂' : '😐'}
                </Text>
                <Text style={s.statLabel}>Mood</Text>
              </View>
            </View>
          </View>
        )}

        {/* Achievement detail */}
        {achievement && (
          <View style={[s.heroOuter, { borderColor: (RARITY_COLORS[achievement.rarity] ?? GOLD) + '55' }]}>
            <LinearGradient
              colors={[
                (RARITY_COLORS[achievement.rarity] ?? GOLD) + '20',
                'transparent',
              ]}
              style={StyleSheet.absoluteFillObject}
            />
            <Text style={{ fontSize: 52 }}>{achievement.iconEmoji}</Text>
            <View style={[s.rarityChip, {
              backgroundColor: (RARITY_COLORS[achievement.rarity] ?? GOLD) + '20',
              borderColor: (RARITY_COLORS[achievement.rarity] ?? GOLD) + '40',
            }]}>
              <Text style={[s.rarityText, { color: RARITY_COLORS[achievement.rarity] ?? GOLD }]}>
                {achievement.rarity.toUpperCase()}
              </Text>
            </View>
            <Text style={s.heroTitle}>{achievement.title}</Text>
            <Text style={s.heroSub}>{achievement.description}</Text>
            <View style={s.statsRow}>
              <View style={s.statItem}>
                <Text style={[s.statVal, { color: RARITY_COLORS[achievement.rarity] ?? GOLD }]}>
                  +{achievement.pointsValue}
                </Text>
                <Text style={s.statLabel}>Points Value</Text>
              </View>
              <View style={s.statDiv} />
              <View style={s.statItem}>
                <Text style={[s.statVal, { color: achievement.earned ? SUCCESS : TEXT_TERTIARY }]}>
                  {achievement.earned ? '✓ Earned' : 'Locked'}
                </Text>
                <Text style={s.statLabel}>Status</Text>
              </View>
            </View>
            {achievement.earnedDate && (
              <Text style={s.earnedDate}>Earned {achievement.earnedDate}</Text>
            )}
          </View>
        )}

        {/* Fallback if no match */}
        {!session && !achievement && (
          <Card style={s.fallback}>
            <Text style={{ fontSize: 32, textAlign: 'center' }}>🎯</Text>
            <Text style={s.fallbackTitle}>FocusFlow</Text>
            <Text style={s.fallbackSub}>
              Start a focus session or explore your achievements to see details here.
            </Text>
            <Pressable onPress={() => router.back()} style={s.backBtn}>
              <Text style={s.backBtnText}>← Go Back</Text>
            </Pressable>
          </Card>
        )}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(200,169,107,0.15)',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY },
  body: { padding: 18, gap: 14 },
  heroOuter: {
    borderRadius: 22, overflow: 'hidden', borderWidth: 1,
    borderColor: GOLD_BORDER, backgroundColor: SURFACE,
    padding: 24, gap: 10, alignItems: 'center',
  },
  heroEmoji: { fontSize: 48 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: TEXT_PRIMARY, textAlign: 'center' },
  heroSub: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20 },
  statsRow: { flexDirection: 'row', width: '100%', paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: BORDER, marginTop: 6 },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statDiv: { width: StyleSheet.hairlineWidth, backgroundColor: BORDER, marginVertical: 4 },
  statVal: { fontSize: 18, fontWeight: '800', color: TEXT_PRIMARY },
  statLabel: { fontSize: 11, color: TEXT_TERTIARY },
  rarityChip: {
    borderWidth: 1, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  rarityText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  earnedDate: { fontSize: 12, color: TEXT_TERTIARY, fontWeight: '600' },
  fallback: { alignItems: 'center', gap: 12, paddingVertical: 32 },
  fallbackTitle: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
  fallbackSub: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20, maxWidth: 260 },
  backBtn: {
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    borderRadius: 12, paddingHorizontal: 20, paddingVertical: 11, marginTop: 4,
  },
  backBtnText: { fontSize: 14, fontWeight: '700', color: GOLD },
})