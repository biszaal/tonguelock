import { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { playFrame, scaledFont, stageInsets } from '@/ui/layout';
import { useLayout } from '@/ui/useLayout';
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
  const layout = useLayout();
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={styles.fill}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.centre}>
        <View style={[styles.column, { maxWidth: layout.maxWidth }]}>
          {body}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

/**
 * Play screens that may be filmed. In Filming mode the frame letterboxes to
 * 9:16 and key controls sit below the top 8%, above the bottom 20%, and clear
 * of the right 15%. Outside Filming mode only the device safe area applies.
 */
export function RecordedStage({ filming, children }: { filming: boolean; children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const frame = playFrame(width, height, filming);
  const pad = stageInsets(frame.width, frame.height, filming);
  return (
    <View style={styles.screen}>
      <View style={styles.stage}>
        <View
          style={{
            width: frame.width,
            height: frame.height,
            paddingTop: Math.max(pad.top, insets.top),
            paddingBottom: Math.max(pad.bottom, insets.bottom),
            paddingRight: Math.max(pad.right, insets.right),
            paddingLeft: Math.max(pad.left, insets.left),
          }}
        >
          {children}
        </View>
      </View>
    </View>
  );
}

export function Columns({ children }: { children: ReactNode }) {
  const { twoColumns } = useLayout();
  return <View style={[styles.columns, twoColumns && styles.columnsWide]}>{children}</View>;
}

export function Column({ children }: { children: ReactNode }) {
  return <View style={styles.columnGrow}>{children}</View>;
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
  const { control, scale } = useLayout();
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
        { minHeight: control },
        toneStyle[tone],
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonLabel, toneText[tone], { fontSize: Math.round(22 * scale) }]} maxFontSizeMultiplier={1.6}>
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
  const { control, scale } = useLayout();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, { minHeight: control }, selected && styles.chipOn]}
    >
      <Text
        style={[styles.chipLabel, selected && styles.chipLabelOn, { fontSize: Math.round(16 * scale) }]}
        maxFontSizeMultiplier={1.4}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const { size } = useLayout();
  return (
    <Text
      accessibilityRole="header"
      style={[styles.title, { fontSize: scaledFont(36, size) }]}
      maxFontSizeMultiplier={1.6}
    >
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
  centre: { flex: 1, alignItems: 'center' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  column: { flex: 1, width: '100%' },
  columns: { gap: space.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  columnGrow: { flex: 1, width: '100%', gap: space.md },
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
    justifyContent: 'center',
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
