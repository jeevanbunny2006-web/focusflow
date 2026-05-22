import { useState } from 'react'
import {
  View, Pressable, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Dimensions, DeviceEventEmitter,
} from 'react-native'
import Animated, {
  FadeIn, FadeInDown, FadeInRight, FadeOutLeft, SlideInRight,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { track } from '@/lib/analytics'
import {
  GOLD, GOLD_DIM, GOLD_BORDER,
  PURPLE, PURPLE_LIGHT,
  BG, SURFACE, SURFACE2, BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY,
} from '@/lib/theme'
import { Fonts } from '@/lib/typography'

const { width: SW } = Dimensions.get('window')

type Step = 0 | 1 | 2

const SLIDES = [
  {
    emoji: '📵',
    title: 'Take back\nyour time.',
    body: 'The average person spends 7+ hours on their phone daily. FocusFlow helps you reclaim your attention — one session at a time.',
    gradient: ['rgba(200,169,107,0.22)', 'rgba(124,58,237,0.10)', 'transparent'] as const,
  },
  {
    emoji: '🎯',
    title: 'Focus deeply.\nEarn rewards.',
    body: 'Complete Pomodoro focus sessions, hit your screen time goals, and earn points that level you up on your wellness journey.',
    gradient: ['rgba(124,58,237,0.22)', 'rgba(200,169,107,0.10)', 'transparent'] as const,
  },
  {
    emoji: '👑',
    title: 'Your journey\nstarts now.',
    body: 'Set your daily screen time goal. We\'ll hold you accountable and celebrate every win along the way.',
    gradient: ['rgba(200,169,107,0.28)', 'rgba(124,58,237,0.12)', 'transparent'] as const,
  },
]

const GOAL_OPTIONS = [
  { label: '1 hour',   value: 60,  desc: 'Strict — digital minimalist' },
  { label: '2 hours',  value: 120, desc: 'Balanced — most popular' },
  { label: '3 hours',  value: 180, desc: 'Relaxed — great starting point' },
  { label: '4 hours',  value: 240, desc: 'Light — gentle introduction' },
]

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets()
  const [step, setStep]       = useState<Step>(0)
  const [name, setName]       = useState('')
  const [goalMins, setGoal]   = useState(180)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  track('onboarding_started')

  const goNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    if (step < 2) setStep((s) => (s + 1) as Step)
  }
  const goBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    if (step > 0) setStep((s) => (s - 1) as Step)
  }

  async function complete() {
    setLoading(true); setError(null)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    const { error: err } = await supabase.auth.updateUser({
      data: {
        onboarding_completed: true,
        full_name: name.trim() || undefined,
        daily_goal_minutes: goalMins,
      },
    })
    if (err) { setLoading(false); setError('Could not save. Please try again.'); return }
    if (name.trim()) {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) await supabase.from('profiles').upsert({ id: user.id, display_name: name.trim() })
      } catch { /* ignore */ }
    }
    track('onboarding_completed', { goal_minutes: goalMins, skipped: !name.trim() })
    setLoading(false)
  }

  const slide = SLIDES[step]

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[s.root, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>

        {/* Background gradient changes per step */}
        <LinearGradient
          colors={slide.gradient}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Progress dots */}
        <View style={s.dotsRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[s.dot, i === step && s.dotActive, i < step && s.dotDone]} />
          ))}
        </View>

        {/* Slide content area */}
        <Animated.View key={step} entering={FadeInRight.duration(320)} style={s.slideWrap}>
          {/* Slide 0 and 1: emoji + text */}
          {step < 2 && (
            <>
              <View style={s.emojiBox}>
                <Text style={s.emojiLarge}>{slide.emoji}</Text>
              </View>
              <Text style={s.slideTitle}>{slide.title}</Text>
              <Text style={s.slideBody}>{slide.body}</Text>
            </>
          )}

          {/* Slide 2: name input + goal picker */}
          {step === 2 && (
            <>
              <View style={s.emojiBox}>
                <Text style={s.emojiLarge}>{slide.emoji}</Text>
              </View>
              <Text style={s.slideTitle}>{slide.title}</Text>
              <Text style={s.slideBody}>{slide.body}</Text>

              {/* Name field */}
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>YOUR NAME (optional)</Text>
                <TextInput
                  value={name}
                  onChangeText={(v) => { setName(v); setError(null) }}
                  placeholder="Alex Rivera"
                  placeholderTextColor={TEXT_TERTIARY}
                  style={s.input}
                  autoCapitalize="words"
                  returnKeyType="done"
                />
              </View>

              {/* Goal options */}
              <View style={s.goalGroup}>
                <Text style={s.fieldLabel}>DAILY SCREEN TIME GOAL</Text>
                {GOAL_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.value}
                    onPress={() => { setGoal(opt.value); Haptics.selectionAsync() }}
                    style={[s.goalOption, goalMins === opt.value && s.goalOptionActive]}
                  >
                    {goalMins === opt.value && (
                      <LinearGradient colors={[GOLD + '25', PURPLE + '18']}
                        style={StyleSheet.absoluteFillObject} />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={[s.goalLabel, goalMins === opt.value && { color: GOLD }]}>{opt.label}</Text>
                      <Text style={s.goalDesc}>{opt.desc}</Text>
                    </View>
                    {goalMins === opt.value && (
                      <Text style={{ fontSize: 16, color: GOLD }}>✓</Text>
                    )}
                  </Pressable>
                ))}
              </View>

              {error ? (
                <Animated.View entering={FadeIn.duration(180)} style={s.errorBox}>
                  <Text style={{ color: '#FF6B6B', fontSize: 13 }}>{error}</Text>
                </Animated.View>
              ) : null}
            </>
          )}
        </Animated.View>

        {__DEV__ && (
          <Pressable
            onPress={() => DeviceEventEmitter.emit('__dev_skip_auth__')}
            style={({ pressed }) => [
              s.devBtn,
              pressed && { opacity: 0.7, transform: [{ scale: 0.98 }] }
            ]}
          >
            <Ionicons name="code-working-outline" size={16} color={GOLD} style={{ marginRight: 6 }} />
            <Text style={s.devBtnText}>Skip to Home for Devs</Text>
          </Pressable>
        )}

        {/* Bottom controls */}
        <View style={s.footer}>
          {step > 0 && (
            <Pressable onPress={goBack} style={s.backBtn}>
              <Text style={s.backBtnText}>← Back</Text>
            </Pressable>
          )}

          {step < 2 ? (
            <Pressable onPress={goNext} style={[s.nextBtnWrap, step === 0 && { marginLeft: 'auto' as any }]}>
              <LinearGradient colors={[GOLD, PURPLE_LIGHT]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.nextBtn}>
                <Text style={s.nextBtnText}>Continue →</Text>
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable onPress={complete} disabled={loading} style={[s.nextBtnWrap, { opacity: loading ? 0.5 : 1 }]}>
              <LinearGradient colors={[GOLD, PURPLE_LIGHT]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.nextBtn}>
                {loading
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={s.nextBtnText}>Begin My Journey 🚀</Text>
                }
              </LinearGradient>
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  dotsRow: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 32 },
  dot: { width: 8, height: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.15)' },
  dotActive: { width: 24, backgroundColor: GOLD },
  dotDone: { backgroundColor: PURPLE_LIGHT },
  slideWrap: { flex: 1, gap: 18, justifyContent: 'center' },
  emojiBox: {
    width: 90, height: 90, borderRadius: 26,
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    alignItems: 'center', justifyContent: 'center',
  },
  emojiLarge: { fontSize: 44 },
  slideTitle: { fontSize: 34, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -1, lineHeight: 40 },
  slideBody: { fontSize: 15, color: TEXT_SECONDARY, lineHeight: 23, maxWidth: 320 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  input: {
    height: 52, backgroundColor: SURFACE,
    borderWidth: 1, borderColor: BORDER, borderRadius: 14,
    paddingHorizontal: 16, color: TEXT_PRIMARY, fontSize: 16,
    fontFamily: Fonts.regular,
  },
  goalGroup: { gap: 8 },
  goalOption: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: BORDER, borderRadius: 14,
    padding: 14, overflow: 'hidden',
    backgroundColor: SURFACE,
  },
  goalOptionActive: { borderColor: GOLD_BORDER },
  goalLabel: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  goalDesc: { fontSize: 12, color: TEXT_TERTIARY, marginTop: 2 },
  errorBox: {
    backgroundColor: 'rgba(255,107,107,0.08)', borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(255,107,107,0.20)',
    paddingHorizontal: 12, paddingVertical: 10,
  },
  footer: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  backBtn: {
    paddingHorizontal: 18, paddingVertical: 14, borderRadius: 14,
    borderWidth: 1, borderColor: BORDER, backgroundColor: SURFACE,
  },
  backBtnText: { fontSize: 14, fontWeight: '600', color: TEXT_SECONDARY },
  nextBtnWrap: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  nextBtn: { paddingVertical: 16, alignItems: 'center' },
  nextBtnText: { fontSize: 15, fontWeight: '800', color: '#fff' },
  devBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 169, 107, 0.2)',
    backgroundColor: 'rgba(200, 169, 107, 0.04)',
    marginTop: 12,
    marginBottom: 16,
    alignSelf: 'center',
  },
  devBtnText: {
    color: GOLD,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
})
