import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stripes, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { chats } from '../../data/mock';

// Layout, sizes and copy follow the prototype's "Video call" screen:
// striped dark feed, 104×150 self-view top-right, centred name + "Blurred
// until you both tap Reveal" + timer pill, then ● / Reveal video / ✕.
const LIMIT = 15 * 60;

export default function VideoCall({ navigation, route }) {
  const bottomPad = useBottomPad(26);
  const personId = route?.params?.personId;
  const person = chats.find((c) => c.id === personId);
  const name = person?.name || 'Aarushi';
  const [revealed, setRevealed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(4 * 60 + 18);

  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => Math.min(LIMIT, s + 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.call}>
        <Stripes a="#4A3A3E" b="#3C2F32" band={14} />
        <View style={styles.selfView}>
          <Stripes a="#5C4649" b="#4B3A3D" band={9} />
        </View>

        <View style={styles.center}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.sub}>{revealed ? 'Video revealed' : 'Blurred until you both tap Reveal'}</Text>
          <View style={styles.timer}>
            <Text style={styles.timerText}>{mm}:{ss} · 15 min limit</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.dotBtn, muted && { backgroundColor: 'rgba(255,248,245,0.3)' }]}
            onPress={() => setMuted((m) => !m)}
            accessibilityLabel={muted ? 'Unmute' : 'Mute'}
          >
            <Text style={styles.dotText}>●</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.revealBtn} onPress={() => setRevealed((r) => !r)}>
            <Text style={styles.revealText}>{revealed ? 'Blur video' : 'Reveal video'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.endBtn} onPress={() => navigation.goBack()} accessibilityLabel="End call">
            <Text style={styles.endText}>✕</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.disclaimer, { paddingBottom: bottomPad }]}>
          Calls stay inside Lik — no number is shared. Report from the call and it's reviewed the same day.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingTop: 7 },
  call: { flex: 1, backgroundColor: '#2A1F22', overflow: 'hidden' },
  selfView: {
    position: 'absolute',
    top: 14,
    right: 16,
    width: 104,
    height: 150,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,248,245,0.25)',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24 },
  name: { fontFamily: font.heading, fontSize: 26, letterSpacing: -0.52, color: '#FFF8F5' },
  sub: { fontFamily: font.bodyBold, fontSize: 13, color: '#E9A7B2', textAlign: 'center' },
  timer: { marginTop: 14, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,248,245,0.14)' },
  timerText: { fontFamily: font.bodyBold, fontSize: 12.5, color: '#FFF8F5' },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 22,
    paddingBottom: 34,
  },
  dotBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.6,
    borderColor: 'rgba(255,248,245,0.3)',
    backgroundColor: 'rgba(255,248,245,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: { color: '#FFF8F5', fontSize: 11 },
  revealBtn: { height: 54, paddingHorizontal: 20, borderRadius: 27, backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  revealText: { fontFamily: font.heading, fontSize: 14, color: colors.ink },
  endBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  endText: { color: '#FFF8F5', fontSize: 21 },
  disclaimer: {
    paddingHorizontal: 24,
    paddingBottom: 26,
    textAlign: 'center',
    fontFamily: font.body,
    fontSize: 11,
    lineHeight: 16.5,
    color: 'rgba(255,248,245,0.45)',
  },
});
