import { useState, useEffect, useRef } from 'react'
import { View, ScrollView, StyleSheet, Pressable, Switch, Dimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withRepeat,
  withSequence, Easing, withSpring,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg'
import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  GOLD, GOLD_DIM, GOLD_BORDER,
  PURPLE, PURPLE_LIGHT, PURPLE_DIM, PURPLE_BORDER,
  BG, SURFACE, SURFACE2, SURFACE3,
  BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, ERROR,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { appEntries, focusSessions, minutesToHM } from '@/lib/mockData'

const { width: SW } = Dimensions.get('window')
const RING_SIZE = SW * 0.68
const R = RING_SIZE / 2 - 14
const CIRC = 2 * Math.PI * R

type Mode = '25/5' | '50/10' | 'custom'

const MODES: Array<{ key: Mode; label: string; sub: string; workMin: number; breakMin: number; pts: number }> = [
  { key: '25/5',   label: 'Pomodoro', sub: '25 / 5 min',  workMin: 25, breakMin: 5,  pts: 50  },
  { key: '50/10',  label: 'Deep',     sub: '50 / 10 min', workMin: 50, breakMin: 10, pts: 100 },
  { key: 'custom', label: 'Sprint',   sub: '30 / 5 min',  workMin: 30, breakMin: 5,  pts: 60  },
]

const QUOTES = [
  '"Focus is the art of saying no to distractions."',
  '"Deep work is the superpower of the 21st century."',
  '"Every moment of resistance builds your willpower."',
  '"The quality of your attention determines the quality of your life."',
  '"One session at a time. That\'s all it takes."',
]

const MOOD_COLORS: Record<string, string> = { great: GOLD, good: PURPLE_LIGHT, okay: '#60A5FA' }

export default function FocusScreen() {
  const insets = useSafeAreaInsets()
  const [mode, setMode] = useState<Mode>('25/5')
  const [running, setRunning] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const [blocked, setBlocked] = useState<Record<string, boolean>>(
    Object.fromEntries(appEntries.filter((a) => a.isBlocked).map((a) => [a.id, true]))
  )
  const [sessionsToday, setSessionsToday] = useState(2)
  const [justCompleted, setJustCompleted] = useState(false)
  const [quoteIdx, setQuoteIdx] = useState(0)

  const modeData = MODES.find((m) => m.key === mode)!
  const totalSec = (onBreak ? modeData.breakMin : modeData.workMin) * 60
  const [secLeft, setSecLeft] = useState(totalSec)
  const iRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Glow pulse
  const glow = useSharedValue(0.5)
  useEffect(() => {
    if (running) {
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.5, { duration: 1400, easing: Easing.inOut(Easing.sin) })
        ), -1, true
      )
    } else {
      glow.value = withTiming(0.5, { duration: 400 })
    }
  }, [running])

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }))

  useEffect(() => {
    if (running) {
      iRef.current = setInterval(() => {
        setSecLeft((prev) => {
          if (prev <= 1) {
            clearInterval(iRef.current!)
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            if (!onBreak) {
              setSessionsToday((s) => s + 1)
              setJustCompleted(true)
              setQuoteIdx((q) => (q + 1) % QUOTES.length)
              setTimeout(() => setJustCompleted(false), 4000)
              setOnBreak(true)
              setSecLeft(modeData.breakMin * 60)
            } else {
              setOnBreak(false)
              setSecLeft(modeData.workMin * 60)
            }
            setRunning(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (iRef.current) clearInterval(iRef.current)
    }
    return () => { if (iRef.current) clearInterval(iRef.current) }
  }, [running, onBreak, modeData])

  useEffect(() => {
    setSecLeft((onBreak ? modeData.breakMin : modeData.workMin) * 60)
    setRunning(false)
    setOnBreak(false)
  }, [mode])

  const mins = String(Math.floor(secLeft / 60)).padStart(2, '0')
  const secs = String(secLeft % 60).padStart(2, '0')
  const progress = 1 - secLeft / totalSec
  const strokeOffset = CIRC * progress

  const reset = () => {
    setRunning(false); setOnBreak(false)
    setSecLeft(modeData.workMin * 60)
  }

  const socialApps = appEntries.filter((a) => a.category === 'social' || a.category === 'entertainment')

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 20 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.header}>
        <Text style={s.title}>Focus</Text>
        <Text style={s.subtitle}>Block distractions. Earn {modeData.pts} pts.</Text>
      </View>

      {/* Completed banner */}
      {justCompleted && (
        <LinearGradient colors={['rgba(200,169,107,0.20)', 'rgba(124,58,237,0.14)']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.completedBanner}>
          <Text style={s.completedText}>🎉 Session complete! +{modeData.pts} points earned</Text>
        </LinearGradient>
      )}

      {/* Mode selector */}
      <View style={s.modeRow}>
        {MODES.map((m) => (
          <Pressable key={m.key} onPress={() => { setMode(m.key); Haptics.selectionAsync() }}
            style={[s.modeBtn, mode === m.key && s.modeBtnActive]}>
            {mode === m.key && (
              <LinearGradient colors={[GOLD + '30', PURPLE + '20']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject} />
            )}
            <Text style={[s.modeName, mode === m.key && { color: GOLD }]}>{m.label}</Text>
            <Text style={[s.modeSub, mode === m.key && { color: GOLD + 'AA' }]}>{m.sub}</Text>
          </Pressable>
        ))}
      </View>

      {/* ── Timer card ───────────────────────────────────────────── */}
      <View style={s.timerCard}>
        <LinearGradient
          colors={onBreak
            ? ['rgba(124,58,237,0.18)', 'rgba(167,139,250,0.08)', 'transparent']
            : ['rgba(200,169,107,0.18)', 'rgba(124,58,237,0.08)', 'transparent']}
          start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        <Text style={s.phaseTag}>{onBreak ? '☕  Break Time' : '🎯  Focus Time'}</Text>

        {/* SVG ring */}
        <View style={[s.ringWrap, { width: RING_SIZE, height: RING_SIZE }]}>
          {/* Glow halo */}
          <Animated.View style={[s.glowHalo, {
            width: RING_SIZE * 0.86,
            height: RING_SIZE * 0.86,
            borderRadius: RING_SIZE,
            borderColor: onBreak ? PURPLE_LIGHT + '55' : GOLD + '55',
          }, glowStyle]} />

          <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFillObject}>
            <Defs>
              <SvgGradient id="arcGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={onBreak ? PURPLE_LIGHT : GOLD} />
                <Stop offset="1" stopColor={onBreak ? '#A78BFA' : PURPLE_LIGHT} />
              </SvgGradient>
            </Defs>
            {/* Track ring */}
            <Circle
              cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={R}
              stroke="rgba(255,255,255,0.05)" strokeWidth={10} fill="none"
            />
            {/* Progress arc */}
            <Circle
              cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={R}
              stroke="url(#arcGrad)"
              strokeWidth={10} fill="none"
              strokeDasharray={`${CIRC}`}
              strokeDashoffset={`${CIRC - strokeOffset}`}
              strokeLinecap="round"
              transform={`rotate(-90, ${RING_SIZE / 2}, ${RING_SIZE / 2})`}
            />
          </Svg>

          {/* Center content */}
          <View style={s.ringCenter}>
            <Text style={s.timerDigits}>{mins}:{secs}</Text>
            <Text style={s.timerStatus}>{running ? (onBreak ? 'recharging' : 'in the zone') : 'ready'}</Text>
          </View>
        </View>

        {/* Session dots */}
        <View style={s.dotsRow}>
          {[...Array(Math.min(sessionsToday, 10))].map((_, i) => (
            <LinearGradient key={i} colors={[GOLD, PURPLE_LIGHT]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={s.dot} />
          ))}
        </View>
        <Text style={s.dotsCaption}>{sessionsToday} sessions · +{sessionsToday * modeData.pts} pts today</Text>

        {/* Quote */}
        <Text style={s.quote}>{QUOTES[quoteIdx]}</Text>

        {/* Controls */}
        <View style={s.controls}>
          <Pressable onPress={() => { reset(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium) }} style={s.sideBtn}>
            <Text style={s.sideBtnText}>↺</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setRunning((r) => !r)
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
            }}
            style={s.startBtnWrap}
          >
            <LinearGradient
              colors={running ? [PURPLE + 'AA', GOLD + '66'] : [GOLD, PURPLE_LIGHT]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={s.startBtnGrad}
            >
              <Text style={s.startBtnText}>
                {running ? '⏸  Pause' : secLeft < totalSec ? '▶  Resume' : '▶  Start'}
              </Text>
            </LinearGradient>
          </Pressable>

          <Pressable onPress={() => { reset(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) }} style={s.sideBtn}>
            <Text style={s.sideBtnText}>⏭</Text>
          </Pressable>
        </View>
      </View>

      {/* App blocking */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>Blocked During Sessions</Text>
        <Text style={s.sectionSub}>Toggled apps are locked while your timer runs</Text>
        {socialApps.map((app, idx) => (
          <View key={app.id} style={[s.appRow, idx < socialApps.length - 1 && s.rowDiv]}>
            <View style={[s.appIcon, { backgroundColor: app.color + '1A' }]}>
              <Text style={{ fontSize: 18 }}>{app.iconEmoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.appName}>{app.name}</Text>
              <Text style={s.appCat}>{app.category}</Text>
            </View>
            <Switch
              value={!!blocked[app.id]}
              onValueChange={() => {
                setBlocked((p) => ({ ...p, [app.id]: !p[app.id] }))
                Haptics.selectionAsync()
              }}
              trackColor={{ false: SURFACE2, true: GOLD_DIM }}
              thumbColor={blocked[app.id] ? GOLD : '#555'}
              ios_backgroundColor={SURFACE2}
            />
          </View>
        ))}
      </Card>

      {/* Recent sessions */}
      <Card style={s.section}>
        <Text style={s.sectionTitle}>Recent Sessions</Text>
        {focusSessions.slice(0, 5).map((session, idx) => (
          <View key={session.id} style={[s.sessionRow, idx < 4 && s.rowDiv]}>
            <Text style={{ fontSize: 18 }}>{session.completed ? '✅' : '❌'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.sessionLabel}>{session.label}</Text>
              <Text style={s.sessionMeta}>{session.date} · {minutesToHM(session.durationMinutes)}</Text>
            </View>
            {session.completed && (
              <View style={s.ptsBadge}>
                <Text style={s.ptsText}>+{session.pointsEarned}</Text>
              </View>
            )}
          </View>
        ))}
      </Card>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 18, gap: 14 },
  header: { gap: 2 },
  title: { fontSize: 26, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6 },
  subtitle: { fontSize: 13, color: TEXT_TERTIARY },
  completedBanner: { borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: GOLD_BORDER },
  completedText: { fontSize: 14, color: GOLD, fontWeight: '700' },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1, borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 2,
    backgroundColor: SURFACE, borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
  modeBtnActive: { borderColor: GOLD_BORDER },
  modeName: { fontSize: 13, fontWeight: '700', color: TEXT_SECONDARY },
  modeSub: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '500' },
  timerCard: {
    borderRadius: 24, overflow: 'hidden', borderWidth: 1,
    borderColor: GOLD_BORDER, backgroundColor: SURFACE,
    alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20, gap: 16,
  },
  phaseTag: { fontSize: 13, fontWeight: '700', color: TEXT_SECONDARY, letterSpacing: 0.3 },
  ringWrap: { alignItems: 'center', justifyContent: 'center' },
  glowHalo: {
    position: 'absolute',
    borderWidth: 1,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  ringCenter: { position: 'absolute', alignItems: 'center', gap: 4 },
  timerDigits: { fontSize: 56, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -2.5 },
  timerStatus: { fontSize: 12, color: TEXT_TERTIARY, fontWeight: '600', letterSpacing: 0.5 },
  dotsRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 99 },
  dotsCaption: { fontSize: 12, color: TEXT_TERTIARY, fontWeight: '600', marginTop: -4 },
  quote: { fontSize: 12.5, color: TEXT_TERTIARY, fontStyle: 'italic', textAlign: 'center', lineHeight: 20, paddingHorizontal: 8 },
  controls: { flexDirection: 'row', gap: 10, alignItems: 'center', width: '100%' },
  sideBtn: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: SURFACE2, borderWidth: 1, borderColor: BORDER,
    alignItems: 'center', justifyContent: 'center',
  },
  sideBtnText: { fontSize: 20, color: TEXT_SECONDARY },
  startBtnWrap: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  startBtnGrad: { paddingVertical: 16, alignItems: 'center' },
  startBtnText: { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  sectionSub: { fontSize: 11.5, color: TEXT_TERTIARY, marginTop: -6 },
  appRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowDiv: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BORDER },
  appIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  appName: { fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY },
  appCat: { fontSize: 11, color: TEXT_TERTIARY, textTransform: 'capitalize', marginTop: 1 },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  sessionLabel: { fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY },
  sessionMeta: { fontSize: 11, color: TEXT_TERTIARY, marginTop: 1 },
  ptsBadge: {
    backgroundColor: GOLD_DIM, borderWidth: 1, borderColor: GOLD_BORDER,
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  ptsText: { fontSize: 12, fontWeight: '700', color: GOLD },
})
