import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { saathiVoice } from '../../data/mock';

// Prototype "voice" (Saathi · voice). Literal values from Lik App v2:
// #2A1F22 page; "SAATHI · VOICE" + 0:42 row (6/22/0 under the status
// bar, so 13 here: 7 + the safe-area inset = the prototype's 54px bar); a 170px maroon orb
// with an 18px rgba(180,72,92,.16) ring that breathes (scale 1→1.06, 2.4s)
// and 5 white bars (16/30/44/26/12, 6px wide, 6px apart) that pulse in a
// staggered 1s loop; state label, quoted line and Saathi's caption; then
// the three controls (56 mute · "Switch to text" · 66 ✕) and the privacy note.
const BARS = [16, 30, 44, 26, 12];

function useLoop(duration, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const half = { duration: duration / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true };
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, ...half }),
      Animated.timing(v, { toValue: 0, ...half }),
    ]));
    const t = setTimeout(() => loop.start(), delay);
    return () => { clearTimeout(t); loop.stop(); };
  }, [v, duration, delay]);
  return v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
}

function Bar({ h, i }) {
  const scale = useLoop(1000, i * 120);
  return <Animated.View style={[styles.bar, { height: h, transform: [{ scale }] }]} />;
}

export default function SaathiVoice({ navigation }) {
  const bottomPad = useBottomPad(26);
  // The three controls need ~308pt plus 48pt of side padding; below 360pt
  // wide the gaps, padding and pill tighten so they fit at 320pt.
  const { width, height } = useWindowDimensions();
  const narrow = width < 360;
  // On short phones (iPhone SE / 568–667pt) the 170px orb and its 18px ring
  // would run into the top row, so use a 136px orb with a 14px ring.
  const short = height < 700;
  // iPhone SE 1st gen (568pt less the 20pt status bar): smaller still.
  const tiny = height < 600;
  const [muted, setMuted] = useState(false);
  const orbScale = useLoop(2400);
  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main', { screen: 'SaathiChat' }));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="light" />
      <View style={styles.topRow}>
        <Text style={styles.kicker}>Saathi · voice</Text>
        <Text style={styles.timer}>{saathiVoice.timer}</Text>
      </View>

      <View style={[styles.middle, short && styles.middleSm, tiny && styles.middleXs]}>
        <Animated.View style={[styles.orbWrap, short && styles.orbWrapSm, tiny && styles.orbWrapXs, { transform: [{ scale: orbScale }] }]}>
          <View style={[styles.orbRing, short && styles.orbRingSm, tiny && styles.orbRingXs]} />
          <LinearGradient colors={['#C9556B', '#8E3247']} start={{ x: 0.3, y: 0.25 }} end={{ x: 0.85, y: 1 }} style={[styles.orb, short && styles.orbSm, tiny && styles.orbXs]}>
            <View style={styles.bars}>
              {BARS.map((h, i) => <Bar key={i} h={h} i={i} />)}
            </View>
          </LinearGradient>
        </Animated.View>
        <View style={styles.copy}>
          <Text style={styles.state}>{muted ? saathiVoice.muted : saathiVoice.listening}</Text>
          <Text style={[styles.line, tiny && styles.lineXs]}>{muted ? saathiVoice.mutedLine : saathiVoice.line}</Text>
          {muted ? null : <Text style={styles.caption}>{saathiVoice.caption}</Text>}
        </View>
      </View>

      <View style={[styles.controls, narrow && styles.controlsSm, short && styles.controlsShort, tiny && styles.controlsTiny]}>
        <TouchableOpacity
          style={[styles.mute, muted && styles.muteOn]}
          onPress={() => setMuted((m) => !m)}
          accessibilityLabel={muted ? 'Unmute' : 'Mute'}
        >
          <Text style={[styles.muteGlyph, muted && styles.muteGlyphX]}>{muted ? '✕' : '●'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.switch, narrow && styles.switchSm]} onPress={back}>
          <Text style={styles.switchText} numberOfLines={1} maxFontSizeMultiplier={1.15}>Switch to text</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.end} onPress={back} accessibilityLabel="End voice">
          <Text style={styles.endGlyph}>✕</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.note, { paddingBottom: bottomPad }]}>
        Saathi never sees your chats with matches. Voice is processed live and not stored.
      </Text>
    </SafeAreaView>
  );
}

