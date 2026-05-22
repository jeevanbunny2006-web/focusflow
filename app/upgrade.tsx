/**
 * Upgrade / paywall screen — FocusFlow Premium.
 */
import { useEffect, useRef, useState } from 'react'
import {
  View, Pressable, ScrollView, StyleSheet, ActivityIndicator,
  Linking, Platform, AppState, AppStateStatus,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { AlertModal } from '@/components/ui/AppModal'
import { useSubscription } from '@/contexts/SubscriptionContext'
import { PurchasesPackage } from 'react-native-purchases'
import Purchases from 'react-native-purchases'
import { track } from '@/lib/analytics'
import { adjustBrightness } from '@/lib/utils'
import * as Haptics from 'expo-haptics'
import { ACCENT, ACCENT_DIM, ACCENT_BORDER, BG, SURFACE, BORDER, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme'

const PRO_FEATURES = [
  { icon: 'shield-half-outline',    label: 'Strict Mode: No-bypass app blocking' },
  { icon: 'flash-outline',          label: '2x Point Multiplier for all sessions' },
  { icon: 'layers-outline',         label: 'Custom Blocklists & Categories' },
  { icon: 'analytics-outline',      label: 'Deep Insights & Habit Trends' },
  { icon: 'infinite-outline',       label: 'Unlimited Focus Sessions' },
]

function FeatureItem({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={s.featureItem}>
      <View style={[s.featureIcon, { backgroundColor: ACCENT_DIM }]}>
        <Ionicons name={icon as any} size={14} color={ACCENT} />
      </View>
      <Text style={s.featureText}>{label}</Text>
    </View>
  )
}

function PackageCard({
  pkg, isSelected, onSelect, savingsPct,
}: {
  pkg: PurchasesPackage; isSelected: boolean; onSelect: () => void; savingsPct: number | null
}) {
  const product  = pkg.product
  const isYearly = pkg.packageType === 'ANNUAL' || pkg.identifier.toLowerCase().includes('year')
  const priceStr = product.priceString ?? ''

  let perMonthStr: string | null = null
  if (isYearly && product.price) {
    const perMonth = product.price / 12
    perMonthStr = new Intl.NumberFormat(undefined, {
      style: 'currency', currency: product.currencyCode ?? 'USD', maximumFractionDigits: 2,
    }).format(perMonth) + '/mo'
  }

  return (
    <Pressable
      onPress={onSelect}
      style={[
        s.packageCard,
        isSelected && [s.packageCardSelected, { borderColor: ACCENT_BORDER }],
      ]}
    >
      {isYearly && savingsPct && (
        <View style={[s.bestValueBadge, { backgroundColor: ACCENT_DIM }]}>
          <Text style={[s.bestValueText, { color: ACCENT }]}>
            Save {savingsPct}%
          </Text>
        </View>
      )}
      <View style={s.packageRow}>
        <View style={[s.radio, isSelected && { borderColor: ACCENT }]}>
          {isSelected && <View style={[s.radioInner, { backgroundColor: ACCENT }]} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.packageLabel}>{isYearly ? 'Yearly Access' : 'Monthly Access'}</Text>
          {isYearly && perMonthStr && (
            <Text style={s.packageNote}>{perMonthStr} · billed annually</Text>
          )}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={s.packagePrice}>{priceStr}</Text>
          <Text style={s.packagePer}>{isYearly ? '/ year' : '/ month'}</Text>
        </View>
      </View>
    </Pressable>
  )
}

export default function UpgradeScreen() {
  const insets = useSafeAreaInsets()
  const { isPremium, isLoading, offerings, purchase, restore, refresh, customerInfo } = useSubscription()

  const [selectedPkg,       setSelectedPkg]       = useState<PurchasesPackage | null>(null)
  const [purchasing,        setPurchasing]         = useState(false)
  const [restoring,         setRestoring]          = useState(false)
  const [waitingForRedeem,  setWaitingForRedeem]   = useState(false)
  const waitingRef = useRef(false)
  const [modal, setModal] = useState<{ title: string; message: string } | null>(null)

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (next: AppStateStatus) => {
      if (next === 'active' && waitingRef.current) {
        waitingRef.current = false
        setWaitingForRedeem(false)
        const result = await restore()
        if (result.success) await refresh()
      }
    })
    return () => sub.remove()
  }, [restore, refresh])

  useEffect(() => {
    track('upgrade_page_viewed')
  }, [])

  const packages = offerings?.current?.availablePackages ?? []

  const defaultPkg = selectedPkg
    ?? packages.find(p => p.packageType === 'ANNUAL' || p.identifier.toLowerCase().includes('year'))
    ?? packages[0]
    ?? null

  const monthlyPkg = packages.find(p => p.packageType !== 'ANNUAL' && !p.identifier.toLowerCase().includes('year'))
  const yearlyPkg  = packages.find(p => p.packageType === 'ANNUAL' || p.identifier.toLowerCase().includes('year'))
  const savingsPct = (() => {
    const monthly = monthlyPkg?.product.price
    const yearly  = yearlyPkg?.product.price
    if (!monthly || !yearly || monthly <= 0) return null
    return Math.round((1 - yearly / (monthly * 12)) * 100)
  })()

  async function handlePurchase() {
    if (!defaultPkg || purchasing) return
    track('upgrade_cta_tapped', { package: defaultPkg.identifier })
    setPurchasing(true)
    try {
      const result = await purchase(defaultPkg)
      if (result.success) {
        track('purchase_success', { package: defaultPkg.identifier })
        await refresh()
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        router.back()
      } else if (!result.cancelled) {
        setModal({ title: 'Purchase failed', message: result.error ?? 'Something went wrong. Please try again.' })
      }
    } finally {
      setPurchasing(false)
    }
  }

  async function handleRestore() {
    if (restoring) return
    track('restore_purchases_tapped')
    setRestoring(true)
    try {
      const result = await restore()
      if (result.success) {
        await refresh()
        if (isPremium) {
          setModal({ title: 'Purchases restored', message: 'Your subscription has been restored.' })
        } else {
          setModal({ title: 'Nothing to restore', message: 'No active subscription found for this account.' })
        }
      } else {
        setModal({ title: 'Restore failed', message: result.error ?? 'Something went wrong. Please try again.' })
      }
    } finally {
      setRestoring(false)
    }
  }

  async function handleRedeemCode() {
    track('redeem_code_tapped')
    if (Platform.OS === 'ios') {
      try { await Purchases.presentCodeRedemptionSheet() }
      catch { Linking.openURL('https://apps.apple.com/redeem') }
    } else {
      waitingRef.current = true
      setWaitingForRedeem(true)
      const canUseMarket = await Linking.canOpenURL('market://redeem')
      Linking.openURL(canUseMarket ? 'market://redeem' : 'https://play.google.com/redeem')
    }
  }

  const expiryMs  = customerInfo?.entitlements.active['premium']?.expirationDate
  const expiryDate = expiryMs
    ? new Date(expiryMs).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
    : null
  const willRenew = customerInfo?.entitlements.active['premium']?.willRenew ?? false

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={12}>
        <Ionicons name="close" size={24} color="rgba(255,255,255,0.4)" />
      </Pressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 48 }]}
      >
        <View style={s.header}>
          <View style={[s.sparkleWrap, { backgroundColor: ACCENT_DIM }]}>
            <Ionicons name="sparkles" size={24} color={ACCENT} />
          </View>
          <Text style={[s.eyebrow, { color: ACCENT }]}>GO PREMIUM</Text>
          <Text style={s.title}>Master Your Focus</Text>
          <Text style={s.subtitle}>Reclaim hours of your day with advanced tools and doubled rewards.</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator color="rgba(255,255,255,0.3)" style={{ marginVertical: 48 }} />
        ) : isPremium ? (
          <View style={[s.proActiveCard, { borderColor: ACCENT_BORDER }]}>
            <View style={s.proActiveTop}>
              <LinearGradient colors={[ACCENT, adjustBrightness(ACCENT, -30)]} style={s.proBadge}>
                <Ionicons name="checkmark" size={14} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={s.proActiveTitle}>FocusFlow Premium Active</Text>
                {expiryDate && (
                  <Text style={s.proActiveSub}>
                    {willRenew ? `Next billing: ${expiryDate}` : `Expires ${expiryDate}`}
                  </Text>
                )}
              </View>
            </View>
            <View style={s.featureGrid}>
              {PRO_FEATURES.map((f) => <FeatureItem key={f.label} icon={f.icon} label={f.label} />)}
            </View>
            <Pressable
              onPress={() => Linking.openURL(
                Platform.OS === 'ios'
                  ? 'https://apps.apple.com/account/subscriptions'
                  : 'https://play.google.com/store/account/subscriptions'
              )}
              style={s.manageBtn}
            >
              <Text style={s.manageBtnText}>Manage Subscription →</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={[s.proCard, { borderColor: ACCENT_BORDER }]}>
              <LinearGradient
                colors={[`${ACCENT}30`, `${ACCENT}05`, 'transparent']}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={s.proCardInner}>
                <View style={[s.proPill, { backgroundColor: ACCENT }]}>
                  <Text style={s.proPillText}>PREMIUM FEATURES</Text>
                </View>
                <View style={s.featureGrid}>
                  {PRO_FEATURES.map((f) => <FeatureItem key={f.label} icon={f.icon} label={f.label} />)}
                </View>
              </View>
            </View>

            {packages.length > 0 ? (
              <View style={s.packages}>
                {packages.map((pkg) => (
                  <PackageCard
                    key={pkg.identifier}
                    pkg={pkg}
                    isSelected={(selectedPkg ?? defaultPkg)?.identifier === pkg.identifier}
                    onSelect={() => setSelectedPkg(pkg)}
                    savingsPct={savingsPct}
                  />
                ))}
              </View>
            ) : (
              <View style={s.unavailable}>
                <Text style={{ color: TEXT_TERTIARY, fontSize: 13, textAlign: 'center' }}>
                  Premium plans currently unavailable.
                </Text>
              </View>
            )}

            {packages.length > 0 && (
              <View style={[s.ctaGlow, { shadowColor: ACCENT }]}>
                <Pressable onPress={handlePurchase} disabled={purchasing || !defaultPkg} style={s.ctaWrap}>
                  <LinearGradient
                    colors={purchasing ? [`${ACCENT}66`, `${ACCENT}44`] : [ACCENT, adjustBrightness(ACCENT, -30)]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={s.cta}
                  >
                    {purchasing ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Text style={s.ctaText}>Start Focused Journey</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            <View style={s.freeRow}>
              <View>
                <Text style={s.freeTierText}>Current: FocusFlow Free</Text>
                <Text style={s.freeDescText}>Standard app blocking & rewards</Text>
              </View>
              <View style={s.freeBadge}>
                <Ionicons name="checkmark-circle" size={14} color={TEXT_TERTIARY} />
              </View>
            </View>

            <View style={s.footerLinks}>
              <Pressable onPress={handleRestore} disabled={restoring || waitingForRedeem}>
                {restoring
                  ? <ActivityIndicator size="small" color="rgba(255,255,255,0.3)" />
                  : <Text style={s.footerLink}>Restore purchases</Text>
                }
              </Pressable>
              <Text style={s.footerDot}>·</Text>
              <Pressable onPress={handleRedeemCode} disabled={restoring || waitingForRedeem}>
                <Text style={s.footerLink}>Redeem code</Text>
              </Pressable>
            </View>

            <Text style={s.legal}>
              Recurring billing. Cancel anytime. Terms & Privacy apply.
            </Text>
          </>
        )}
      </ScrollView>

      <AlertModal
        visible={!!modal}
        title={modal?.title ?? ''}
        message={modal?.message}
        buttons={[{ text: 'OK', onPress: () => setModal(null) }]}
        onDismiss={() => setModal(null)}
      />
    </View>
  )
}

const RADIUS = 24
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  backBtn:   { padding: 20, alignSelf: 'flex-end' },
  scroll:    { paddingHorizontal: 20 },

  header:     { paddingTop: 0, paddingBottom: 24, gap: 8, alignItems: 'center' },
  sparkleWrap:{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  eyebrow:    { fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  title:      { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: -1, textAlign: 'center' },
  subtitle:   { color: TEXT_SECONDARY, fontSize: 15, textAlign: 'center', lineHeight: 22, maxWidth: 300 },

  proActiveCard: {
    borderRadius: RADIUS, borderWidth: 1,
    backgroundColor: 'rgba(0,208,132,0.06)', padding: 24, gap: 20,
  },
  proActiveTop:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  proBadge:      { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  proActiveTitle:{ color: '#fff', fontSize: 17, fontWeight: '700' },
  proActiveSub:  { color: TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
  manageBtn:     { alignItems: 'center', paddingTop: 8 },
  manageBtnText: { color: TEXT_TERTIARY, fontSize: 13, textDecorationLine: 'underline' },

  proCard:      { borderRadius: RADIUS, padding: 1.5, overflow: 'hidden', marginBottom: 20, borderWidth: 1 },
  proCardInner: { backgroundColor: SURFACE, borderRadius: RADIUS - 1.5, padding: 24 },
  proPill:      { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start', marginBottom: 20 },
  proPillText:  { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },

  featureGrid:  { gap: 14 },
  featureItem:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon:  { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featureText:  { color: TEXT_PRIMARY, fontSize: 15, flex: 1, fontWeight: '500' },

  packages:     { gap: 12, marginBottom: 20 },
  packageCard:  { borderRadius: 20, borderWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(255,255,255,0.02)', padding: 18, overflow: 'hidden' },
  packageCardSelected: { backgroundColor: 'rgba(0,208,132,0.08)' },
  bestValueBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 12, backgroundColor: 'rgba(0,208,132,0.15)' },
  bestValueText:  { fontSize: 11, fontWeight: '800', letterSpacing: 0.5, color: ACCENT },
  packageRow:   { flexDirection: 'row', alignItems: 'center', gap: 14 },
  radio:        { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  radioInner:   { width: 10, height: 10, borderRadius: 5 },
  packageLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
  packageNote:  { color: TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
  packagePrice: { color: '#fff', fontSize: 19, fontWeight: '800' },
  packagePer:   { color: TEXT_TERTIARY, fontSize: 12, textAlign: 'right' },

  unavailable: { borderRadius: 16, borderWidth: 1, borderColor: BORDER, padding: 24, alignItems: 'center', marginBottom: 20 },

  ctaGlow:  { borderRadius: 20, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10, marginBottom: 16 },
  ctaWrap:  { borderRadius: 20, overflow: 'hidden' },
  cta:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60 },
  ctaText:  { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: -0.2 },

  freeRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 16, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 18, paddingVertical: 16, marginBottom: 24 },
  freeTierText: { color: TEXT_SECONDARY, fontSize: 14, fontWeight: '700' },
  freeDescText: { color: TEXT_TERTIARY,  fontSize: 12, marginTop: 2 },
  freeBadge:    { padding: 4 },

  footerLinks:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 16 },
  footerLink:   { color: TEXT_TERTIARY, fontSize: 14, textDecorationLine: 'underline', fontWeight: '500' },
  footerDot:    { color: 'rgba(255,255,255,0.15)', fontSize: 14 },

  legal: { color: 'rgba(255,255,255,0.15)', fontSize: 12, textAlign: 'center', lineHeight: 18 },
})
