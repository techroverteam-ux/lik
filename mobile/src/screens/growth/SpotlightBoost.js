import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomSheet } from '../../components/UI';
import { colors, font } from '../../theme/theme';

// Prototype "Spotlight boost": a bottom sheet over Discover
// (scrim .55, 24px padding), with two #FDF0ED stat tiles.
const stats = [
  { label: 'more views', value: '11×' },
  { label: 'duration', value: '30 min' },
];

export default function SpotlightBoost({ navigation }) {
  const close = () => navigation.goBack();
  return (
    <BottomSheet onClose={close} scrim="rgba(42,31,34,0.55)" padTop={24}>
      <Text style={sheet.title}>Spotlight boost</Text>
      <Text style={sheet.sub}>
        Go to the top of Jodhpur's deck for 30 minutes. Best between 8–10 pm — that's when most people here swipe.
      </Text>
      <View style={styles.statsRow}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>
      <View style={[sheet.actions, { marginTop: 16 }]}>
        <TouchableOpacity style={sheet.primary} activeOpacity={0.85} onPress={close}>
          <Text style={sheet.primaryText}>Boost now · ₹49</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={sheet.secondary}
          activeOpacity={0.7}
          onPress={() => { navigation.goBack(); navigation.navigate('GoldPricing'); }}
        >
          <Text style={sheet.secondaryText}>Gold includes 1 free every week</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

// Shared with OutOfLikes: the prototype's sheet title/sub and button pair.
export const sheet = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: 22, letterSpacing: -0.55, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 13.5, lineHeight: 21, color: colors.muted, marginTop: 9 },
  actions: { gap: 10, marginTop: 18 },
  primary: { paddingVertical: 17, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center' },
  primaryText: { fontFamily: font.heading, fontSize: 15.5, color: '#FFF8F5' },
  secondary: { paddingVertical: 16, borderRadius: 18, borderWidth: 1.8, borderColor: '#EFD8D5', alignItems: 'center' },
  secondaryText: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
});

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  statCard: { flex: 1, padding: 14, borderRadius: 16, backgroundColor: '#FDF0ED', alignItems: 'center' },
  statValue: { fontFamily: font.heading, fontSize: 19, color: colors.primary },
  statLabel: {
    fontFamily: font.heading, fontSize: 10.5, letterSpacing: 0.53, textTransform: 'uppercase',
    color: colors.mutedLabel, marginTop: 3,
  },
});
