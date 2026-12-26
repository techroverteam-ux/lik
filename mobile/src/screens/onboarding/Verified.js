import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

export default function Verified({ navigation }) {
  const bottomPad = useBottomPad(40);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={[styles.content, { paddingBottom: bottomPad }]}>
        <View style={styles.badge}>
          <Ionicons name="checkmark" size={42} color="#FFF8F5" />
        </View>
        <Text style={styles.title}>You're verified</Text>
        <Text style={styles.sub}>Aarti M. · 26 · Jodhpur. Your blue tick is live. Now let's build the profile people actually see.</Text>
        <PrimaryButton title="Build my profile" style={styles.cta} onPress={() => navigation.navigate('Basics')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingTop: 7, paddingBottom: 40 },
  badge: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontFamily: font.heading, fontSize: 30, letterSpacing: -0.9, color: colors.ink, marginTop: 22 },
  sub: { fontFamily: font.body, fontSize: 14.5, lineHeight: 23.2, color: colors.muted, textAlign: 'center', marginTop: 12, maxWidth: 244 },
  cta: { width: '100%', marginTop: 30 },
});
