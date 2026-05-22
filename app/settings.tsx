import { useState, useEffect } from 'react'
import { View, ScrollView, StyleSheet, Pressable, Switch } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import SettingsRow from '@/components/ui/SettingsRow'
import { BG, BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, GOLD, SUCCESS } from '@/lib/theme'

const SETTINGS_KEY = 'focusflow_settings'

export default function SettingsScreen() {
  const insets = useSafeAreaInsets()

  const [pushEnabled, setPushEnabled] = useState(true)
  const [strictMode, setStrictMode] = useState(false)
  const [reminders, setReminders] = useState(true)

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY).then((raw) => {
      if (!raw) return
      const saved = JSON.parse(raw)
      setPushEnabled(saved.pushEnabled ?? true)
      setStrictMode(saved.strictMode ?? false)
      setReminders(saved.reminders ?? true)
    })
  }, [])

  const save = (key: string, val: boolean) => {
    const next = { pushEnabled, strictMode, reminders, [key]: val }
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  }

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={TEXT_SECONDARY} />
        </Pressable>
        <Text style={s.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 28 }]} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionTitle}>Focus Controls</Text>
        <Card compact style={s.groupCard}>
          <SwitchRow
            label="Strict Mode"
            subtitle="Prevent app switching during sessions"
            value={strictMode}
            onValueChange={(v) => { setStrictMode(v); save('strictMode', v) }}
          />
          <SwitchRow
            label="Focus Reminders"
            subtitle="Nudge me when I'm over my limit"
            value={reminders}
            onValueChange={(v) => { setReminders(v); save('reminders', v) }}
            last
          />
        </Card>

        <Text style={s.sectionTitle}>Account & Privacy</Text>
        <Card compact style={s.groupCard}>
          <SwitchRow
            label="Push Notifications"
            subtitle="Alerts for streaks and achievements"
            value={pushEnabled}
            onValueChange={(v) => { setPushEnabled(v); save('pushEnabled', v) }}
          />
          <SettingsRow label="Privacy Policy" icon="shield-outline" onPress={() => router.push('/privacy')} />
          <SettingsRow label="Terms of Service" icon="document-text-outline" onPress={() => router.push('/terms')} last />
        </Card>

        <View style={s.versionBox}>
          <Text style={s.versionText}>FocusFlow v1.0.0 (Premium)</Text>
        </View>
      </ScrollView>
    </View>
  )
}

interface SwitchRowProps {
  label: string
  subtitle: string
  value: boolean
  onValueChange: (v: boolean) => void
  last?: boolean
}

function SwitchRow({ label, subtitle, value, onValueChange, last }: SwitchRowProps) {
  return (
    <View style={[s.row, !last && s.rowDivider]}>
      <View style={{ flex: 1 }}>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={s.rowSub}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(200,169,107,0.3)' }}
        thumbColor={value ? GOLD : '#555'}
      />
    </View>
  )
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  headerTitle: { color: TEXT_PRIMARY, fontSize: 17, fontWeight: '700' },
  body: { padding: 20, gap: 10 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: TEXT_TERTIARY, letterSpacing: 1, textTransform: 'uppercase', marginTop: 12, marginBottom: 4, marginLeft: 4 },
  groupCard: { padding: 0, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  rowLabel: { color: TEXT_PRIMARY, fontSize: 15, fontWeight: '600' },
  rowSub: { color: TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
  versionBox: { marginTop: 32, alignItems: 'center' },
  versionText: { fontSize: 12, color: TEXT_TERTIARY, fontWeight: '500' },
})
