import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, Stripes, monoFont, KeyboardSpace, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { checkContactInfo, contactGuardMessage } from '../../utils/contactGuard';

// Prototype "Post daily status": a light, scrolling page (not a dark modal)
// with a photo slot, a caption, an optional neighbourhood and an audience.
const places = ['No place', 'Sardarpura', 'Clock Tower', 'Mandore Garden', 'Ratanada', 'Umaid Bhawan'];
const audiences = [
  { id: 'matches', label: 'My matches only', sub: "Safest. Only people you've both liked." },
  { id: 'deck', label: 'Anyone in my deck', sub: 'Verified Jodhpur members who could see you anyway.' },
  { id: 'close', label: 'Close list', sub: 'A hand-picked few — pick names after posting.' },
];

export default function PostStatus({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [caption, setCaption] = useState('');
  const [place, setPlace] = useState('No place');
  const [audience, setAudience] = useState('matches');
  const [guardWarning, setGuardWarning] = useState(null);

  const post = () => {
    const guard = checkContactInfo(caption);
    if (guard.blocked) {
      setGuardWarning(contactGuardMessage(guard.reason));
      return;
    }
    navigation.replace('StatusViewer');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardSpace>
      <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <PageBack onPress={() => navigation.goBack()} />
          <Text style={styles.kicker}>Gone in 24 hours</Text>
        </View>
        <PageTitle
          title="Post today's status"
          sub="One photo or line a day. It shows people you're real and active — profiles with a status get 4× more replies."
        />

        <TouchableOpacity activeOpacity={0.85} style={styles.photo} accessibilityLabel="Add a photo or 15 second video">
          <Stripes a="#FBE3DE" b="#F4D5D1" band={12} />
          <Text style={styles.plus}>+</Text>
          <Text style={styles.photoLabel}>{'photo or 15s video\nshot in the app only'}</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Say something about your day…"
          placeholderTextColor="#A48C90"
          value={caption}
          onChangeText={(v) => { setCaption(v); if (guardWarning) setGuardWarning(null); }}
        />
        {guardWarning ? <Text style={styles.guard}>{guardWarning}</Text> : null}

        <Text style={styles.section}>Add a place (optional)</Text>
        <View style={styles.places}>
          {places.map((p) => {
            const on = p === place;
            return (
              <TouchableOpacity
                key={p}
                activeOpacity={0.8}
                onPress={() => setPlace(p)}
                style={[styles.place, on && styles.placeOn]}
              >
                <Text style={[styles.placeText, on && styles.placeTextOn]}>{p}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.note}>
          A place is a neighbourhood, never a live pin or an address. Lik never shares your real-time location with anyone.
        </Text>

        <Text style={styles.section}>Who can see it</Text>
        <View style={styles.audiences}>
          {audiences.map((a) => {
            const on = a.id === audience;
            return (
              <TouchableOpacity
                key={a.id}
                activeOpacity={0.8}
                onPress={() => setAudience(a.id)}
                style={[styles.audience, on && styles.audienceOn]}
              >
                <Text style={styles.audienceLabel}>{a.label}</Text>
                <Text style={styles.audienceSub}>{a.sub}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={post}>
          <Text style={styles.ctaText}>Post status</Text>
        </TouchableOpacity>
      </ScrollView>
      </KeyboardSpace>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 30 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  kicker: { fontFamily: font.heading, fontSize: 11, letterSpacing: 0.88, textTransform: 'uppercase', color: colors.mutedLabel },
  photo: {
    marginTop: 18, width: '100%', aspectRatio: 1.135, // 1.15 inside the 2px border
    borderRadius: 24, overflow: 'hidden',
    borderWidth: 2, borderStyle: 'dashed', borderColor: '#E4B9BC', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  plus: { fontSize: 24, color: '#C99CA2' },
  photoLabel: { fontFamily: monoFont, fontSize: 10, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase', color: '#BFA0A4', textAlign: 'center' },
  input: {
    marginTop: 14, width: '100%', paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16,
    borderWidth: 1.6, borderColor: '#F0DCD9', backgroundColor: '#FFFFFF',
    fontFamily: font.bodySemi, fontSize: 14.5, color: colors.ink,
  },
  guard: { marginTop: 8, fontFamily: font.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.primaryDark },
  section: {
    marginTop: 20, fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, textTransform: 'uppercase', color: colors.mutedLabel,
  },
  places: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  place: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.6, borderColor: '#F0DCD9', backgroundColor: '#FFFFFF' },
  placeOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  placeText: { fontFamily: font.bodyBold, fontSize: 13, color: '#4A3A3E' },
  placeTextOn: { color: '#FFF8F5' },
  note: { marginTop: 10, fontFamily: font.body, fontSize: 11.5, lineHeight: 17, color: colors.mutedLabel },
  audiences: { marginTop: 10, gap: 9 },
  audience: { paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1.8, borderColor: '#F0DCD9', backgroundColor: '#FFFFFF', gap: 4 },
  audienceOn: { borderColor: colors.primary, backgroundColor: '#FDEFEC' },
  audienceLabel: { fontFamily: font.bodyBold, fontSize: 14.5, color: colors.ink },
  audienceSub: { fontFamily: font.body, fontSize: 12, lineHeight: 17, color: colors.muted },
  cta: { marginTop: 20, width: '100%', paddingVertical: 18, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center' },
  ctaText: { fontFamily: font.bodyBold, fontSize: 16, color: '#FFF8F5' },
});
