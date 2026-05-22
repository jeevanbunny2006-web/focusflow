import { ScrollView, StyleSheet, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { BG, GOLD, GOLD_DIM, GOLD_BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme'

const SECTIONS = [
  {
    title: 'What We Collect',
    body: 'FocusFlow collects minimal data to provide its service:\n\n• Email address (for authentication)\n• Display name (optional, set during onboarding)\n• Focus session history (stored locally and synced to your account)\n• Screen time goal preferences\n• App usage data (processed on-device, not shared with third parties)',
  },
  {
    title: 'How We Use Your Data',
    body: 'Your data is used to:\n\n• Authenticate and identify your account\n• Sync your focus sessions and progress across devices\n• Calculate your points, streaks, and achievements\n• Improve the FocusFlow experience through aggregate analytics\n\nWe never sell your personal data to third parties.',
  },
  {
    title: 'Screen Time Data',
    body: 'Any screen time measurements shown in FocusFlow are either mock data (in the current demo version) or data sourced directly from your device\'s usage stats API. This data is processed locally on your device wherever possible and is not transmitted to our servers without your consent.',
  },
  {
    title: 'Third-Party Services',
    body: 'FocusFlow integrates with the following third-party providers:\n\n• Supabase — authentication and database storage\n• RevenueCat — subscription management\n• PostHog — anonymous usage analytics\n\nEach provider operates under their own privacy policy. We encourage you to review them.',
  },
  {
    title: 'Data Retention',
    body: 'Your account data is retained as long as your account is active. You may request deletion of your account and all associated data at any time by emailing support@focusflow.app. We will process deletion requests within 30 days.',
  },
  {
    title: 'Security',
    body: 'We use industry-standard security practices including encrypted transmission (HTTPS/TLS), secure token-based authentication, and row-level security on our database. However, no system is perfectly secure — please use a strong, unique email address for your account.',
  },
  {
    title: 'Children\'s Privacy',
    body: 'FocusFlow is not directed at children under the age of 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately.',
  },
  {
    title: 'Your Rights',
    body: 'Depending on your location, you may have rights including:\n\n• Access to your personal data\n• Correction of inaccurate data\n• Deletion of your data\n• Portability of your data\n• Objection to certain processing\n\nTo exercise any of these rights, contact support@focusflow.app.',
  },
  {
    title: 'Changes to This Policy',
    body: 'We may update this Privacy Policy periodically. We will notify you of material changes via in-app notification. Your continued use of FocusFlow after changes constitutes acceptance of the updated policy.',
  },
  {
    title: 'Contact Us',
    body: 'For any privacy-related questions or concerns:\n\nEmail: support@focusflow.app\nApp: FocusFlow v1.0',
  },
]

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets()

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={GOLD} />
        </Pressable>
        <Text style={s.title}>Privacy Policy</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.updated}>Last updated: May 2026 · FocusFlow v1.0</Text>

        {/* Summary pill */}
        <View style={s.summaryPill}>
          <Text style={s.summaryText}>
            🔒  TL;DR — We collect minimal data, never sell it, and you can delete your account any time.
          </Text>
        </View>

        {SECTIONS.map((section, idx) => (
          <View key={idx} style={s.section}>
            <Text style={s.heading}>{section.title}</Text>
            <Text style={s.paragraph}>{section.body}</Text>
          </View>
        ))}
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
  title: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY },
  body: { padding: 22, gap: 0 },
  updated: { fontSize: 11, color: TEXT_TERTIARY, marginBottom: 12 },
  summaryPill: {
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    borderRadius: 14, padding: 14, marginBottom: 20,
  },
  summaryText: { fontSize: 13, color: GOLD, fontWeight: '600', lineHeight: 19 },
  section: { marginBottom: 20 },
  heading: { fontSize: 14, fontWeight: '800', color: TEXT_PRIMARY, marginBottom: 7 },
  paragraph: { fontSize: 13.5, color: TEXT_SECONDARY, lineHeight: 22 },
})