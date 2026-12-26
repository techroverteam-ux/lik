import React from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton, SecondaryButton, PlaceholderBox, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { setDemoAccount } from '../../data/mock';

export default function Welcome({ navigation }) {
  const bottomPad = useBottomPad(36);
  // Demo login: skips OTP/KYC and lands on Discover as a ready-made account.
  const tryDemo = (key) => {
    setDemoAccount(key);
    navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Main' }] });
  };
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      {/* Scrolls on short phones (iPhone SE, 568pt) so the photo is never cut off. */}
      <ScrollView contentContainerStyle={[styles.wrap, { paddingBottom: bottomPad }]} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <PlaceholderBox style={styles.photo} label="Couple photo · Jodhpur" />
          <View>
            <Text style={styles.headline}>Find someone{'\n'}from your own city.</Text>
            <Text style={styles.sub}>
              Phone, ID and selfie verified. Everyone lives within 60 km of Jodhpur.
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          <PrimaryButton title="Create account" style={styles.create} onPress={() => navigation.navigate('MobileNumber')} />
          <SecondaryButton
            title="Sign in"
            onPress={() => navigation.navigate('MobileNumber')}
            style={styles.signIn}
            textStyle={styles.signInText}
          />
          <View style={styles.demoRow}>
            <Text style={styles.demoLabel}>Try a demo account</Text>
            <View style={styles.demoBtns}>
              <SecondaryButton title="👩 Aarti (girl)" onPress={() => tryDemo('girl')} style={styles.demoBtn} textStyle={styles.demoBtnText} />
              <SecondaryButton title="👨 Arjun (boy)" onPress={() => tryDemo('boy')} style={styles.demoBtn} textStyle={styles.demoBtnText} />
            </View>
          </View>
          <Text style={styles.legal}>
            18+ only · <Text style={styles.link}>Terms</Text> · <Text style={styles.link}>Privacy</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  // Matches the artifact's wrapper padding exactly: "0 28px 36px" (no top
  // padding — the hero content is vertically centered by the flex column).
  wrap: { flexGrow: 1, paddingHorizontal: 28, paddingBottom: 36 },
  hero: { flex: 1, justifyContent: 'center', gap: 22, paddingVertical: 12 },
  // aspect-ratio (not a fixed height) so the photo stays a perfect square on
  // every screen width, matching the artifact and fixing the distortion on
  // narrow phones (iPhone SE etc.) that a fixed height:340 caused.
  photo: { width: '100%', aspectRatio: 1, borderRadius: 34 },
  headline: {
    fontFamily: font.heading,
    fontSize: 38, letterSpacing: -1.33,
    lineHeight: 40,
    color: colors.ink,
  },
  sub: {
    fontFamily: font.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.muted,
    marginTop: 12,
    maxWidth: 270, // max-width: 30ch at 15px
  },
  // box-shadow: 0 12px 24px -12px rgba(180,72,92,.8)
  create: {
    shadowColor: '#B4485C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  link: { color: colors.primary },
  demoRow: { gap: 8, marginTop: 4 },
  demoLabel: { fontFamily: font.bodyBold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: colors.mutedLabel, textAlign: 'center' },
  demoBtns: { flexDirection: 'row', gap: 8 },
  demoBtn: { flex: 1, paddingVertical: 12, borderWidth: 1.4, borderColor: '#EFD8D5', backgroundColor: 'transparent' },
  demoBtnText: { fontSize: 13 },
  actions: { gap: 10 },
  signIn: { borderColor: '#EFD8D5', borderWidth: 1.6, backgroundColor: 'transparent', paddingVertical: 17 },
  signInText: { fontSize: 15 },
  legal: {
    fontFamily: font.body,
    fontSize: 11.5,
    color: colors.mutedLabel,
    textAlign: 'center',
    marginTop: 6,
  },
});
