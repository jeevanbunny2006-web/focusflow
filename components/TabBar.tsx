import React, { useEffect } from 'react'
import { View, Pressable, StyleSheet, Platform } from 'react-native'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  interpolateColor, Easing,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BlurView } from 'expo-blur'
import { TAB_ACTIVE, TAB_INACTIVE, TAB_HEIGHT, BG, GOLD, GOLD_DIM, GOLD_BORDER } from '@/lib/theme'
import { Text } from '@/components/ui/Text'

const ICON_SIZE = 22
export const TAB_BAR_HEIGHT = TAB_HEIGHT
export const TAB_BAR_CLEARANCE = TAB_HEIGHT + 8

function TabItem({
  label, isActive, onPress, icon,
}: {
  label: string; isActive: boolean; onPress: () => void; icon?: React.ReactNode
}) {
  const scale      = useSharedValue(1)
  const pillW      = useSharedValue(isActive ? 1 : 0)
  const pillO      = useSharedValue(isActive ? 1 : 0)

  useEffect(() => {
    pillW.value = withSpring(isActive ? 1 : 0, { damping: 16, stiffness: 200 })
    pillO.value = withTiming(isActive ? 1 : 0, { duration: 180 })
  }, [isActive])

  const pillStyle = useAnimatedStyle(() => ({
    width:   pillW.value * 48,
    opacity: pillO.value,
  }))

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Pressable
      style={s.tab}
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.88, { damping: 10, stiffness: 300 }) }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }) }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <Animated.View style={[s.tabInner, containerStyle]}>
        {/* Gold pill highlight behind icon when active */}
        <Animated.View style={[s.activePill, pillStyle]} />
        <View style={s.iconWrap}>
          {icon}
        </View>
        <Text style={[s.label, isActive && s.labelActive]} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  )
}

export default function TabBar({ state, navigation, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()

  function handlePress(name: string, key: string, i: number) {
    if (state.index === i) return
    const ev = navigation.emit({ type: 'tabPress', target: key, canPreventDefault: true })
    if (!ev.defaultPrevented) navigation.navigate(name as never)
  }

  const tabs = (
    <View style={s.bar}>
      {state.routes.map((route, i) => {
        const { options } = descriptors[route.key]
        const isActive = state.index === i
        const label = typeof options.tabBarLabel === 'string'
          ? options.tabBarLabel : (options.title ?? route.name)
        const icon = options.tabBarIcon?.({
          color: isActive ? TAB_ACTIVE : TAB_INACTIVE,
          size: ICON_SIZE,
          focused: isActive,
        })
        return (
          <TabItem
            key={route.key}
            label={label}
            isActive={isActive}
            icon={icon}
            onPress={() => handlePress(route.name, route.key, i)}
          />
        )
      })}
    </View>
  )

  if (Platform.OS === 'ios') {
    return (
      <View style={s.wrapper}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={s.overlay} />
        {tabs}
        {insets.bottom > 0 && <View style={{ height: insets.bottom }} />}
      </View>
    )
  }

  return (
    <View style={[s.wrapper, s.wrapperAndroid]}>
      {tabs}
      {insets.bottom > 0 && <View style={{ height: insets.bottom, backgroundColor: BG }} />}
    </View>
  )
}

const s = StyleSheet.create({
  wrapper: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    borderTopWidth: 1, borderTopColor: 'rgba(200,169,107,0.15)',
    shadowColor: '#C8A96B', shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 24,
  },
  wrapperAndroid: { backgroundColor: '#090910' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(6,6,8,0.88)' },
  bar: { flexDirection: 'row', height: TAB_HEIGHT, alignItems: 'center' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabInner: { alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 4 },
  activePill: {
    position: 'absolute',
    height: 34, backgroundColor: GOLD_DIM,
    borderRadius: 99,
    borderWidth: 1, borderColor: GOLD_BORDER,
  },
  iconWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, color: TAB_INACTIVE, fontWeight: '500', letterSpacing: 0.1 },
  labelActive: { color: TAB_ACTIVE, fontWeight: '700' },
})
