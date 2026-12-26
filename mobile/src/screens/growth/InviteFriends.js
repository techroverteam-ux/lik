import React from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { invites } from '../../data/mock';

const statusColor = (s) => (s === 'Verified' ? '#3F7D5F' : s === 'Signed up' ? '#B98A21' : '#A48C90');
const INVITE_LINK = 'https://lik.app/invite/AARTI42';

// Prototype isInvite: back, 27px H1 + 14px sub, #FDF0ED code card
// (padding 18, radius 20), WhatsApp (17px pad) + Copy link (16px pad,
// 1.8px #EFD8D5) buttons at radius 18, YOUR INVITES rows, dark summary.
export default function InviteFriends({ navigation }) {
  const bottomPad = useBottomPad(30);
  const shareLink = async () => {
    try {
      await Share.share({
        message: `Join me on Lik — verified matches in Jodhpur only. ${INVITE_LINK}`,
        url: Platform.OS === 'ios' ? INVITE_LINK : undefined,
      });
    } catch (e) {
      // share sheet dismissed
    }
  };
  const copyLink = () => Alert.alert('Link copied', INVITE_LINK);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <PageBack onPress={() => navigation.goBack()} />
        <PageTitle
          title="Invite friends"
          size={27}
          subSize={14}
          sub="Lik only works if Jodhpur is on it. Every friend who verifies gets you both 7 days of Gold — free."
        />

        <View style={styles.codeCard}>
          <Text style={styles.codeKicker}>Your code</Text>
          <Text style={styles.code}>AARTI42</Text>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity activeOpacity={0.85} style={styles.primary} onPress={shareLink}>
            <Text style={styles.primaryText}>Share on WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} style={styles.outline} onPress={copyLink}>
            <Text style={styles.outlineText}>Copy link</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>Your invites</Text>
        <View style={styles.list}>
          {invites.map((inv) => (
            <View key={inv.name} style={styles.inviteRow}>
              <Text style={styles.inviteName}>{inv.name}</Text>
              <Text style={[styles.inviteStatus, { color: statusColor(inv.status) }]}>{inv.status}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryText}>2 verified · 14 days of Gold earned. Next reward at 3 invites.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  codeCard: { marginTop: 20, padding: 18, borderRadius: 20, backgroundColor: '#FDF0ED', alignItems: 'center' },
  codeKicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: colors.mutedLabel },
  code: { marginTop: 8, fontFamily: font.heading, fontSize: 30, letterSpacing: 1.8, color: colors.primary },
  buttons: { marginTop: 14, gap: 10 },
  primary: { paddingVertical: 17, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center' },
  primaryText: { fontFamily: font.bodyBold, fontSize: 15.5, color: '#FFF8F5' },
  outline: { paddingVertical: 16, borderRadius: 18, borderWidth: 1.8, borderColor: '#EFD8D5', alignItems: 'center' },
  outlineText: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
  section: { marginTop: 22, fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, textTransform: 'uppercase', color: colors.mutedLabel },
  list: { marginTop: 10 },
  inviteRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F5E5E2',
  },
  inviteName: { flexShrink: 1, fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
  inviteStatus: { fontFamily: font.heading, fontSize: 12.5 },
  summary: { marginTop: 18, paddingVertical: 16, paddingHorizontal: 17, borderRadius: 18, backgroundColor: '#2A1F22' },
  summaryText: { fontFamily: font.body, fontSize: 13.5, lineHeight: 20.9, color: '#F7E9E6' },
});