const CREAM = '#FFF8F5';
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 13 },
  kicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: '#E9A7B2' },
  timer: { fontFamily: font.bodyBold, fontSize: 12, color: 'rgba(255,248,245,0.6)' },
  middle: { flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center', gap: 26, paddingHorizontal: 30 },
  // The prototype's box-shadow ring (0 0 0 18px) takes no layout space, so it
  // is drawn as an absolute circle behind the 170px orb.
  orbWrap: { width: 170, height: 170, alignItems: 'center', justifyContent: 'center' },
  orbRing: { position: 'absolute', top: -18, left: -18, width: 206, height: 206, borderRadius: 103, backgroundColor: 'rgba(180,72,92,0.16)' },
  orb: { width: 170, height: 170, borderRadius: 85, alignItems: 'center', justifyContent: 'center' },
  orbWrapSm: { width: 136, height: 136 },
  orbRingSm: { top: -14, left: -14, width: 164, height: 164, borderRadius: 82 },
  orbSm: { width: 136, height: 136, borderRadius: 68 },
  middleSm: { gap: 22, paddingTop: 14 },
  controlsShort: { paddingBottom: 24 },
  orbWrapXs: { width: 108, height: 108 },
  orbRingXs: { top: -12, left: -12, width: 132, height: 132, borderRadius: 66 },
  orbXs: { width: 108, height: 108, borderRadius: 54 },
  middleXs: { gap: 18, paddingTop: 12 },
  lineXs: { fontSize: 17, lineHeight: 24.5 },
  controlsTiny: { paddingTop: 10, paddingBottom: 18 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 46 },
  bar: { width: 6, borderRadius: 99, backgroundColor: 'rgba(255,248,245,0.9)' },
  copy: { alignItems: 'center' },
  state: { fontFamily: font.heading, fontSize: 13, letterSpacing: 1.04, textTransform: 'uppercase', color: '#E9A7B2', textAlign: 'center' },
  line: { marginTop: 12, fontFamily: font.bodySemi, fontSize: 19, lineHeight: 27.5, color: CREAM, textAlign: 'center' },
  caption: { marginTop: 12, fontFamily: font.body, fontSize: 13, lineHeight: 19.5, color: 'rgba(255,248,245,0.6)', textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 24, paddingBottom: 34 },
  controlsSm: { gap: 10, paddingHorizontal: 16 },
  mute: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 1.6, borderColor: 'rgba(255,248,245,0.3)',
    backgroundColor: 'rgba(255,248,245,0.12)', alignItems: 'center', justifyContent: 'center',
  },
  muteOn: { backgroundColor: colors.primary },
  // 11px here renders the same small dot as the prototype's 17px ● fallback glyph (as in Conversation).
  muteGlyph: { fontSize: 11, color: CREAM },
  muteGlyphX: { fontSize: 17 },
  switch: {
    flexShrink: 1, height: 56, paddingHorizontal: 22, borderRadius: 28, borderWidth: 1.6, borderColor: 'rgba(255,248,245,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  switchSm: { paddingHorizontal: 14 },
  switchText: { fontFamily: font.heading, fontSize: 14, color: CREAM },
  end: { width: 66, height: 66, borderRadius: 33, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  endGlyph: { fontSize: 22, color: CREAM },
  note: {
    paddingHorizontal: 24, textAlign: 'center', fontFamily: font.body, fontSize: 11, lineHeight: 16.5, color: 'rgba(255,248,245,0.45)',
  },
});
