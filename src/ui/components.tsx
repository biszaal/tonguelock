import { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '@/ui/theme';

export function Screen({
  children,
  footer,
  scroll = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

type Tone = 'accent' | 'good' | 'bad' | 'quiet';

export function Button({
  label,
  onPress,
  tone = 'accent',
  disabled,
  hint,
}: {
  label: string;
  onPress: PressableProps['onPress'];
  tone?: Tone;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        toneStyle[tone],
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonLabel, toneText[tone]]} maxFontSizeMultiplier={1.6}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <Text style={[styles.chipLabel, selected && styles.chipLabelOn]} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={1.6}>
      {children}
    </Text>
  );
}

export function Body({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.body} maxFontSizeMultiplier={1.8}>
      {children}
    </Text>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.muted} maxFontSizeMultiplier={1.8}>
      {children}
    </Text>
  );
}

export function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        placeholderTextColor={colors.mutedInk}
        maxLength={18}
        autoCorrect={false}
      />
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const toneStyle = StyleSheet.create({
  accent: { backgroundColor: colors.accent },
  good: { backgroundColor: colors.good },
  bad: { backgroundColor: colors.bad },
  quiet: { backgroundColor: colors.groundRaised },
});

const toneText = StyleSheet.create({
  accent: { color: colors.accentInk },
  good: { color: colors.goodInk },
  bad: { color: colors.badInk },
  quiet: { color: colors.card },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  scroll: { padding: space.lg, gap: space.md, paddingBottom: space.xl },
  fill: { flex: 1, padding: space.lg, gap: space.md },
  footer: { padding: space.lg, paddingTop: space.sm, gap: space.sm },
  button: {
    minHeight: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  buttonLabel: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.4 },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.groundRaised,
  },
  chipOn: { backgroundColor: colors.card },
  chipLabel: { color: colors.card, fontSize: 16, fontWeight: '700' },
  chipLabelOn: { color: colors.ink },
  title: { color: colors.card, fontSize: 36, fontWeight: '800', letterSpacing: -0.5 },
  body: { color: colors.card, fontSize: 18, lineHeight: 26 },
  muted: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  field: { gap: 6 },
  fieldLabel: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: colors.groundRaised,
    color: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 28,
    padding: space.lg,
  },
});
