import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader, PrimaryButton, PlaceholderBox, useBottomPad } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';

export default function LocationGate({ navigation }) {
  const bottomPad = useBottomPad(36);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={3} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <PlaceholderBox style={styles.map} label="Map · 60 km radius">
          <View style={styles.pinHalo}>
            <View style={styles.pin} />
          </View>
        </PlaceholderBox>
        <Text style={styles.title}>Allow location once</Text>
        <Text style={styles.sub}>
          Lik is only for Jodhpur. We check you're inside the 60 km ring at sign-up, then again
          once a month. We never show your live location.
        </Text>
        <View style={styles.detected}>
          <Text style={styles.tick}>✓</Text>
          <Text style={styles.detectedText}>Detected: Sardarpura, Jodhpur — inside the ring</Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Allow & continue" onPress={() => navigation.navigate('IdCheck')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  // aspect-ratio, not a fixed height:200 — the map scales proportionally
  // instead of going flatter/taller on tablets or narrow phones.
  map: { width: '100%', aspectRatio: 1.3, borderRadius: 26 },
  // 16px maroon dot with a 10px rgba(180,72,92,.18) ring, centred on the map.
  pinHalo: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(180,72,92,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.primary },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink, marginTop: 22 },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 22.4, color: colors.muted, marginTop: 10 },
  detected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.successBg,
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 18,
  },
  tick: { fontSize: 16, color: colors.success },
  detectedText: { flex: 1, fontFamily: font.bodyBold, color: colors.successText, fontSize: 13 },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
