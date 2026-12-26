import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, monoFont, useBottomPad } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';

const slots = [
  { id: 1, label: 'Main photo added', filled: true },
  { id: 2, label: 'Photo 2 added', filled: true },
  { id: 3, label: 'Add a full-length shot', filled: false },
  { id: 4, label: 'Add one hobby photo', filled: false },
];

export default function Photos({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [filled, setFilled] = useState(slots.map((s) => s.filled));
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={10} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add 4 photos</Text>
        <Text style={styles.sub}>Face clearly visible in the first one. No group shots, no filters.</Text>
        <View style={styles.grid}>
          {slots.map((s, i) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.slot, filled[i] && styles.slotFilled]}
              onPress={() => setFilled((f) => f.map((v, idx) => (idx === i ? !v : v)))}
            >
              <Text style={styles.slotIcon}>{filled[i] ? '✓' : '+'}</Text>
              <Text style={styles.slotLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Continue" onPress={() => navigation.navigate('Prompts')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: colors.muted, marginTop: 10, marginBottom: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  slot: {
    // two equal columns with a 12px gap (CSS grid 1fr 1fr), ratio .8
    flexBasis: '45%', flexGrow: 1, aspectRatio: 0.804, // .8 inside the 2px border
    borderRadius: radii.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: '#EBD5D2',
    alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colors.card,
  },
  // filled slots stay dashed in the prototype: maroon dashes on #FDEFEC
  slotFilled: { borderColor: colors.primary, backgroundColor: colors.selectedBg },
  slotIcon: { fontSize: 20, lineHeight: 27, color: '#C99CA2' },
  slotLabel: { fontFamily: monoFont, fontSize: 9.5, lineHeight: 12.4, letterSpacing: 0.76, color: '#BFA0A4', textAlign: 'center', textTransform: 'uppercase' },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
