import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, OptionCard, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

const options = [
  { id: 'aadhaar', title: 'Aadhaar', subtitle: 'instant' },
  { id: 'dl', title: 'Driving licence', subtitle: '~2 min' },
  { id: 'passport', title: 'Passport', subtitle: '~2 min' },
];

// Matches the artifact's pick-then-confirm pattern: tapping a row only
// selects it, a persistent "Scan document" button at the bottom is what
// actually advances — the previous version auto-navigated on first tap,
// which didn't let you reconsider before committing.
export default function IdCheck({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [selected, setSelected] = useState('aadhaar');
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={4} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Verify your ID</Text>
        <Text style={styles.sub}>
          One-time check. We read only your name, age and city — the document is deleted after 24
          hours and never shown to other members.
        </Text>
        <View style={{ gap: 11 }}>
          {options.map((o) => (
            <OptionCard
              key={o.id}
              title={o.title}
              style={styles.optionCard}
              titleStyle={{ fontSize: 15.5, marginBottom: 0 }}
              onPress={() => setSelected(o.id)}
              selected={selected === o.id}
              right={<Text style={styles.time}>{o.subtitle}</Text>}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Scan document" onPress={() => navigation.navigate('KycConsent')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 29, letterSpacing: -0.87, lineHeight: 33, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 22.4, color: colors.muted, marginTop: 10, marginBottom: 22 },
  optionCard: { borderRadius: 18, padding: 17 },
  time: { fontFamily: font.bodyBold, color: colors.mutedLabel, fontSize: 12 },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
