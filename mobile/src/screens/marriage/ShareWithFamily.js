import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, LikToggle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { familyRows } from '../../data/mock';

const TOGGLES = [
  { id: 'photo', label: 'Include one photo' },
  { id: 'contact', label: 'Include his contact' },
  { id: 'kundli', label: 'Include kundli reading' },
];

// Prototype isFamily: back, 26px H1 + sub, a white "Family view" card
// (padding 17, radius 20, 1.6px #F3E2DF) with key/value rows, three
// #FDF0ED toggle rows (padding 14/16, radius 16), then the CTA in the flow.
export default function ShareWithFamily({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [on, setOn] = useState(['photo']);
  const toggle = (id) => setOn((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const send = () => {
    const lines = familyRows.map((r) => `${r.k}: ${r.v}`).join('\n');
    const text = encodeURIComponent(`Lik · Family view of Vikram\n${lines}`);
    Linking.openURL(`whatsapp://send?text=${text}`).catch(() =>
      Alert.alert('WhatsApp not available', 'Install WhatsApp to share this summary with your family.')
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle
          title="Share with family"
          sub="Send a clean, read-only summary to your parents on WhatsApp. No chats, no photos you didn't pick, link expires in 7 days."
        />

        <View style={styles.card}>
          <Text style={styles.kicker}>Family view of Vikram</Text>
          <View style={styles.kv}>
            {familyRows.map((f) => (
              <View key={f.k} style={styles.kvRow}>
                <Text style={styles.k}>{f.k}</Text>
                <Text style={styles.v}>{f.v}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.toggles}>
          {TOGGLES.map((t) => (
            <View key={t.id} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{t.label}</Text>
              <LikToggle value={on.includes(t.id)} onValueChange={() => toggle(t.id)} />
            </View>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.85} style={styles.cta} onPress={send}>
          <Text style={styles.ctaText}>Send on WhatsApp</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  card: { marginTop: 18, padding: 17, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1.6, borderColor: '#F3E2DF' },
  kicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 0.88, textTransform: 'uppercase', color: colors.mutedLabel },
  kv: { marginTop: 11, gap: 8 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  k: { fontFamily: font.bodySemi, fontSize: 12.5, color: '#7E666B' },
  v: { flexShrink: 1, fontFamily: font.bodyBold, fontSize: 13, color: colors.ink, textAlign: 'right' },
  toggles: { marginTop: 16, gap: 9 },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#FDF0ED',
  },
  toggleLabel: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, color: colors.ink },
  cta: { marginTop: 18, paddingVertical: 18, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center' },
  ctaText: { fontFamily: font.bodyBold, fontSize: 16, color: '#FFF8F5' },
});
