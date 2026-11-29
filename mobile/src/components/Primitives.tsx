import React from 'react'
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import { colors, radius, spacing } from '../theme'

type IconName = React.ComponentProps<typeof Feather>['name']

export function Eyebrow({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.eyebrow, style]}>
      <View style={styles.eyebrowDot} />
      <Text style={styles.eyebrowText}>{children}</Text>
    </View>
  )
}

export function SectionHeading({
  title,
  action,
  onAction,
  rtl,
}: {
  title: string
  action?: string
  onAction?: () => void
  rtl?: boolean
}) {
  return (
    <View style={[styles.sectionHeading, rtl && styles.rtl]}>
      <Text style={[styles.sectionTitle, rtl && styles.textRight]}>{title}</Text>
      {action && onAction ? (
        <TouchableOpacity onPress={onAction} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.action}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

export function AppButton({
  title,
  onPress,
  icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: {
  title: string
  onPress: () => void
  icon?: IconName
  variant?: 'primary' | 'secondary' | 'quiet'
  loading?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  const muted = variant !== 'primary'
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.82}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        variant === 'primary' ? styles.primaryButton : variant === 'secondary' ? styles.secondaryButton : styles.quietButton,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={muted ? colors.primaryLight : colors.white} /> : null}
      {icon && !loading ? <Feather name={icon} size={16} color={muted ? colors.primaryLight : colors.white} /> : null}
      <Text style={[styles.buttonText, muted && styles.secondaryButtonText]}>{title}</Text>
    </TouchableOpacity>
  )
}

export function FormField({
  label,
  icon,
  inputStyle,
  wrapperStyle,
  ...props
}: TextInputProps & {
  label: string
  icon?: IconName
  inputStyle?: StyleProp<TextStyle>
  wrapperStyle?: StyleProp<ViewStyle>
}) {
  return (
    <View style={[styles.fieldWrap, wrapperStyle]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputShell, props.multiline && styles.multilineShell]}>
        {icon ? <Feather name={icon} size={16} color={colors.textMuted} style={styles.fieldIcon} /> : null}
        <TextInput
          {...props}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primaryLight}
          style={[styles.input, props.multiline && styles.multilineInput, inputStyle]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  eyebrow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8, marginBottom: spacing.md },
  eyebrowDot: { width: 7, height: 7, borderRadius: radius.pill, backgroundColor: colors.primaryLight },
  eyebrowText: { color: colors.primaryLight, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  action: { color: colors.primaryLight, fontSize: 12, fontWeight: '700' },
  button: { minHeight: 48, borderRadius: radius.md, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  primaryButton: { backgroundColor: colors.primary },
  secondaryButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  quietButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  secondaryButtonText: { color: colors.primaryLight },
  fieldWrap: { gap: 8 },
  fieldLabel: { color: colors.textDim, fontSize: 12, fontWeight: '700' },
  inputShell: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  multilineShell: { alignItems: 'flex-start', paddingTop: 12 },
  fieldIcon: { marginTop: 1 },
  input: { flex: 1, minWidth: 0, color: colors.text, fontSize: 14, paddingVertical: 11 },
  multilineInput: { minHeight: 110, textAlignVertical: 'top', paddingTop: 0 },
  rtl: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right', writingDirection: 'rtl' },
})
