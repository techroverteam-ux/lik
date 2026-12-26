import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, Stripes, monoFont, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

export default function SelfieMatch({ navigation }) {
  const bottomPad = useBottomPad(36);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={6} total={13} />
      {/* Scrolls on short phones, so nothing slides under the button. */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Now a quick selfie</Text>
        <Text style={styles.sub}>Match the pose on screen so we know it's really you. This is what earns your blue tick.</Text>
        <View style={styles.circleWrap}>
          <View style={styles.circle}>
            <Stripes style={{ borderRadius: 127 }} />
            <Text style={styles.circleLabel}>camera feed</Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Take selfie" onPress={() => navigation.navigate('Verified')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 28, paddingTop: 0, paddingBottom: 16 },
  title: { fontFamily: font.heading, fontSize: 29, letterSpacing: -0.87, lineHeight: 33, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 22.4, color: colors.muted, marginTop: 10, marginBottom: 24 },
  circleWrap: { alignItems: 'center' },
  circle: {
    // Prototype: a 230×290 oval plus a 3px dashed border outside it.
    width: 236,
    height: 296,
    borderRadius: 130,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: '#E4B9BC',
    backgroundColor: '#FBE3DE',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleLabel: { fontFamily: monoFont, letterSpacing: 1.05, fontSize: 10.5, color: '#BFA0A4', textTransform: 'uppercase' },
  footer: { paddingHorizontal: 28, paddingBottom: 36 },
});
