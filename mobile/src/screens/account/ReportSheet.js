import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomSheet } from '../../components/UI';
import { colors, font } from '../../theme/theme';

// Prototype "Report sheet": a bottom sheet over the profile/chat with five
// bordered reason buttons. Tapping a reason files the report and closes it.
const reasons = [
  'Fake profile or photos',
  'Asking for money',
  'Abusive or vulgar messages',
  'Under 18',
  'Met and behaved badly',
];

export default function ReportSheet({ navigation }) {
  const close = () => navigation.goBack();
  return (
    <BottomSheet onClose={close}>
      <Text style={styles.title}>Report or block</Text>
      <Text style={styles.sub}>Reviewed by our Jodhpur team within 24 hours. They're never told who reported.</Text>
      <View style={styles.list}>
        {reasons.map((r) => (
          <TouchableOpacity key={r} style={styles.reason} activeOpacity={0.7} onPress={close} accessibilityRole="button">
            <Text style={styles.reasonText}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.cancel} activeOpacity={0.7} onPress={close} accessibilityRole="button">
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: 20, letterSpacing: -0.4, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 8 },
  list: { marginTop: 16, gap: 9 },
  reason: {
    paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16,
    borderWidth: 1.6, borderColor: '#F0DCD9', backgroundColor: '#FFFFFF',
  },
  reasonText: { fontFamily: font.bodySemi, fontSize: 14, color: colors.ink },
  cancel: {
    marginTop: 16, paddingVertical: 16, borderRadius: 18, borderWidth: 1.8, borderColor: '#EFD8D5', alignItems: 'center',
  },
  cancelText: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
});
