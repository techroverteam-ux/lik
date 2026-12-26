import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, font } from '../../theme/theme';
import { findProfile } from '../../data/mock';

// Rendered as a transparentModal (see RootNavigator) so Discover stays
// visible underneath a blurred backdrop — matches the artifact's light
// "sheet over the deck" treatment rather than a full-screen takeover.
export default function MatchMoment({ navigation, route }) {
  const person = findProfile(route?.params?.personId);

  return (
    <View style={styles.overlay}>
      <BlurView intensity={10} tint="default" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, styles.scrim]} />
      <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => navigation.goBack()} />
      <View style={styles.sheet}>
        <View style={styles.heartCircle}>
          <Text style={styles.heartEmoji}>♥</Text>
        </View>
        <Text style={styles.title}>It's a match</Text>
        <Text style={styles.sub}>{person.name} liked you too. Say something better than "hi".</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.sendBtn} activeOpacity={0.85} onPress={() => navigation.replace('Conversation', { personId: person.id })}>
            <Text style={styles.sendText}>Send a message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.keepBtn} activeOpacity={0.7} onPress={() => navigation.goBack()}>
            <Text style={styles.keepText}>Keep browsing</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  // rgba(42,31,34,.62) over a 3px blur of the deck
  scrim: { backgroundColor: 'rgba(42,31,34,0.62)' },
  sheet: { width: '100%', backgroundColor: '#FFF8F5', borderRadius: 32, paddingVertical: 30, paddingHorizontal: 26, alignItems: 'center' },
  heartCircle: {
    width: 78, height: 78, borderRadius: 39, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  heartEmoji: { color: '#FFF8F5', fontSize: 34 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, color: colors.ink, marginTop: 18, textAlign: 'center' },
  sub: { fontFamily: font.body, fontSize: 14.5, lineHeight: 22.475, color: colors.muted, textAlign: 'center', marginTop: 10 },
  actions: { width: '100%', gap: 10, marginTop: 22 },
  sendBtn: { paddingVertical: 17, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center' },
  sendText: { fontFamily: font.bodyBold, fontSize: 15.5, color: '#FFF8F5' },
  keepBtn: { paddingVertical: 16, borderRadius: 18, borderWidth: 1.8, borderColor: '#EFD8D5', alignItems: 'center' },
  keepText: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
});
