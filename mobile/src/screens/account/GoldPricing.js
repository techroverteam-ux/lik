import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { goldPlans, goldFeatures, goldPerks } from '../../data/mock';

// Prototype "Lik Gold pricing": back circle + 28px H1, four stacked plan
// cards (2px border; maroon + #FDEFEC when picked), the Free/Gold table,
// ✓ perks, and a "Pay ₹… with UPI" button that follows the picked plan.
export default function GoldPricing({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [selected, setSelected] = useState('1m');
  const plan = goldPlans.find((p) => p.id === selected) || goldPlans[1];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle title="Lik Gold" size={28} subSize={14} sub="Priced for Jodhpur, not Mumbai. Cancel any time." />

        <View style={styles.plans}>
          {goldPlans.map((p) => {
            const on = p.id === selected;
            return (
              <TouchableOpacity
                key={p.id}
                activeOpacity={0.8}
                onPress={() => setSelected(p.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={[styles.plan, on && styles.planOn]}
              >
                <View style={styles.planLeft}>
                  <Text style={styles.planTerm}>{p.label}</Text>
                  <Text style={styles.planNote}>{p.sub}</Text>
                </View>
                <View style={styles.planRight}>
                  <Text style={styles.planPrice}>{p.price}</Text>
                  <Text style={styles.planPerDay}>{p.perDay}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={[styles.headCell, styles.featureCol]}>What you get</Text>
            <Text style={[styles.headCol, styles.col]}>Free</Text>
            <Text style={[styles.headCol, styles.col, { color: colors.primary }]}>Gold</Text>
          </View>
          {goldFeatures.map((f) => (
            <View key={f.label} style={styles.tableRow}>
              <Text style={[styles.featureText, styles.featureCol]}>{f.label}</Text>
              <Text style={[styles.freeText, styles.col]}>{f.free}</Text>
              <Text style={[styles.goldText, styles.col]}>{f.gold}</Text>
            </View>
          ))}
        </View>

        <View style={styles.perks}>
          {goldPerks.map((k) => (
            <View key={k} style={styles.perkRow}>
              <Text style={styles.perkTick}>✓</Text>
              <Text style={styles.perkText}>{k}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={() => navigation.goBack()}>
          <Text style={styles.ctaText}>Pay {plan.price} with UPI</Text>
        </TouchableOpacity>
        <Text style={styles.fine}>
          UPI · cards · Paytm. Renews automatically at {plan.renew} until you cancel. GST included.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  plans: { marginTop: 20, gap: 11 },
  plan: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 16, paddingHorizontal: 17, borderRadius: 20, borderWidth: 2, borderColor: '#F0DCD9', backgroundColor: '#FFFFFF',
  },
  planOn: { borderColor: colors.primary, backgroundColor: '#FDEFEC' },
  planLeft: { flexShrink: 1, gap: 4 },
  planTerm: { fontFamily: font.heading, fontSize: 15.5, color: colors.ink },
  planNote: { fontFamily: font.bodyBold, fontSize: 12, color: colors.primary },
  planRight: { alignItems: 'flex-end', gap: 3 },
  planPrice: { fontFamily: font.heading, fontSize: 19, color: colors.ink },
  planPerDay: { fontFamily: font.bodyBold, fontSize: 11, color: colors.mutedLabel },
  table: { marginTop: 20, borderRadius: 20, borderWidth: 1.6, borderColor: '#F1DEDB', overflow: 'hidden' },
  tableHead: { flexDirection: 'row', backgroundColor: '#FDF0ED', paddingVertical: 11, paddingHorizontal: 14 },
  headCell: { fontFamily: font.heading, fontSize: 11, letterSpacing: 0.77, textTransform: 'uppercase', color: colors.mutedLabel },
  headCol: { fontFamily: font.heading, fontSize: 11, color: colors.mutedLabel, textAlign: 'center' },
  featureCol: { flex: 1 },
  col: { width: 52, textAlign: 'center' },
  tableRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14,
    borderTopWidth: 1, borderTopColor: '#F5E5E2', backgroundColor: '#FFFFFF',
  },
  featureText: { fontFamily: font.bodySemi, fontSize: 13, color: colors.ink },
  freeText: { fontFamily: font.bodyBold, fontSize: 12.5, color: colors.mutedLabel },
  goldText: { fontFamily: font.heading, fontSize: 12.5, color: colors.primary },
  perks: { marginTop: 20, gap: 10 },
  perkRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  perkTick: { fontFamily: font.heading, fontSize: 16, lineHeight: 22, color: colors.primary },
  perkText: { flex: 1, fontFamily: font.body, fontSize: 13.5, lineHeight: 20.25, color: '#4A3A3E' },
  cta: { marginTop: 22, width: '100%', paddingVertical: 18, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center' },
  ctaText: { fontFamily: font.bodyBold, fontSize: 16, color: '#FFF8F5' },
  fine: { marginTop: 12, textAlign: 'center', fontFamily: font.body, fontSize: 11.5, lineHeight: 17.25, color: colors.mutedLabel },
});
