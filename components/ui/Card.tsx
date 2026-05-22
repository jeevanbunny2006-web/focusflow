import { View, StyleSheet, type ViewProps } from 'react-native'
import { SURFACE, BORDER, GOLD_BORDER } from '@/lib/theme'

interface CardProps extends ViewProps {
  compact?: boolean
  gold?: boolean      // enables gold border glow for hero cards
  flush?: boolean     // zero padding
}

export function Card({ compact, gold, flush, style, children, ...rest }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        compact && styles.compact,
        !compact && !flush && styles.normal,
        flush && styles.flush,
        gold && styles.goldCard,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: SURFACE,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  normal:   { padding: 18 },
  compact:  { padding: 10 },
  flush:    { padding: 0 },
  goldCard: {
    borderColor: GOLD_BORDER,
    shadowColor: '#C8A96B',
    shadowOpacity: 0.18,
    shadowRadius: 16,
  },
})
