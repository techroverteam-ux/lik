import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

// Prototype isHelp: back, 26px H1 + sub, five issue rows (padding 15/16,
// radius 16, 1.5px #F3E2DF, 9px apart) and the #FDF0ED DPDP note.
export default function HelpSupport({ navigation }) {
  const bottomPad = useBottomPad(30);
  const rows = [
    { label: 'I think someone is fake', go: () => navigation.navigate('ReportSheet') },
    { label: 'Refund or billing problem', go: () => navigation.navigate('ManagePlan') },
    { label: 'My KYC failed', go: () => navigation.navigate('Onboarding', { screen: 'KycConsent' }) },
    {
      label: 'Delete my account & data',
      go: () =>
        Alert.alert('Delete my account & data', 'We handle deletion within 7 days under the DPDP Act. Our team will confirm on WhatsApp before anything is removed.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Request deletion', style: 'destructive', onPress: () => Alert.alert('Request received', "We'll confirm on WhatsApp within 24 hours.") },
        ]),
    },
    {
      label: 'WhatsApp our Jodhpur team',
      go: () =>
        Linking.openURL('whatsapp://send?text=Hi%20Lik%20team').catch(() =>
          Alert.alert('WhatsApp not available', 'Real people in Jodhpur, 9 am–9 pm. Hindi or English.')
        ),
    },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle title="Help & support" sub="Real people in Jodhpur, 9 am–9 pm. Hindi or English." />
        <View style={styles.rows}>
          {rows.map((h) => (
            <TouchableOpacity key={h.label} activeOpacity={0.7} style={styles.row} onPress={h.go}>
              <Text style={styles.rowLabel}>{h.label}</Text>
              <Text style={styles.chev}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.note}>
          <Text style={styles.noteText}>
            Data request or account deletion: handled in 7 days under the DPDP Act. Grievance Officer replies within 30 days.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  rows: { marginTop: 16, gap: 9 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10,
    paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#F3E2DF',
  },
  rowLabel: { flex: 1, fontFamily: font.bodyBold, fontSize: 14, color: colors.ink },
  chev: { fontFamily: font.heading, fontSize: 13, color: colors.mutedLabel },
  note: { marginTop: 16, paddingVertical: 16, paddingHorizontal: 17, borderRadius: 18, backgroundColor: '#FDF0ED' },
  noteText: { fontFamily: font.body, fontSize: 12.5, lineHeight: 19.4, color: '#4A3A3E' },
});
