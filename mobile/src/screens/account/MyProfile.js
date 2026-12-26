import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stripes } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';
import { me } from '../../data/mock';

const PROFILE_STRENGTH = 72;

// The prototype's "My profile" menu, in its order and with its meta values.
// Rows the prototype sends into onboarding steps (photos, lifestyle,
// preferences) open Edit profile here, which holds the same fields.
const settingsRows = [
  { label: 'Edit photos & prompts', meta: '4 photos', go: 'EditProfile' },
  { label: 'Lifestyle & work answers', meta: '8 of 8', go: 'EditProfile' },
  { label: 'Daily status', meta: 'Matches only', go: 'PostStatus' },
  { label: "Who I'm looking for", meta: 'Marriage-minded', go: 'EditProfile' },
  { label: 'Verification', meta: 'Verified', alert: ['Verified', 'Your ID and selfie are verified. Your blue tick is live.'] },
  { label: 'Lik Gold', meta: 'Free plan', go: 'GoldPricing' },
  { label: 'Safety centre', meta: '', go: 'SafetyCentre' },
  { label: 'Saathi — AI assistant', meta: 'Voice on', go: 'SaathiChat' },
  { label: 'Spotlight boost', meta: '₹49', go: 'SpotlightBoost' },
  { label: 'Invite friends', meta: '2 verified', go: 'InviteFriends' },
  { label: 'Moderation panel', meta: 'Team only', go: 'AdminPanel' },
  { label: 'Share with family', meta: '7-day link', go: 'ShareWithFamily' },
  { label: 'Kundli matching', meta: 'Off', go: 'KundliMatch' },
  { label: 'Manage plan', meta: 'Gold monthly', go: 'ManagePlan' },
  { label: 'Help & support', meta: '', go: 'HelpSupport' },
  { label: 'Pause my profile', meta: '', alert: ['Pause your profile?', "You won't be shown in Discover until you unpause. Your matches and chats stay."] },
];

export default function MyProfile({ navigation }) {
  const logOut = () => {
    Alert.alert('Log out?', "You'll need to verify your phone number again to sign back in.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Onboarding' }] }),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileRow}>
          <View style={styles.avatar}><Stripes a="#FBE3DE" b="#F2CFCB" band={8} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{me.name}, {me.age}</Text>
            {me.verified && (
              <Text style={styles.verifiedText}>✓ ID & selfie verified</Text>
            )}
            <Text style={styles.sub}>{me.area}, {me.city}</Text>
          </View>
        </View>

        <View style={styles.strengthCard}>
          <View style={styles.strengthRow}>
            <Text style={styles.strengthLabel}>Profile strength</Text>
            <Text style={styles.strengthPct}>{PROFILE_STRENGTH}%</Text>
          </View>
          <View style={styles.strengthTrack}>
            <View style={[styles.strengthFill, { width: `${PROFILE_STRENGTH}%` }]} />
          </View>
          <Text style={styles.strengthTip}>Add a 4th photo to appear 2× more often.</Text>
        </View>

        <View style={styles.list}>
          {settingsRows.map((r) => (
            <TouchableOpacity
              key={r.label}
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => (r.alert ? Alert.alert(r.alert[0], r.alert[1]) : navigation.navigate(r.go))}
            >
              <Text style={styles.rowLabel} numberOfLines={1}>{r.label}</Text>
              <Text style={styles.rowMeta} numberOfLines={1}>{r.meta ? `${r.meta} ›` : '›'}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.row} onPress={logOut}>
            <Text style={[styles.rowLabel, styles.logOutLabel]}>Log out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 24 },
  profileRow: { flexDirection: 'row', gap: 15, alignItems: 'center' },
  // 76px circle + 2.5px ring outside it
  avatar: { width: 81, height: 81, borderRadius: 40.5, overflow: 'hidden', borderWidth: 2.5, borderColor: colors.primary },
  name: { fontFamily: font.heading, fontSize: 22, letterSpacing: -0.66, color: colors.ink },
  verifiedText: { fontFamily: font.bodyBold, fontSize: 12.5, color: colors.success, marginTop: 4 },
  sub: { fontFamily: font.body, fontSize: 12.5, color: colors.mutedLabel, marginTop: 3 },
  strengthCard: { marginTop: 18, paddingVertical: 16, paddingHorizontal: 17, borderRadius: 20, backgroundColor: '#FDF0ED' },
  strengthRow: { flexDirection: 'row', justifyContent: 'space-between' },
  strengthLabel: { fontFamily: font.bodyBold, fontSize: 13, color: colors.ink },
  strengthPct: { fontFamily: font.bodyBold, fontSize: 13, color: colors.primary },
  strengthTrack: { height: 6, borderRadius: 99, backgroundColor: '#F3D8D4', marginTop: 9, overflow: 'hidden' },
  strengthFill: { height: 6, borderRadius: 99, backgroundColor: colors.primary },
  strengthTip: { fontFamily: font.body, fontSize: 12, color: colors.muted, marginTop: 9 },
  list: { marginTop: 18 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10,
    paddingVertical: 16, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F5E5E2',
  },
  rowLabel: { flexShrink: 1, fontFamily: font.bodySemi, fontSize: 14.5, color: colors.ink },
  rowMeta: { flexShrink: 0, fontFamily: font.bodyBold, fontSize: 13, color: colors.mutedLabel },
  logOutLabel: { color: colors.primary },
});
