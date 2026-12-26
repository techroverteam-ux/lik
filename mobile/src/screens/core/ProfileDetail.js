import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlaceholderBox, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { findProfile } from '../../data/mock';

// Prototype order for the "Lifestyle" grid and the "Details" rows.
const LIFESTYLE = [
  ['profession', 'Profession'],
  ['smoking', 'Smoking'],
  ['drinking', 'Drinking'],
  ['diet', 'Diet'],
  ['marital', 'Marital status'],
  ['children', 'Children'],
];
const FACTS = [
  ['height', 'Height'],
  ['education', 'Education'],
  ['family', 'Family'],
  ['languages', 'Languages'],
];

// Prototype isProfileView: 330px photo with a 38px back circle and a
// "Report" pill, then 20/24/30 content: name + age, work line, bio, a
// 2-column lifestyle grid (9px gaps), detail rows, and Pass / Like.
export default function ProfileDetail({ navigation, route }) {
  const bottomPad = useBottomPad(30);
  const person = findProfile(route?.params?.personId);
  // Pass and Like act on the deck, as in the prototype: back to Discover,
  // which moves on to the next card (and shows the match, if it is one).
  const act = (action) =>
    navigation.popTo('Main', { screen: 'Discover', params: { action, personId: person.id, at: Date.now() } });

  const life = LIFESTYLE.filter(([k]) => person.lifestyle?.[k]);
  const pairs = [];
  for (let i = 0; i < life.length; i += 2) pairs.push(life.slice(i, i + 2));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomPad }}>
        <View style={styles.photo}>
          <PlaceholderBox style={[StyleSheet.absoluteFill, { borderRadius: 0 }]} stripeB="#F4D5D1" label="photo 1 of 4" />
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Back">
            <Text style={styles.backGlyph}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.report} onPress={() => navigation.navigate('ReportSheet', { personId: person.id })}>
            <Text style={styles.reportText}>Report</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{person.name}</Text>
            <Text style={styles.age}>{person.age}</Text>
          </View>
          <Text style={styles.work}>{person.work} · {person.area}, Jodhpur</Text>
          <Text style={styles.bio}>{person.bio}</Text>

          <Text style={styles.section}>Lifestyle</Text>
          <View style={styles.grid}>
            {pairs.map((pair) => (
              <View key={pair[0][0]} style={styles.gridRow}>
                {pair.map(([k, label]) => (
                  <View key={k} style={styles.cell}>
                    <Text style={styles.cellLabel}>{label}</Text>
                    <Text style={styles.cellValue}>{person.lifestyle[k]}</Text>
                  </View>
                ))}
                {pair.length === 1 ? <View style={{ flex: 1 }} /> : null}
              </View>
            ))}
          </View>

          {person.facts ? (
            <>
              <Text style={styles.section}>Details</Text>
              <View style={styles.facts}>
                {FACTS.filter(([k]) => person.facts[k]).map(([k, label]) => (
                  <View key={k} style={styles.fact}>
                    <Text style={styles.factKey}>{label}</Text>
                    <Text style={styles.factValue}>{person.facts[k]}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, styles.pass]} activeOpacity={0.7} onPress={() => act('pass')}>
              <Text style={styles.passText}>Pass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.like]} activeOpacity={0.85} onPress={() => act('like')}>
              <Text style={styles.likeText} numberOfLines={1}>Like {person.name}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingTop: 7 },
  photo: { height: 330 },
  back: {
    position: 'absolute', top: 14, left: 16, width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,248,245,0.92)', alignItems: 'center', justifyContent: 'center',
  },
  backGlyph: { fontFamily: font.heading, fontSize: 16, color: colors.ink },
  report: {
    position: 'absolute', top: 14, right: 16, height: 38, paddingHorizontal: 14, borderRadius: 19,
    backgroundColor: 'rgba(255,248,245,0.92)', alignItems: 'center', justifyContent: 'center',
  },
  reportText: { fontFamily: font.bodyBold, fontSize: 12.5, color: colors.ink },
  content: { paddingTop: 20, paddingHorizontal: 24 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 9 },
  name: { flexShrink: 1, fontFamily: font.heading, fontSize: 28, letterSpacing: -0.84, color: colors.ink },
  age: { fontFamily: font.bodySemi, fontSize: 17, color: colors.muted },
  work: { marginTop: 6, fontFamily: font.body, fontSize: 13.5, color: colors.muted },
  bio: { marginTop: 16, fontFamily: font.body, fontSize: 15, lineHeight: 24.3, color: colors.inkSoft },
  section: {
    marginTop: 20, fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, textTransform: 'uppercase', color: colors.mutedLabel,
  },
  grid: { marginTop: 11, gap: 9 },
  gridRow: { flexDirection: 'row', gap: 9 },
  cell: {
    flex: 1, paddingVertical: 12, paddingHorizontal: 13, borderRadius: 15,
    backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#F3E2DF',
  },
  cellLabel: { fontFamily: font.heading, fontSize: 10.5, letterSpacing: 0.63, textTransform: 'uppercase', color: '#BCA5A9' },
  cellValue: { marginTop: 5, fontFamily: font.bodyBold, fontSize: 13.5, lineHeight: 17.55, color: colors.ink },
  facts: { marginTop: 20, gap: 10 },
  fact: {
    flexDirection: 'row', justifyContent: 'space-between', gap: 14,
    paddingVertical: 13, paddingHorizontal: 15, borderRadius: 16, backgroundColor: '#FDF0ED',
  },
  factKey: { fontFamily: font.bodyBold, fontSize: 12.5, letterSpacing: 0.5, textTransform: 'uppercase', color: colors.mutedLabel },
  factValue: { flexShrink: 1, fontFamily: font.bodySemi, fontSize: 13.5, color: colors.ink, textAlign: 'right' },
  actions: { marginTop: 22, flexDirection: 'row', gap: 12 },
  btn: { paddingVertical: 17, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  // CSS flex 1 / 1.4 starts from the 17px side padding (+ 1.8px border)
  pass: { flexGrow: 1, flexShrink: 1, flexBasis: 37.6, borderWidth: 1.8, borderColor: '#EFD8D5', backgroundColor: 'transparent' },
  passText: { fontFamily: font.bodyBold, fontSize: 15, color: colors.ink },
  like: { flexGrow: 1.4, flexShrink: 1, flexBasis: 34, backgroundColor: colors.primary },
  likeText: { fontFamily: font.bodyBold, fontSize: 15, color: '#FFF8F5' },
});
