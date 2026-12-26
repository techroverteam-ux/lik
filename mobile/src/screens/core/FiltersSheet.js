import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BottomSheet, LikToggle, PrimaryButton } from '../../components/UI';
import SingleSlider from '../../components/Slider';
import { colors, font } from '../../theme/theme';

// Prototype "Filters sheet": a bottom sheet over Discover (presented as a
// transparentModal), not a full-screen page.
export default function FiltersSheet({ navigation }) {
  const [ageMax, setAgeMax] = useState(32);
  const [dist, setDist] = useState(12);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const close = () => navigation.goBack();

  return (
    <BottomSheet onClose={close}>
      <Text style={styles.title}>Filters</Text>
      <View style={styles.fields}>
        <View>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Age</Text>
            <Text style={[styles.label, styles.value]}>24 – {ageMax}</Text>
          </View>
          <SingleSlider min={22} max={45} value={ageMax} onChange={setAgeMax} style={styles.slider} />
        </View>
        <View>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Distance</Text>
            <Text style={[styles.label, styles.value]}>{dist} km</Text>
          </View>
          <SingleSlider min={2} max={60} value={dist} onChange={setDist} style={styles.slider} />
        </View>
        <View style={styles.verifiedRow}>
          <Text style={styles.verifiedText}>Verified only</Text>
          <LikToggle value={verifiedOnly} onValueChange={setVerifiedOnly} />
        </View>
      </View>
      <PrimaryButton title="Show results" onPress={close} style={styles.cta}>
        <Text style={styles.ctaText}>Show results</Text>
      </PrimaryButton>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: 20, letterSpacing: -0.4, color: colors.ink },
  fields: { marginTop: 18, gap: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: font.heading, fontSize: 12, letterSpacing: 0.72, color: colors.mutedLabel, textTransform: 'uppercase' },
  value: { color: colors.ink },
  slider: { marginTop: 17, marginBottom: 10 },
  verifiedRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#FDF0ED',
  },
  verifiedText: { fontFamily: font.bodyBold, fontSize: 14, color: colors.ink },
  ctaText: { fontFamily: font.bodyBold, fontSize: 15.5, color: '#FFF8F5' },
  cta: { marginTop: 20, paddingVertical: 17, borderRadius: 18 },
});
