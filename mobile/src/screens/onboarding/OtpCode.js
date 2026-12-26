import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

export default function OtpCode({ navigation }) {
  const bottomPad = useBottomPad(36);
  const digits = ['4', '9', '2', '7', '', ''];
  const [seconds, setSeconds] = useState(24);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => {
      clearInterval(t);
    };
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={2} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Enter the code</Text>
        <Text style={styles.sub}>Sent to +91 98290 12345</Text>
        <View style={styles.otpRow}>
          {digits.map((d, i) => (
            <View key={i} style={[styles.otpBox, d ? styles.otpBoxFilled : null]}>
              <Text style={styles.otpDigit}>{d}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.resend}>Resend in 0:{seconds.toString().padStart(2, '0')}</Text>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Verify" onPress={() => navigation.navigate('LocationGate')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 29, letterSpacing: -0.87, lineHeight: 33, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, color: colors.muted, marginTop: 10, marginBottom: 26 },
  otpRow: { flexDirection: 'row', gap: 9 },
  otpBox: {
    // flex + aspect-ratio (not a fixed 46x56 box) so the six-box row scales
    // with the screen instead of overflowing on narrow (~360pt) phones —
    // matches the artifact's ratio-based sizing exactly.
    flex: 1,
    aspectRatio: 0.78,
    borderRadius: 14,
    borderWidth: 1.6,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: { borderColor: colors.primary },
  otpDigit: { fontFamily: font.heading, fontSize: 22, color: colors.ink },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
  resend: { fontFamily: font.bodySemi, fontSize: 13, color: colors.mutedLabel, marginTop: 18 },
});
