import { useState } from 'react'
import { View, ScrollView, StyleSheet, Pressable, Linking } from 'react-native'
import { router } from 'expo-router'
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
} from '@/lib/theme'
import { APP_SUPPORT_EMAIL } from '@/lib/constants'

const FAQ = [
  {
    id: '1',
    q: 'How does the focus timer work?',
    a: 'Choose a session mode (25/5 or 50/10 Pomodoro), tap Start, and stay focused. Apps you toggled as blocked are locked for the duration. When the timer ends you earn points automatically.',
  },
  {
    id: '2',
    q: 'How do I earn points?',
    a: 'You earn 50 pts for a 25-min session, 100 pts for a 50-min session, and 50 bonus pts every day you stay under your daily screen time goal. Achievements award bonus points too.',
  },
  {
    id: '3',
    q: 'What is a streak?',
    a: 'Your streak increases every day you finish under your daily screen time goal. Missing a single day resets it to zero — so consistency is everything.',
  },
  {
    id: '4',
    q: 'How do I change my daily goal?',
    a: 'Go to Profile → Goals → tap Edit Goals. You can set your daily limit in minutes and adjust per-session targets.',
  },
  {
    id: '5',
    q: 'How does app blocking work?',
    a: 'During a focus session, apps toggled on in the Focus tab are marked as blocked. Full native enforcement requires device Usage Access permissions on Android and Screen Time API on iOS.',
  },
  {
    id: '6',
    q: 'What are achievement rarities?',
    a: 'Achievements come in four tiers — Common, Rare, Epic, and Legendary. Higher rarity means more points and harder unlock conditions. Legendary achievements are lifetime milestones.',
  },
]

export default function SupportScreen() {
  const insets = useSafeAreaInsets()
  const [openId, setOpenId] = useState<string | null>('1')

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={GOLD} />
        </Pressable>
        <Text style={s.headerTitle}>Help & Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero contact card */}
        <View style={s.heroOuter}>
          <LinearGradient
            colors={['rgba(200,169,107,0.18)', 'rgba(124,58,237,0.10)', 'transparent']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <Text style={s.heroTitle}>We're here to help 👋</Text>
          <Text style={s.heroSub}>
            Can't find your answer below? Reach out directly — we respond within 24 hours.
          </Text>
          <Pressable
            onPress={() => Linking.openURL(`mailto:${APP_SUPPORT_EMAIL}`)}
            style={s.contactBtn}
          >
            <Ionicons name="mail-outline" size={16} color={GOLD} />
            <Text style={s.contactBtnText}>{APP_SUPPORT_EMAIL}</Text>
          </Pressable>
        </View>

        {/* FAQ */}
        <Text style={s.sectionLabel}>FREQUENTLY ASKED QUESTIONS</Text>
        <Card flush style={s.faqCard}>
          {FAQ.map((item, idx) => {
            const open = openId === item.id
            return (
              <Pressable
                key={item.id}
                onPress={() => setOpenId(open ? null : item.id)}
                style={[s.faqRow, idx < FAQ.length - 1 && s.faqDivider]}
              >
                <View style={s.faqTop}>
                  <Text style={[s.faqQ, open && { color: GOLD }]}>{item.q}</Text>
                  <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={open ? GOLD : TEXT_TERTIARY}
                  />
                </View>
                {open && <Text style={s.faqA}>{item.a}</Text>}
              </Pressable>
            )
          })}
        </Card>

        {/* Tips card */}
        <Card style={s.tipsCard}>
          <Text style={s.tipsTitle}>💡 Quick Tips</Text>
          {[
            'Start with a 25-min session — its the easiest habit to build.',
            'Block your top 3 distracting apps before every session.',
            'Check your Dashboard each morning to plan your day.',
            'Streaks reset at midnight — so make sure to hit your goal before then.',
          ].map((tip, i) => (
            <View key={i} style={s.tipRow}>
              <View style={s.tipDot} />
              <Text style={s.tipText}>{tip}</Text>
            </View>
          ))}
        </Card>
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
    borderRadius: 20, overflow: 'hidden', borderWidth: 1,
    borderColor: GOLD_BORDER, backgroundColor: SURFACE,
    padding: 20, gap: 10,
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: TEXT_PRIMARY },
  heroSub: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19 },
  contactBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, marginTop: 4,
    alignSelf: 'flex-start',
  },
  contactBtnText: { fontSize: 13, fontWeight: '700', color: GOLD },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: TEXT_TERTIARY,
    letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 4,
  },
  faqCard: { overflow: 'hidden' },
  faqRow: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  faqDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  faqTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  faqQ: { flex: 1, fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY, lineHeight: 19 },
  faqA: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19, paddingRight: 10 },
  tipsCard: { gap: 10 },
  tipsTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  tipDot: { width: 6, height: 6, borderRadius: 99, backgroundColor: GOLD, marginTop: 6 },
  tipText: { flex: 1, fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19 },
})