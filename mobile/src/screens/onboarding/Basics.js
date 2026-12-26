import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, Chip, KeyboardSpace, useBottomPad } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';

export default function Basics({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [gender, setGender] = useState('Woman');
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={8} total={13} />
      <KeyboardSpace>
      <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>The basics</Text>

        <Text style={styles.label}>FIRST NAME</Text>
        <TextInput style={styles.input} defaultValue="Aarti" />

        <Text style={styles.label}>DATE OF BIRTH</Text>
        <View style={styles.staticField}>
          <Text style={styles.staticFieldText}>
            14 · 03 · 2000 <Text style={styles.staticFieldAge}>(26)</Text>
          </Text>
        </View>

        <Text style={styles.label}>I AM</Text>
        <View style={styles.row}>
          {['Woman', 'Man', 'Non-binary'].map((g) => (
            <Chip
              key={g}
              label={g}
              variant="soft"
              selected={gender === g}
              onPress={() => setGender(g)}
              style={styles.genderChip}
              textStyle={styles.genderChipText}
            />
          ))}
        </View>

        <Text style={styles.label}>AREA IN JODHPUR</Text>
        <TextInput style={styles.input} defaultValue="Sardarpura" />
        <PrimaryButton title="Continue" style={{ marginTop: 26 }} onPress={() => navigation.navigate('Intent')} />
      </ScrollView>
      </KeyboardSpace>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 36 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink, marginBottom: 4 },
  // label 11.5/800/.08em; 20px under the title, 16px between fields
  label: { fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, color: colors.mutedLabel, marginBottom: 8, marginTop: 16, textTransform: 'uppercase' },
  input: {
    borderWidth: 1.6, borderColor: colors.border, borderRadius: radii.md,
    paddingHorizontal: 16, paddingVertical: 16,
    fontFamily: font.bodySemi, fontSize: 15.5, color: colors.ink, backgroundColor: colors.card,
  },
  staticField: {
    borderWidth: 1.6, borderColor: colors.border, borderRadius: radii.md,
    paddingHorizontal: 16, paddingVertical: 16, backgroundColor: colors.card,
  },
  staticFieldText: { fontFamily: font.bodySemi, fontSize: 15.5, color: colors.ink },
  staticFieldAge: { color: colors.mutedLabel },
  row: { flexDirection: 'row', gap: 9 },
  genderChip: { flex: 1, alignItems: 'center', borderRadius: 15, paddingVertical: 15, paddingHorizontal: 6 },
  genderChipText: { fontSize: 14 },
});
