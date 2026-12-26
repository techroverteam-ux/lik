import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Platform,
  Animated,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radii, font, shadow } from '../theme/theme';

// Primary filled button (maroon) — used for main CTAs throughout.
// Radius matches the artifact's actual CTA shape: a 20px rounded rectangle,
// not a fully-rounded pill (pills in the artifact are reserved for small
// icon/toggle controls, not buttons).
export function PrimaryButton({ title, onPress, disabled, style, children }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.primaryBtn,
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      {children ? children : <Text style={styles.primaryBtnText}>{title}</Text>}
    </TouchableOpacity>
  );
}

// Outlined button (used for secondary actions like "Sign in" / "Wait until tomorrow")
export function SecondaryButton({ title, onPress, style, textStyle }) {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={[styles.secondaryBtn, style]}>
      <Text style={[styles.secondaryBtnText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

// Dark/near-black button (admin "Ban" action, or dark CTAs)
export function DarkButton({ title, onPress, style }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.darkBtn, style]}>
      <Text style={styles.darkBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function ScreenHeader({ onBack, step, total, right, title }) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.backCircle}>
          <Ionicons name="chevron-back" size={16} color={colors.ink} />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 32 }} />
      )}
      {step && total ? (
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(step / total) * 100}%` }]} />
        </View>
      ) : title ? (
        <Text style={styles.headerTitle}>{title}</Text>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      {step && total ? (
        <Text style={styles.stepLabel}>{step}/{total}</Text>
      ) : right ? (
        right
      ) : (
        <View style={{ width: 32 }} />
      )}
    </View>
  );
}

// Prototype detail-page header (Invite, Kundli, Family, Plan, Help, Safety):
// a 34×34 #FBE6E4 circle with "‹" (15px/800), then a left-aligned H1 14px
// below it (800, letter-spacing -.03em) and optional 9px-gap sub-copy
// (#7E666B, line-height 1.55). Content padding (24px sides) is the screen's.
export function PageBack({ onPress, bg, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      style={[styles.pageBack, bg && { backgroundColor: bg }, style]}
    >
      <Text style={styles.pageBackGlyph} maxFontSizeMultiplier={1}>‹</Text>
    </TouchableOpacity>
  );
}

export function PageTitle({ title, size = 26, sub, subSize = 13.5, style }) {
  return (
    <>
      <Text style={[styles.pageTitle, { fontSize: size, letterSpacing: -0.03 * size }, style]}>{title}</Text>
      {sub ? (
        <Text style={[styles.pageSub, { fontSize: subSize, lineHeight: Math.round(subSize * 1.55) }]}>{sub}</Text>
      ) : null}
    </>
  );
}

// variant "soft" = the prototype's sel() choice button (Basics gender,
// Prefs community): selected keeps ink text on #FDEFEC with a maroon
// 1.8px border instead of a solid maroon fill.
export function Chip({ label, selected, onPress, style, textStyle, variant }) {
  const soft = variant === 'soft';
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.chip,
        soft && styles.chipSoft,
        selected && (soft ? styles.chipSoftSelected : styles.chipSelected),
        style,
      ]}
    >
      <Text style={[styles.chipText, soft && { color: colors.ink }, selected && !soft && styles.chipTextSelected, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function OptionCard({ title, subtitle, selected, onPress, right, style, titleStyle, subtitleStyle }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[styles.optionCard, selected && styles.optionCardSelected, style]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionTitle, titleStyle]}>{title}</Text>
        {subtitle ? <Text style={[styles.optionSubtitle, subtitleStyle]}>{subtitle}</Text> : null}
      </View>
      {right}
    </TouchableOpacity>
  );
}

export function ListRow({ title, value, onPress, chevron = true, danger }) {
  return (
    <TouchableOpacity activeOpacity={0.6} onPress={onPress} style={styles.listRow}>
      <Text style={[styles.listRowTitle, danger && { color: colors.primary }]}>{title}</Text>
      <View style={styles.listRowRight}>
        {value ? <Text style={styles.listRowValue}>{value}</Text> : null}
        {chevron ? <Ionicons name="chevron-forward" size={18} color={colors.mutedLight} /> : null}
      </View>
    </TouchableOpacity>
  );
}

// The prototype's switch: 50×29 track (#B4485C on / #E4CFCC off) with a
// 23px #FFF8F5 knob at left 24px (on) / 3px (off). Drawn by hand so it is
// identical on iOS, Android and web (the native Switch differs per OS).
export function LikToggle({ value, onValueChange }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      accessibilityRole="switch"
      accessibilityState={{ checked: !!value }}
      onPress={() => onValueChange && onValueChange(!value)}
      style={[styles.toggleTrack, { backgroundColor: value ? colors.primary : '#E4CFCC' }]}
    >
      <View style={[styles.toggleKnob, { left: value ? 24 : 3 }]} />
    </TouchableOpacity>
  );
}

export function ToggleRow({ title, value, onValueChange, tinted, style, titleStyle }) {
  return (
    <View style={[styles.toggleRow, tinted && { backgroundColor: '#FDF0ED' }, style]}>
      <Text style={[styles.toggleTitle, titleStyle]}>{title}</Text>
      <LikToggle value={value} onValueChange={onValueChange} />
    </View>
  );
}

// Diagonal stripes — the prototype's photo placeholder fill:
// repeating-linear-gradient(135deg, a 0 band, b band 2*band).
// Drawn as rotated bands so it matches on iOS, Android and web.
export function Stripes({ a = '#FBE3DE', b = '#F5D6D2', band = 12, style }) {
  const [size, setSize] = useState(null);
  let inner = null;
  if (size) {
    const diag = Math.ceil(Math.hypot(size.w, size.h)) + band * 2;
    const count = Math.ceil(diag / band) + 1;
    const bands = [];
    for (let i = 1; i < count; i += 2) {
      bands.push(<View key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * band, height: band, backgroundColor: b }} />);
    }
    inner = (
      <View
        style={{
          position: 'absolute',
          width: diag,
          height: diag,
          left: (size.w - diag) / 2,
          top: (size.h - diag) / 2,
          backgroundColor: a,
          transform: [{ rotate: '-45deg' }],
        }}
      >
        {bands}
      </View>
    );
  }
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: a }, style]}
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (!size || size.w !== w || size.h !== h) setSize({ w, h });
      }}
    >
      {inner}
    </View>
  );
}

// The prototype's placeholder caption: 10.5px monospace, .1em tracking, #BFA0A4.
export const monoFont = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, monospace' });

export function PlaceholderBox({ style, label, stripeA, stripeB, band, labelStyle, children }) {
  return (
    <View style={[styles.placeholder, style]}>
      <Stripes a={stripeA} b={stripeB} band={band} />
      {label ? <Text style={[styles.placeholderLabel, labelStyle]}>{label}</Text> : null}
      {children}
    </View>
  );
}

export function Avatar({ size = 48, style }) {
  return <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style]} />;
}

// The prototype's bottom sheet (Filters, Report, Out of likes, Spotlight):
// rgba(42,31,34,.5) scrim over the previous screen, a #FFF8F5 sheet with
// 30px top corners, 22px/24px/32px padding, and a 44×4 #EBD5D2 handle 18px
// above the title. It rises 40px and fades in over .3s (likUp). Used by
// screens presented as `transparentModal`, so the screen behind stays visible.
export function BottomSheet({ onClose, children, scrim = 'rgba(42,31,34,0.5)', padTop = 22 }) {
  const bottomPad = useBottomPad(32);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [anim]);
  return (
    <View style={styles.sheetRoot}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} onPress={onClose} accessibilityLabel="Close" />
      <Animated.View
        style={[
          styles.sheet,
          { paddingTop: padTop, paddingBottom: bottomPad },
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] },
        ]}
      >
        <View style={styles.sheetHandle} />
        {/* Scrolls only when the sheet is taller than 92% of a short phone. */}
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

// Bottom padding for a screen. The prototype's value (26–40px) already clears
// the iPhone home indicator (34pt inset) and Android gesture bar, so it is
// used as is. Only a taller system bar (Android 3-button, 48dp) adds to it. Use this
// instead of SafeAreaView's 'bottom' edge, which would add the inset on top
// of the design padding (36 + 34 = 70px under the button).
export function useBottomPad(design) {
  const { bottom } = useSafeAreaInsets();
  return bottom > 34 ? bottom + 12 : design;
}

// Wrap a form's ScrollView (and pinned footer) in this so the keyboard never
// covers the field being typed in. The app is edge-to-edge on Android
// (edgeToEdgeEnabled), where the window no longer shrinks for the keyboard, so
// the padding has to be added here. On iOS the ScrollView handles it itself
// (automaticallyAdjustKeyboardInsets). Takes no space while the keyboard is closed.
export function KeyboardSpace({ children }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'android'}>
      {children}
    </KeyboardAvoidingView>
  );
}

export function SectionLabel({ children, right }) {
  return (
    <View style={styles.sectionLabelRow}>
      <Text style={styles.sectionLabel}>{children}</Text>
      {right ? <Text style={styles.sectionLabelRight}>{right}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%', maxHeight: '92%', backgroundColor: '#FFF8F5',
    borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 24,
  },
  sheetHandle: { width: 44, height: 4, borderRadius: 99, backgroundColor: '#EBD5D2', alignSelf: 'center', marginBottom: 18 },
  pageBack: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.backCircleBg, alignItems: 'center', justifyContent: 'center' },
  pageBackGlyph: { fontFamily: font.heading, fontSize: 15, lineHeight: 18, color: colors.ink },
  pageTitle: { fontFamily: font.heading, color: colors.ink, marginTop: 14 },
  pageSub: { fontFamily: font.body, color: colors.muted, marginTop: 9 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFF8F5',
    fontFamily: font.bodyBold,
    fontSize: 16,
  },
  secondaryBtn: {
    borderRadius: radii.lg,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  secondaryBtnText: {
    color: colors.ink,
    fontFamily: font.bodyBold,
    fontSize: 16,
  },
  darkBtn: {
    backgroundColor: colors.danger,
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBtnText: {
    color: '#FFF8F5',
    fontFamily: font.bodyBold,
    fontSize: 15,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 26,
    // 7px under the status bar on both platforms, as on every other screen
    // (prototype: 54px status bar + 7px).
    paddingTop: 7,
    paddingBottom: 14,
  },
  backCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.backCircleBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 5,
    backgroundColor: '#F3E0DD',
    borderRadius: 99,
    marginHorizontal: spacing.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: 5,
    backgroundColor: colors.primary,
    borderRadius: 99,
  },
  // Prototype: font-size 11px, weight 800, letter-spacing .04em, 12px gap.
  stepLabel: {
    fontFamily: font.heading,
    color: colors.mutedLabel,
    fontSize: 11,
    letterSpacing: 0.44,
  },
  headerTitle: {
    flex: 1,
    fontFamily: font.headingSemi,
    fontSize: 17,
    color: colors.ink,
    textAlign: 'center',
  },
  chip: {
    // Matches the artifact's option-chip geometry (lifestyle answers,
    // deal-breakers): a rounded rectangle, not a capsule. Screens whose
    // chips genuinely are pills in the artifact (e.g. Prompts' interest
    // tags) render their own markup instead of reusing this component.
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1.6,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipSoft: { borderWidth: 1.8 },
  chipSoftSelected: { backgroundColor: colors.selectedBg, borderColor: colors.primary },
  chipText: {
    fontFamily: font.bodyBold,
    color: colors.inkSoft,
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#FFF8F5',
  },
  optionCard: {
    borderWidth: 1.8,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Prototype sel(): border #B4485C, background #FDEFEC (1.8px border).
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.selectedBg,
  },
  optionTitle: {
    fontFamily: font.bodyBold,
    fontSize: 16,
    color: colors.ink,
    marginBottom: 2,
  },
  optionSubtitle: {
    fontFamily: font.body,
    fontSize: 13,
    color: colors.muted,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  listRowTitle: {
    fontFamily: font.bodySemi,
    fontSize: 15.5,
    color: colors.ink,
  },
  listRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listRowValue: {
    fontFamily: font.body,
    fontSize: 14,
    color: colors.muted,
  },
  toggleTrack: { width: 50, height: 29, borderRadius: 99, flexShrink: 0 },
  toggleKnob: { position: 'absolute', top: 3, width: 23, height: 23, borderRadius: 12, backgroundColor: '#FFF8F5' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    marginBottom: spacing.md,
  },
  toggleTitle: {
    fontFamily: font.bodyBold,
    fontSize: 14,
    color: colors.ink,
    flex: 1,
    paddingRight: spacing.md,
  },
  placeholder: {
    backgroundColor: colors.placeholder,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholderLabel: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, monospace' }),
    letterSpacing: 1.05,
    fontSize: 10.5,
    lineHeight: 10.5,
    color: '#BFA0A4',
    textTransform: 'uppercase',
  },
  avatar: {
    backgroundColor: colors.placeholder,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  sectionLabel: {
    fontFamily: font.bodyBold,
    fontSize: 11.5,
    letterSpacing: 1,
    color: colors.mutedLabel,
    textTransform: 'uppercase',
  },
  sectionLabelRight: {
    fontFamily: font.body,
    fontSize: 12,
    color: colors.mutedLight,
  },
});
