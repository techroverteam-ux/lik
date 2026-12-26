import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { kundliScores } from '../../data/mock';

// Prototype isKundli: back circle, 26px H1, sub, dark Guna-milan card
// (padding 20, radius 22), then rows (padding 13/15, radius 16, 1.5px
// #F3E2DF) with a 72×6 bar and a 38px right-aligned score. A reading,
// never a verdict.
export default function KundliMatch({ navigation }) {
  const bottomPad = useBottomPad(30);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle title="Kundli match" sub="Optional. Off by default — turn it on only if your family asks for it." />

        <View style={styles.scoreCard}>
          <Text style={styles.scoreKicker}>Guna milan</Text>
          <Text style={styles.scoreValue}>
            27<Text style={styles.scoreTotal}>/36</Text>
          </Text>
          <Text style={styles.scoreNames}>Good match · Aarti × Vikram</Text>
        </View>

        <View style={styles.rows}>
          {kundliScores.map((k) => (
            <View key={k.k} style={styles.row}>
              <Text style={styles.rowLabel}>{k.k}</Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: k.pct }]} />
              </View>
              <Text style={styles.rowValue}>{k.v}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.disclaimer}>
          Lik shows the reading, never a verdict. We don't block, hide, or rank anyone by kundli, caste, or gotra.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  scoreCard: { marginTop: 18, padding: 20, borderRadius: 22, backgroundColor: '#2A1F22', alignItems: 'center' },
  scoreKicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: '#E9A7B2' },
  scoreValue: { marginTop: 8, fontFamily: font.heading, fontSize: 42, letterSpacing: -1.26, color: '#F7E9E6' },
  scoreTotal: { fontSize: 20, color: 'rgba(247,233,230,0.6)' },
  scoreNames: { marginTop: 6, fontFamily: font.body, fontSize: 13, color: 'rgba(247,233,230,0.8)' },
  rows: { marginTop: 14, gap: 9 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 15,
    borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#F3E2DF',
  },
  rowLabel: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, color: colors.ink },
  track: { width: 72, height: 6, borderRadius: 99, backgroundColor: '#F3D8D4', overflow: 'hidden' },
  fill: { height: 6, borderRadius: 99, backgroundColor: colors.primary },
  rowValue: { width: 38, textAlign: 'right', fontFamily: font.heading, fontSize: 12.5, color: '#8E3247' },
  disclaimer: { marginTop: 14, fontFamily: font.body, fontSize: 11.5, lineHeight: 17.25, color: colors.mutedLabel },
});
