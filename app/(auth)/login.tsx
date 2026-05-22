import { useState, useRef, useEffect, useCallback } from 'react'
import {
  View, Pressable, StyleSheet, Dimensions,
  KeyboardAvoidingView, Platform, ActivityIndicator,
  TextInput as RNTextInput, ScrollView, DeviceEventEmitter,
} from 'react-native'
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated'
import { router } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { Text } from '@/components/ui/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { track } from '@/lib/analytics'
import { GOLD, GOLD_DIM, GOLD_BORDER, BG, SURFACE, BORDER, ERROR, ERROR_DIM, TEXT_SECONDARY, TEXT_TERTIARY, PURPLE_LIGHT } from '@/lib/theme'
import { APP_NAME, APP_SCHEME } from '@/lib/constants'
import { adjustBrightness } from '@/lib/utils'
import { Fonts } from '@/lib/typography'

WebBrowser.maybeCompleteAuthSession()

export default function LoginScreen() {
  const insets = useSafeAreaInsets()
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  const otpRefs = useRef<(RNTextInput | null)[]>([])
  const emailRef = useRef<RNTextInput>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const handleSendOtp = async () => {
    if (!email.includes('@')) { setError('Enter a valid email'); return }
    setLoading(true); setError(null)
    const { error: err } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase() })
    setLoading(false)
    if (err) { setError(err.message); return }
    setStep('otp')
    setCooldown(60)
    setTimeout(() => otpRefs.current[0]?.focus(), 300)
  }

  const handleVerifyOtp = useCallback(async (code: string) => {
    if (code.length < 6) return
    setLoading(true); setError(null)
    const { error: err } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code,
      type: 'email',
    })
    setLoading(false)
    if (err) {
      setError('Invalid or expired code')
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
      return
    }
    track('login_success')
  }, [email])

  const handleOtpChange = (val: string, index: number) => {
    const digit = val.replace(/\D/g, '').slice(-1)
    const next = [...otp]
    next[index] = digit
    setOtp(next)
    if (digit && index < 5) otpRefs.current[index + 1]?.focus()
    if (next.join('').length === 6 && !next.includes('')) handleVerifyOtp(next.join(''))
  }

  return (
    <View style={s.root}>
      <Pressable onPress={() => router.back()} style={[s.backBtn, { top: insets.top + 14 }]} hitSlop={14}>
        <Ionicons name="chevron-back" size={24} color={TEXT_SECONDARY} />
      </Pressable>

      <KeyboardAvoidingView style={s.kav} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={[s.form, { paddingTop: insets.top + 80 }]} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.delay(80).duration(400)} style={s.content}>
            <View style={s.appBadge}>
              <View style={s.appBadgeDot} />
              <Text style={s.appBadgeText}>{APP_NAME}</Text>
            </View>

            <View style={s.titleBlock}>
              <Text style={s.titleBold}>{step === 'email' ? 'Enter your email' : 'Check your inbox'}</Text>
              <Text style={s.sub}>
                {step === 'email' ? "We'll send a one-time code to start your session." : `Enter the 6-digit code sent to ${email}`}
              </Text>
            </View>

            {step === 'email' ? (
              <View style={s.stepWrap}>
                <View style={s.fieldGroup}>
                  <Text style={s.label}>EMAIL ADDRESS</Text>
                  <RNTextInput
                    ref={emailRef}
                    value={email}
                    onChangeText={(v) => { setEmail(v); setError(null) }}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(255,255,255,0.15)"
                    style={s.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onSubmitEditing={handleSendOtp}
                    autoFocus
                  />
                </View>

                {error && <Text style={s.errorText}>{error}</Text>}

                <Pressable onPress={handleSendOtp} disabled={loading || !email.trim()}>
                  <LinearGradient colors={[GOLD, PURPLE_LIGHT]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.btn}>
                    {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.btnText}>Continue</Text>}
                  </LinearGradient>
                </Pressable>
              </View>
            ) : (
              <View style={s.stepWrap}>
                <View style={s.otpRow}>
                  {otp.map((digit, i) => (
                    <RNTextInput
                      key={i}
                      ref={(r) => { otpRefs.current[i] = r }}
                      value={digit}
                      onChangeText={(v) => handleOtpChange(v, i)}
                      style={[s.otpBox, digit ? s.otpBoxOn : null]}
                      keyboardType="number-pad"
                      maxLength={1}
                      caretHidden
                      editable={!loading}
                    />
                  ))}
                </View>

                {error && <Text style={[s.errorText, { textAlign: 'center' }]}>{error}</Text>}

                <View style={s.otpMeta}>
                  <Pressable onPress={handleSendOtp} disabled={cooldown > 0}>
                    <Text style={[s.resendText, cooldown > 0 && { opacity: 0.3 }]}>
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                    </Text>
                  </Pressable>
                  <Text style={{ color: 'rgba(255,255,255,0.1)' }}>·</Text>
                  <Pressable onPress={() => setStep('email')}>
                    <Text style={{ color: TEXT_SECONDARY, fontSize: 13 }}>Change email</Text>
                  </Pressable>
                </View>
              </View>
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
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  backBtn: { position: 'absolute', left: 16, zIndex: 20 },
  kav: { flex: 1 },
  form: { flexGrow: 1, paddingHorizontal: 24 },
  content: { flex: 1 },
  appBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, borderWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 12, paddingVertical: 6, marginBottom: 32 },
  appBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD },
  appBadgeText: { fontSize: 11, fontWeight: '700', color: TEXT_SECONDARY, letterSpacing: 0.5 },
  titleBlock: { gap: 8, marginBottom: 32 },
  titleBold: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.8 },
  sub: { fontSize: 15, color: TEXT_SECONDARY, lineHeight: 22 },
  stepWrap: { gap: 20 },
  fieldGroup: { gap: 10 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: TEXT_TERTIARY },
  input: { height: 56, backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER, borderRadius: 16, paddingHorizontal: 18, color: '#fff', fontSize: 17, fontFamily: Fonts.medium },
  btn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  errorText: { color: ERROR, fontSize: 13, fontWeight: '600', marginLeft: 4 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  otpBox: { flex: 1, height: 60, backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER, borderRadius: 14, color: '#fff', fontSize: 24, textAlign: 'center', fontWeight: '800' },
  otpBoxOn: { borderColor: GOLD_BORDER, backgroundColor: GOLD_DIM, color: GOLD },
  otpMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 10 },
  resendText: { color: GOLD, fontSize: 13, fontWeight: '700' },
  devBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 169, 107, 0.2)',
    backgroundColor: 'rgba(200, 169, 107, 0.04)',
    marginTop: 32,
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
