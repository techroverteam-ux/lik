import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DarkButton, PageBack, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

// The prototype's five safety cards, verbatim.
const safetyCards = [
  { title: 'Meet in public first', body: 'We suggest verified spots — Clock Tower cafés, Umaid Bhawan lawns, Ashok Udyan.' },
  { title: 'Share your plan', body: "Send a friend your live location and match's name in one tap before you leave." },
  { title: 'Photo verified only', body: 'Turn on the verified-only filter so unverified accounts never reach you.' },
  { title: 'Statuses are not a location feed', body: 'A status can carry a neighbourhood name you chose, never a live pin. Set it to matches-only, or turn places off entirely.' },
  { title: 'Local helpline', body: "Rajasthan women's helpline 1090 and our own team, reachable in Hindi." },
];

export default function SafetyCentre({ navigation }) {
  const bottomPad = useBottomPad(30);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Safety centre</Text>
        <Text style={styles.sub}>Built for Jodhpur. Local helpline, real people reviewing reports.</Text>

        <View style={styles.cards}>
          {safetyCards.map((c) => (
            <View key={c.title} style={styles.card}>
              <Text style={styles.cardTitle}>{c.title}</Text>
              <Text style={styles.cardBody}>{c.body}</Text>
            </View>
          ))}
        </View>

        <DarkButton title="Report someone" style={styles.reportBtn} onPress={() => navigation.navigate('ReportSheet')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  title: { fontFamily: font.heading, fontSize: 26, letterSpacing: -0.78, color: colors.ink, marginTop: 14 },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 22.4, color: colors.muted, marginTop: 10 },
  cards: { marginTop: 20, gap: 11 },
  card: { padding: 17, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1.6, borderColor: colors.borderSoft },
  cardTitle: { fontFamily: font.bodyBold, fontSize: 15, color: colors.ink },
  cardBody: { fontFamily: font.body, fontSize: 13, lineHeight: 20.15, color: colors.muted, marginTop: 7 },
  reportBtn: { marginTop: 20, paddingVertical: 17, borderRadius: 18, backgroundColor: '#2A1F22' },
});
