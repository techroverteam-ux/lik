import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';

const prompts = [
  { q: 'A perfect Sunday in Jodhpur is…', a: 'Mandore Garden walk, then mirchi vada at Shahi Samosa.' },
  { q: "I'll know we click when…", a: 'You argue with me about which mithai shop is best.' },
  { q: 'Family, for me, means…', a: "Loud dinners and everyone's opinion on my career." },
];
const interestTags = ['Marwari food', 'Bikes', 'Temple runs', 'Cricket', 'Cooking', 'Old Hindi music'];

export default function Prompts({ navigation }) {
  const bottomPad = useBottomPad(36);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={11} total={13} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <Text style={styles.title}>Answer 3 prompts</Text>
        <Text style={styles.sub}>This is what people reply to. Skip the clichés.</Text>
        {prompts.map((p) => (
          <View key={p.q} style={styles.promptCard}>
            <Text style={styles.promptQ}>{p.q}</Text>
            <Text style={styles.promptA}>{p.a}</Text>
          </View>
        ))}
        <View style={styles.tagRow}>
          {interestTags.map((t) => (
            <View key={t} style={styles.tag}>
              <Text style={styles.tagText}>{t}</Text>
            </View>
          ))}
        </View>
        <PrimaryButton title="Continue" style={{ marginTop: 24 }} onPress={() => navigation.navigate('LifestyleWork')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 36 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: colors.muted, marginTop: 10, marginBottom: 20 },
  promptCard: { backgroundColor: colors.card, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 17, marginBottom: 12, borderWidth: 1.6, borderColor: colors.borderSoft },
  promptQ: { fontFamily: font.heading, fontSize: 12.5, letterSpacing: 0.125, color: colors.primary, marginBottom: 8 },
  promptA: { fontFamily: font.bodySemi, fontSize: 14.5, lineHeight: 21.75, color: colors.ink },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }, // 18px after the last card (which carries a 12px marginBottom)
  // Interest tags are display-only in the artifact (a static <span>, not a
  // selectable control) — rendered directly rather than reusing the
  // interactive Chip component, matching the artifact's own bg/text colors.
  tag: { backgroundColor: colors.backCircleBg, borderRadius: radii.pill, paddingVertical: 8, paddingHorizontal: 12 },
  tagText: { fontFamily: font.bodyBold, fontSize: 12, color: colors.primaryDark },
});
