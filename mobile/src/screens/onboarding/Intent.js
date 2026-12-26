import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, OptionCard, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

const options = [
  { id: 'marriage', title: 'Marriage, seriously', sub: 'Shown to people ready to involve families.' },
  { id: 'dating', title: 'Dating, casually', sub: 'Take it slow, see where it goes.' },
  { id: 'both', title: "I'm open to both", sub: "You'll see everyone in Jodhpur." },
];

// Matches the artifact's pick-then-confirm pattern (see IdCheck.js for the
// same fix and the reasoning) — tapping a card selects it, the footer
// "Continue" button advances.
export default function Intent({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [selected, setSelected] = useState('marriage');
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={9} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>What are you here for?</Text>
        <Text style={styles.sub}>You'll be shown to people looking for the same thing.</Text>
        <View style={{ gap: 12 }}>
          {options.map((o) => (
            <OptionCard
              key={o.id}
              title={o.title}
              subtitle={o.sub}
              style={styles.optionCard}
              titleStyle={styles.optTitle}
              subtitleStyle={styles.optSub}
              selected={selected === o.id}
              onPress={() => setSelected(o.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Continue" onPress={() => navigation.navigate('Photos')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: colors.muted, marginTop: 10, marginBottom: 22 },
  optionCard: { borderRadius: 22, padding: 18, alignItems: 'flex-start' },
  optTitle: { fontSize: 16.5, marginBottom: 5 },
  optSub: { lineHeight: 18.9 },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
