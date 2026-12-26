import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Stripes } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { likesYouCount, likesGrid } from '../../data/mock';

// Prototype "Likes you": 2-column grid (12px gaps, .82 aspect, 20px radius).
// The first like is unlocked (name + area over a dark fade); the rest are
// blurred with a white "Unlock" pill. A dark Lik Gold card follows.
export default function LikesYou({ navigation }) {
  const goGold = () => navigation.navigate('GoldPricing');
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Likes you</Text>
        <Text style={styles.sub}>{likesYouCount} people liked you this week</Text>
        <View style={styles.grid}>
          {likesGrid.map((l, i) => (
            <View key={i} style={styles.cell}>
              <Stripes a="#FBE3DE" b="#F2CFCB" band={10} />
              {l.locked ? (
                Platform.OS === 'web' ? (
                  <View style={[StyleSheet.absoluteFill, styles.webBlur]} />
                ) : (
                  <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
                )
              ) : null}
              <LinearGradient colors={['transparent', 'rgba(42,31,34,0.72)']} style={styles.caption}>
                {l.label ? <Text style={styles.captionText} numberOfLines={2}>{l.label}</Text> : null}
              </LinearGradient>
              {l.locked ? (
                <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={0.85} onPress={goGold} accessibilityLabel="Unlock">
                  <View style={styles.unlockWrap}>
                    <Text style={styles.unlock}>Unlock</Text>
                  </View>
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
        </View>
        <View style={styles.goldCard}>
          <Text style={styles.goldKicker}>Lik Gold</Text>
          <Text style={styles.goldBody}>See everyone who liked you, unlimited likes, and one Spotlight a week.</Text>
          <TouchableOpacity style={styles.goldBtn} activeOpacity={0.85} onPress={goGold}>
            <Text style={styles.goldBtnText}>See plans</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 24 },
  title: { fontFamily: font.heading, fontSize: 24, letterSpacing: -0.72, color: colors.ink },
  sub: { fontFamily: font.bodySemi, fontSize: 12.5, color: colors.mutedLabel, marginTop: 5 },
  grid: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: '47.5%', flexGrow: 1, flexBasis: '40%', aspectRatio: 0.82, borderRadius: 20, overflow: 'hidden', justifyContent: 'flex-end' },
  webBlur: { backgroundColor: 'rgba(246,216,212,0.55)', backdropFilter: 'blur(11px)' },
  caption: { width: '100%', paddingVertical: 11, paddingHorizontal: 12 }, // no label (locked) = a 22px fade, as in the prototype
  captionText: { fontFamily: font.bodyBold, fontSize: 13, color: '#FFF8F5' },
  unlockWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  unlock: {
    backgroundColor: 'rgba(255,248,245,0.95)', color: colors.ink, fontFamily: font.heading, fontSize: 11.5,
    paddingVertical: 9, paddingHorizontal: 13, borderRadius: 999, overflow: 'hidden',
  },
  goldCard: { marginTop: 20, padding: 20, borderRadius: 22, backgroundColor: '#2A1F22' },
  goldKicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: '#E9A7B2' },
  goldBody: { marginTop: 9, fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: '#F7E9E6', opacity: 0.88 },
  goldBtn: { marginTop: 16, width: '100%', paddingVertical: 16, borderRadius: 16, backgroundColor: '#FFF8F5', alignItems: 'center' },
  goldBtnText: { fontFamily: font.heading, fontSize: 14.5, color: colors.ink },
});
