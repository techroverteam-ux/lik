import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font, radii } from '../../theme/theme';

export default function MobileNumber({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [phone, setPhone] = useState('98290 12345');
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={1} total={13} />
      {/* Lifts "Send code" above the keypad, which has no return key. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Your mobile number</Text>
        <Text style={styles.sub}>We send a 6-digit code. Your number is never shown on your profile.</Text>
        <View style={styles.row}>
          <View style={styles.flagBox}>
            <Text style={styles.flagText}>🇮🇳 +91</Text>
          </View>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={styles.input}
          />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Send code" onPress={() => navigation.navigate('OtpCode')} />
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 29, letterSpacing: -0.87, lineHeight: 33, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: colors.muted, marginTop: 10, marginBottom: 26 },
  row: { flexDirection: 'row', gap: 10 },
  flagBox: {
    borderWidth: 1.6,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 15,
    paddingVertical: 17,
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  flagText: { fontFamily: font.bodyBold, fontSize: 15.5, color: colors.ink },
  input: {
    flex: 1,
    minWidth: 0, // lets the field shrink so the buttons beside it stay on screen at 320pt
    borderWidth: 1.6,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 17,
    fontFamily: font.bodySemi,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.card,
  },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
