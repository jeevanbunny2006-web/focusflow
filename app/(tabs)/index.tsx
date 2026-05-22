import React, { useEffect, useState } from 'react'
import { View, ScrollView, StyleSheet, Dimensions, Pressable, Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
  interpolate,
  FadeInUp,
  FadeInDown,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import {
  GOLD, GOLD_GLOW, GOLD_BORDER, GOLD_LIGHT, GOLD_DIM,
  PURPLE, PURPLE_LIGHT, PURPLE_DIM,
  BG, SURFACE, SURFACE2, SURFACE3,
  BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, SUCCESS,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { demoUser, minutesToHM } from '@/lib/mockData'
import { Ionicons } from '@expo/vector-icons'

const { width: SW, height: SH } = Dimensions.get('window')
const RING_SIZE = SW * 0.88
const R = (RING_SIZE / 2) - 34
const CIRC = 2 * Math.PI * R

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

// ─── Animated Counter Component ──────────────────────────────────────────────

function Counter({ target, duration = 2000, delay = 0 }: { target: number; duration?: number; delay?: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let startTimestamp: number | null = null
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp - delay) / duration, 1)
      if (progress > 0) {
        setCount(Math.floor(progress * target))
      }
      if (progress < 1) {
        requestAnimationFrame (step)
      }
    }
    requestAnimationFrame (step)
  }, [target, duration, delay])

  return <Text style={s.scoreValue}>{count}</Text>
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets()

  // ─── Animation Controllers ──────────────────────────────────────────────────
  const ringProgress = useSharedValue(0)
  const heroScale = useSharedValue(0.92)
  const orb1Y = useSharedValue(0)
  const orb2Y = useSharedValue(0)
  const breathe = useSharedValue(1)

  useEffect(() => {
    // 1. Entrance Sequence
    ringProgress.value = withDelay(800, withSpring(0.85, { damping: 14, stiffness: 45 }))
    heroScale.value = withSpring(1, { damping: 15, stiffness: 60 })

    // 2. Breathing Animation for Glow
    breathe.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 2500, easing: Easing.inOut(Easing.sin) })
      ), -1, true
    )

    // 3. Ambient Floating Orbs
    orb1Y.value = withRepeat(
      withSequence(
        withTiming(-80, { duration: 12000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 12000, easing: Easing.inOut(Easing.sin) })
      ), -1, true
    )
    orb2Y.value = withRepeat(
      withSequence(
        withTiming(90, { duration: 15000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 15000, easing: Easing.inOut(Easing.sin) })
      ), -1, true
    )
  }, [])

  // ─── Animated Styles ────────────────────────────────────────────────────────
  const heroHUDStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }]
  }))

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRC * (1 - ringProgress.value)
  }))

  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathe.value }],
    opacity: interpolate(breathe.value, [1, 1.15], [0.3, 0.6])
  }))

  const orb1Style = useAnimatedStyle(() => ({ transform: [{ translateY: orb1Y.value }, { translateX: orb1Y.value * 0.2 }] }))
  const orb2Style = useAnimatedStyle(() => ({ transform: [{ translateY: orb2Y.value }, { translateX: orb2Y.value * -0.3 }] }))

  return (
    <View style={s.root}>
      {/* ─── Ambient Backdrop Layer ─────────────────────────────────────────── */}
      <Animated.View style={[s.orb, s.orb1, orb1Style]} />
      <Animated.View style={[s.orb, s.orb2, orb2Style]} />
      <LinearGradient colors={[BG, 'transparent', BG]} style={StyleSheet.absoluteFillObject} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 10,
          paddingBottom: TAB_BAR_CLEARANCE + 40,
          paddingHorizontal: 22
        }}
      >
        {/* ─── Header Navigation ────────────────────────────────────────────── */}
        <Animated.View entering={FadeInUp.delay(200).duration(800)} style={s.header}>
          <View>
            <Text style={s.greeting}>TUESDAY, OCT 24</Text>
            <Text style={s.userName}>Deep Focus Mode</Text>
          </View>
          <Pressable
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            style={s.profileBtn}
          >
            <BlurView intensity={20} tint="light" style={s.profileBlur}>
              <LinearGradient colors={[GOLD, PURPLE_LIGHT]} style={s.profileGrad}>
                <Text style={s.profileInitials}>{demoUser.initials}</Text>
              </LinearGradient>
            </BlurView>
          </Pressable>
        </Animated.View>

        {/* ─── Central Hero HUD Ring ─────────────────────────────────────────── */}
        <Animated.View style={[s.heroHUD, heroHUDStyle]}>
          <View style={s.ringContainer}>
            {/* Breathing Glow Behind Ring */}
            <Animated.View style={[s.breathingRingGlow, breatheStyle]} />

            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Defs>
                <SvgGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={GOLD_LIGHT} />
                  <Stop offset="0.4" stopColor={GOLD} />
                  <Stop offset="1" stopColor={PURPLE} />
                </SvgGradient>
              </Defs>
              {/* Rail */}
              <Circle
                cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={R}
                stroke="rgba(255,255,255,0.03)"
                strokeWidth={22}
                fill="none"
              />
              {/* Active Arc */}
              <AnimatedCircle
                cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={R}
                stroke="url(#ringGrad)"
                strokeWidth={22}
                fill="none"
                strokeDasharray={`${CIRC}`}
                animatedProps={ringProps}
                strokeLinecap="round"
                transform={`rotate(-90, ${RING_SIZE / 2}, ${RING_SIZE / 2})`}
              />
            </Svg>

            {/* Inner Dashboard Core */}
            <View style={s.hudCore}>
              <Text style={s.scoreLabel}>FOCUS VITALITY</Text>
              <Counter target={85} delay={800} />
              <View style={s.peakStatus}>
                <View style={s.dotIndicator} />
                <Text style={s.peakText}>OPTIMAL FLOW</Text>
              </View>
            </View>
          </View>

          {/* HUD Metrics Horizontal HUD */}
          <Animated.View entering={FadeInDown.delay(1000).springify()} style={s.metricsHUDContainer}>
            <BlurView intensity={Platform.OS === 'ios' ? 25 : 100} tint="dark" style={s.metricsBlur}>
              <View style={s.metricItem}>
                <Text style={s.metricVal}>48<Text style={s.metricUnit}>m</Text></Text>
                <Text style={s.metricLbl}>SAVED</Text>
              </View>
              <View style={s.metricDiv} />
              <View style={s.metricItem}>
                <Text style={s.metricVal}>{demoUser.currentStreak}<Text style={s.metricUnit}>d</Text></Text>
                <Text style={s.metricLbl}>STREAK</Text>
              </View>
              <View style={s.metricDiv} />
              <View style={s.metricItem}>
                <Text style={s.metricVal}>1.4<Text style={s.metricUnit}>h</Text></Text>
                <Text style={s.metricLbl}>FOCUS</Text>
              </View>
            </BlurView>
          </Animated.View>
        </Animated.View>

        {/* ─── Staggered Layered Cards ─────────────────────────────────────────── */}

        {/* Quote Layer */}
        <Animated.View entering={FadeInDown.delay(1200).duration(800)} style={s.quoteWrap}>
          <Text style={s.quoteText}>
            "The successful warrior is the average man, with <Text style={{ color: GOLD, fontWeight: '800' }}>laser-like focus</Text>."
          </Text>
          <View style={s.quoteDivider} />
        </Animated.View>

        {/* Daily Goal Glass Card */}
        <Animated.View entering={FadeInDown.delay(1400).duration(800)}>
          <Card gold flush style={s.glassCard}>
            <BlurView intensity={20} tint="dark" style={s.glassCardInner}>
              <View style={s.cardHead}>
                <View>
                  <Text style={s.cardTitle}>Daily Threshold</Text>
                  <Text style={s.cardSub}>3h Balanced Limit</Text>
                </View>
                <View style={s.xpBadge}>
                  <Text style={s.xpText}>+120 XP</Text>
                </View>
              </View>

              <View style={s.trackOuter}>
                <LinearGradient
                  colors={[GOLD, PURPLE]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[s.trackFill, { width: '71%' }]}
                />
              </View>

              <View style={s.cardFoot}>
                <Text style={s.footText}>2h 12m used</Text>
                <Text style={[s.footText, { color: GOLD }]}>48m until safety</Text>
              </View>
            </BlurView>
          </Card>
        </Animated.View>

        {/* Mini Stats Grid */}
        <View style={s.dualRow}>
          <Animated.View entering={FadeInDown.delay(1600).duration(800)} style={{ flex: 1 }}>
            <Card style={s.statBox}>
              <View style={s.miniIcon}>
                <Ionicons name="flash" size={16} color={GOLD} />
              </View>
              <Text style={s.statValSmall}>12/15</Text>
              <Text style={s.statLblSmall}>SESSIONS</Text>
            </Card>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(1700).duration(800)} style={{ flex: 1 }}>
            <Card style={s.statBox}>
              <View style={[s.miniIcon, { backgroundColor: PURPLE_DIM }]}>
                <Ionicons name="trophy" size={16} color={PURPLE_LIGHT} />
              </View>
              <Text style={s.statValSmall}>Lv. 4</Text>
              <Text style={s.statLblSmall}>DEDICATED</Text>
            </Card>
          </Animated.View>
        </View>

      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  // Ambient Elements
  orb: { position: 'absolute', borderRadius: 999, opacity: 0.12 },
  orb1: { width: 500, height: 500, backgroundColor: PURPLE, top: -100, left: -200 },
  orb2: { width: 450, height: 450, backgroundColor: GOLD, bottom: 50, right: -150 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  greeting: { fontSize: 10, fontWeight: '800', color: TEXT_TERTIARY, letterSpacing: 3 },
  userName: { fontSize: 26, fontWeight: '900', color: TEXT_PRIMARY, letterSpacing: -0.8, marginTop: 4 },
  profileBtn: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', padding: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  profileBlur: { flex: 1, borderRadius: 23, padding: 2 },
  profileGrad: { flex: 1, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { fontSize: 16, fontWeight: '900', color: '#fff' },

  // Hero HUD
  heroHUD: { alignItems: 'center', marginBottom: 48 },
  ringContainer: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
  breathingRingGlow: { position: 'absolute', width: RING_SIZE * 0.72, height: RING_SIZE * 0.72, borderRadius: RING_SIZE, backgroundColor: GOLD, filter: Platform.OS === 'ios' ? 'blur(40px)' : [] },
  hudCore: { position: 'absolute', alignItems: 'center' },
  scoreLabel: { fontSize: 12, fontWeight: '800', color: TEXT_TERTIARY, letterSpacing: 4 },
  scoreValue: { fontSize: 136, fontWeight: '900', color: TEXT_PRIMARY, letterSpacing: -10, marginTop: -15, lineHeight: 140 },
  peakStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -15, backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  dotIndicator: { width: 6, height: 6, borderRadius: 3, backgroundColor: SUCCESS },
  peakText: { fontSize: 11, fontWeight: '900', color: TEXT_PRIMARY, letterSpacing: 1.5 },

  metricsHUDContainer: { position: 'absolute', bottom: -28, width: '100%', alignItems: 'center' },
  metricsBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingVertical: 24,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.01)',
  },
  metricItem: { alignItems: 'center' },
  metricVal: { fontSize: 24, fontWeight: '900', color: TEXT_PRIMARY, letterSpacing: -0.5 },
  metricUnit: { fontSize: 14, color: TEXT_TERTIARY, fontWeight: '700' },
  metricLbl: { fontSize: 8, fontWeight: '900', color: TEXT_TERTIARY, letterSpacing: 2, marginTop: 4 },
  metricDiv: { width: 1, height: 32, backgroundColor: BORDER, marginHorizontal: 30 },

  // Motivation
  quoteWrap: { alignItems: 'center', marginTop: 12, marginBottom: 32 },
  quoteText: { fontSize: 18, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 28, fontStyle: 'italic', fontWeight: '500', paddingHorizontal: 10 },
  quoteDivider: { width: 40, height: 2, backgroundColor: GOLD_DIM, marginTop: 20, borderRadius: 1 },

  // Card Content
  glassCard: { overflow: 'hidden', backgroundColor: 'transparent', borderColor: 'rgba(200,169,107,0.22)' },
  glassCardInner: { padding: 24, gap: 24 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 18, fontWeight: '800', color: TEXT_PRIMARY },
  cardSub: { fontSize: 13, color: TEXT_TERTIARY, marginTop: 4 },
  xpBadge: { backgroundColor: 'rgba(200,169,107,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: GOLD_BORDER },
  xpText: { fontSize: 12, fontWeight: '900', color: GOLD },

  trackOuter: { height: 14, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 7, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 7 },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  footText: { fontSize: 13, color: TEXT_SECONDARY, fontWeight: '700' },

  dualRow: { flexDirection: 'row', gap: 14, marginTop: 20 },
  statBox: { flex: 1, alignItems: 'center', gap: 12, paddingVertical: 28 },
  miniIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: GOLD_DIM, alignItems: 'center', justifyContent: 'center' },
  statValSmall: { fontSize: 28, fontWeight: '900', color: TEXT_PRIMARY, letterSpacing: -0.5 },
  statLblSmall: { fontSize: 10, fontWeight: '800', color: TEXT_TERTIARY, letterSpacing: 2 },
})
