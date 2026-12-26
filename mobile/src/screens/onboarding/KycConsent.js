import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, spacing, font, radii } from '../../theme/theme';

// Copy is word-for-word from the prototype's consents list.
const items = [
  { id: 'age', required: true, title: 'I am 18 or older', sub: "Confirmed against your ID's date of birth." },
  { id: 'digilocker', required: true, title: 'Verify my identity via DigiLocker / offline Aadhaar XML', sub: 'Lik never stores your Aadhaar number — only a one-way hash, your name, age and district.' },
  { id: 'dpdp', required: true, title: 'I consent to processing under the DPDP Act, 2023', sub: 'Purpose: identity and location eligibility. Withdraw any time in Settings.' },
  { id: 'delete', required: false, title: 'Delete my document image after verification', sub: 'Deleted within 24 hours. Audit log keeps only the pass/fail result.' },
  { id: 'wa', required: false, title: 'Send me offers on WhatsApp', sub: 'Optional. Nothing changes if you decline.' },
];

export default function KycConsent({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [checked, setChecked] = useState({ age: true, digilocker: true, dpdp: true, delete: true, wa: false });
  const requiredMet = items.filter((i) => i.required).every((i) => checked[i.id]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={5} total={13} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <View style={styles.kickerBadge}>
          <Text style={styles.kicker}>KYC · DPDP ACT 2023</Text>
        </View>
        <Text style={styles.title}>Consent, in plain words</Text>
        <Text style={styles.sub}>We must tell you exactly what we check and why before we check it. Tap each line to agree.</Text>
        {items.map((it) => (
          <TouchableOpacity
            key={it.id}
            style={styles.item}
            activeOpacity={0.7}
            onPress={() => setChecked((c) => ({ ...c, [it.id]: !c[it.id] }))}
          >
            <View style={[styles.check, checked[it.id] && styles.checkOn]}>
              {checked[it.id] ? <Text style={styles.checkMark}>✓</Text> : null}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.itemTitle}>{it.title}</Text>
              <Text style={styles.itemSub}>{it.sub}</Text>
              <Text style={styles.req}>{it.required ? 'Required' : 'Optional'}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>What we keep</Text>
          {[
            ['Aadhaar number', 'Never stored'],
            ['Document image', 'Deleted in 24h'],
            ['Name, age, district', 'Kept while active'],
            ['Verification result', 'Audit log, 5 years'],
            ['Data residency', 'India only'],
          ].map((row) => (
            <View key={row[0]} style={styles.tableRow}>
              <Text style={styles.tableKey}>{row[0]}</Text>
              <Text style={styles.tableVal}>{row[1]}</Text>
            </View>
          ))}
        </View>
        <PrimaryButton
          title="Agree & verify"
          disabled={!requiredMet}
          style={[{ marginTop: 20 }, !requiredMet && styles.btnOff]}
          onPress={() => navigation.navigate('SelfieMatch')}
        />
        <Text style={styles.grievance}>
          Grievance Officer replies within 30 days · <Text style={{ color: colors.primary }}>Privacy policy</Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 26, paddingTop: 0, paddingBottom: 30 },
  kickerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.successBg,
    borderRadius: radii.pill,
    paddingVertical: 7,
    paddingHorizontal: 11,
  },
  kicker: { fontFamily: font.heading, fontSize: 10.5, letterSpacing: 0.74, color: colors.successText, textTransform: 'uppercase' },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink, marginTop: 14 },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 22.4, color: colors.muted, marginTop: 10, marginBottom: 20 },
  item: { flexDirection: 'row', gap: spacing.md, backgroundColor: colors.card, borderRadius: 18, paddingVertical: 15, paddingHorizontal: 16, marginBottom: 10, borderWidth: 1.6, borderColor: colors.border },
  check: { width: 25.6, height: 25.6, // 22px + 1.8px border each side
    borderRadius: 7, borderWidth: 1.8, borderColor: '#DFC9C6', backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkMark: { color: '#FFF8F5', fontSize: 12, fontFamily: font.heading },
  req: { fontFamily: font.heading, fontSize: 10.5, letterSpacing: 0.63, color: '#BCA5A9', textTransform: 'uppercase' },
  btnOff: { backgroundColor: '#DDBFC4', opacity: 1 },
  itemTitle: { fontFamily: font.bodyBold, fontSize: 14, lineHeight: 18.9, color: colors.ink },
  itemSub: { fontFamily: font.body, fontSize: 12, lineHeight: 17.4, color: colors.muted },
  tableCard: { backgroundColor: '#FDF0ED', borderRadius: 18, paddingVertical: 16, paddingHorizontal: 17, marginTop: 8 },
  tableTitle: { fontFamily: font.heading, fontSize: 11, letterSpacing: 0.88, color: colors.mutedLabel, textTransform: 'uppercase', marginBottom: 2 },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, gap: spacing.md },
  tableKey: { fontFamily: font.bodySemi, fontSize: 12.5, color: colors.inkSoft, flex: 1 },
  tableVal: { fontFamily: font.heading, fontSize: 12.5, color: colors.ink, flex: 1.2, textAlign: 'right' },
  grievance: { fontFamily: font.body, fontSize: 11.5, lineHeight: 17, color: colors.mutedLabel, marginTop: 12, textAlign: 'center' },
});
