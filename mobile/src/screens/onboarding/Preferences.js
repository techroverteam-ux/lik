import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, Chip, ToggleRow, useBottomPad } from '../../components/UI';
import SingleSlider from '../../components/Slider';
import { colors, font } from '../../theme/theme';

const communityOptions = ['No preference', 'Same community', 'Ask later'];
const dealBreakerOptions = [
  'Non-smoker only',
  'Teetotaller only',
  'Vegetarian only',
  'Never married only',
  'Graduate or above',
  'Lives in Jodhpur city',
];

export default function Preferences({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [community, setCommunity] = useState('No preference');
  const [dealBreakers, setDealBreakers] = useState(['Non-smoker only']);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [ageMax, setAgeMax] = useState(32);
  const [dist, setDist] = useState(12);

  const toggleDealBreaker = (o) => {
    setDealBreakers((cur) => (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]));
  };

  const Label = ({ children, value }) => (
    <View style={styles.labelRow}>
      <Text style={styles.label}>{children}</Text>
      {value ? <Text style={[styles.label, { color: colors.ink }]}>{value}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={13} total={13} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <Text style={styles.title}>Who should we show you?</Text>

        <View style={styles.groups}>
          <View>
            <Label value={`24 – ${ageMax}`}>Age</Label>
            <SingleSlider min={22} max={45} value={ageMax} onChange={setAgeMax} style={styles.slider} />
          </View>

          <View>
            <Label value={`${dist} km`}>Distance</Label>
            <SingleSlider min={2} max={60} value={dist} onChange={setDist} style={styles.slider} />
          </View>

          <View>
            <Label>Community preference</Label>
            <View style={styles.communityRow}>
              {communityOptions.map((o) => (
                <Chip
                  key={o}
                  label={o}
                  variant="soft"
                  selected={community === o}
                  onPress={() => setCommunity(o)}
                  style={styles.communityChip}
                  textStyle={styles.communityChipText}
                />
              ))}
            </View>
            <Text style={styles.helper}>Optional and never shown as a filter badge on your profile.</Text>
          </View>

          <View>
            <Label>Deal-breakers</Label>
            <View style={styles.wrap}>
              {dealBreakerOptions.map((o) => (
                <Chip key={o} label={o} selected={dealBreakers.includes(o)} onPress={() => toggleDealBreaker(o)} />
              ))}
            </View>
            <Text style={styles.helper}>Profiles that don't match a deal-breaker never enter your deck.</Text>
          </View>

          <ToggleRow title="Verified profiles only" value={verifiedOnly} onValueChange={setVerifiedOnly} tinted style={{ marginBottom: 0 }} />
        </View>

        <PrimaryButton
          title="Start meeting people"
          style={{ marginTop: 26 }}
          onPress={() => navigation.getParent()?.replace('Main')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 36 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink },
  groups: { marginTop: 22, gap: 18 },
  // 12px / 800 / .06em uppercase, value on the right in ink
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: font.heading, fontSize: 12, letterSpacing: 0.72, color: colors.mutedLabel, textTransform: 'uppercase' },
  slider: { marginTop: 17, marginBottom: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  communityRow: { flexDirection: 'row', gap: 9, marginTop: 10 },
  communityChip: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 15, paddingVertical: 14, paddingHorizontal: 6 },
  communityChipText: { fontSize: 13, textAlign: 'center' },
  helper: { fontFamily: font.body, fontSize: 11.5, color: colors.mutedLabel, marginTop: 9, lineHeight: 17 },
});
