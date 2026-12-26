import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { billingHistory } from '../../data/mock';

// Prototype isSubscription: back, 26px H1 "Your plan", dark plan card
// (padding 18, radius 22), RECEIPTS rows (14/4 padding, #F5E5E2 rule), then
// three stacked buttons (17/16/16 padding, radius 18, 10px apart).
export default function ManagePlan({ navigation }) {
  const bottomPad = useBottomPad(30);
  const pauseSubscription = () =>
    Alert.alert('Pause for a month?', "You'll keep read access but new likes and Gold perks pause until you resume.", [
      { text: 'Never mind', style: 'cancel' },
      { text: 'Pause', onPress: () => Alert.alert('Paused', 'Your plan is paused for 30 days.') },
    ]);

  const cancelSubscription = () =>
    Alert.alert('Cancel subscription?', "You'll lose Gold perks at the end of your current billing period.", [
      { text: 'Keep plan', style: 'cancel' },
      { text: 'Cancel plan', style: 'destructive', onPress: () => Alert.alert('Cancelled', "You won't be charged again.") },
    ]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle title="Your plan" />

        <View style={styles.planCard}>
          <Text style={styles.planKicker}>Lik Gold · monthly</Text>
          <Text style={styles.planPrice}>
            ₹399 <Text style={styles.planPer}>/ month</Text>
          </Text>
          <Text style={styles.planMeta}>Renews 24 Sep 2026 · UPI · aarti@okhdfc</Text>
        </View>

        <Text style={styles.section}>Receipts</Text>
        <View style={styles.receipts}>
          {billingHistory.map((b) => (
            <View key={b.label} style={styles.billRow}>
              <Text style={styles.billLabel}>{b.label}</Text>
              <Text style={styles.billPrice}>{b.price}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity activeOpacity={0.85} style={styles.primary} onPress={() => navigation.navigate('GoldPricing')}>
            <Text style={styles.primaryText}>Switch to yearly · save ₹2,289</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.outline} onPress={pauseSubscription}>
            <Text style={styles.outlineText}>Pause for a month</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.ghost} onPress={cancelSubscription}>
            <Text style={styles.ghostText}>Cancel subscription</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  planCard: { marginTop: 16, padding: 18, borderRadius: 22, backgroundColor: '#2A1F22' },
  planKicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: '#E9A7B2' },
  planPrice: { marginTop: 8, fontFamily: font.heading, fontSize: 26, color: '#F7E9E6' },
  planPer: { fontFamily: font.bodyBold, fontSize: 14, color: 'rgba(247,233,230,0.7)' },
  planMeta: { marginTop: 6, fontFamily: font.body, fontSize: 13, color: 'rgba(247,233,230,0.8)' },
  section: { marginTop: 16, fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, textTransform: 'uppercase', color: colors.mutedLabel },
  receipts: { marginTop: 10 },
  billRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F5E5E2',
  },
  billLabel: { flexShrink: 1, fontFamily: font.bodySemi, fontSize: 13.5, color: colors.ink },
  billPrice: { fontFamily: font.heading, fontSize: 13.5, color: colors.ink },
  actions: { marginTop: 18, gap: 10 },
  primary: { paddingVertical: 17, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center' },
  primaryText: { fontFamily: font.bodyBold, fontSize: 15, color: '#FFF8F5', textAlign: 'center' },
  outline: { paddingVertical: 16, borderRadius: 18, borderWidth: 1.8, borderColor: '#EFD8D5', alignItems: 'center' },
  outlineText: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
  ghost: { paddingVertical: 16, borderRadius: 18, alignItems: 'center' },
  ghostText: { fontFamily: font.bodyBold, fontSize: 14, color: colors.mutedLabel },
});
