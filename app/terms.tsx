import { ScrollView, StyleSheet, View, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Text } from '@/components/ui/Text'
import { BG, GOLD, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme'

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By downloading or using FocusFlow, you agree to be bound by these Terms of Service. If you do not agree, please do not use the app.',
  },
  {
    title: '2. Description of Service',
    body: 'FocusFlow is a digital wellness app that helps users track screen time, run focus sessions, and build healthier phone habits through gamification. The app uses mock data for demonstration and requires device permissions for full functionality.',
  },
  {
    title: '3. User Accounts',
    body: 'You are responsible for maintaining the security of your account credentials. FocusFlow uses passwordless email authentication (OTP). You must provide a valid email address to create an account.',
  },
  {
    title: '4. Subscriptions & Payments',
    body: 'FocusFlow offers a free tier and a Pro subscription. Subscriptions are billed through the App Store or Google Play. They auto-renew unless cancelled at least 24 hours before the renewal date. You can manage or cancel your subscription in your device settings.',
  },
  {
    title: '5. Acceptable Use',
    body: 'You agree not to misuse FocusFlow, attempt to reverse engineer the app, use it for any illegal purpose, or interfere with other users\' access to the service.',
  },
  {
    title: '6. Data & Privacy',
    body: 'Your use of FocusFlow is also governed by our Privacy Policy. We collect minimal data necessary to provide the service. Screen time data is processed on-device where possible.',
  },
  {
    title: '7. Disclaimer of Warranties',
    body: 'FocusFlow is provided "as is" without warranties of any kind. We do not guarantee that the app will be error-free, uninterrupted, or that it will achieve any specific wellness outcome.',
  },
  {
    title: '8. Limitation of Liability',
    body: 'To the maximum extent permitted by law, FocusFlow shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.',
  },
  {
    title: '9. Changes to Terms',
    body: 'We may update these Terms from time to time. We will notify you of significant changes via in-app notification. Continued use of FocusFlow after changes constitutes acceptance of the new Terms.',
  },
  {
    title: '10. Contact',
    body: 'For questions about these Terms, contact us at support@focusflow.app.',
  },
]

export default function TermsScreen() {
  const insets = useSafeAreaInsets()

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={GOLD} />
        </Pressable>
        <Text style={s.title}>Terms of Service</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.updated}>Last updated: May 2026 · FocusFlow v1.0</Text>
        <Text style={s.intro}>
          Please read these terms carefully before using FocusFlow. They govern your use of the app and services.
        </Text>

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
  updated: { fontSize: 11, color: TEXT_TERTIARY, marginBottom: 10 },
  intro: { fontSize: 14, color: TEXT_SECONDARY, lineHeight: 21, marginBottom: 18 },
  section: { marginBottom: 18 },
  heading: { fontSize: 14, fontWeight: '800', color: TEXT_PRIMARY, marginBottom: 6 },
  paragraph: { fontSize: 13.5, color: TEXT_SECONDARY, lineHeight: 21 },
})