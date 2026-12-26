import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PageBack, Stripes, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { conversation, quickReplies, chats } from '../../data/mock';
import { checkContactInfo, contactGuardMessage } from '../../utils/contactGuard';

// Prototype "Conversation": header with 34px circles, the "You matched
// today" pill, the full thread in #FDEFEC / maroon bubbles (20px radius,
// 6px on the tail corner), "Seen 9:44", a typing bubble, quick-reply chips
// and the ● / ↑ 50px round buttons.
const WAVE = [8, 14, 19, 11, 16, 20, 9, 13, 18, 10, 15, 7, 12, 17];

function Bubble({ m }) {
  const me = m.from === 'me';
  // Prototype bubbles are content-box: max-width 76% of the 20px-padded
  // thread plus 15px padding each side. RN is border-box, so add the 30px.
  const maxWidth = 0.76 * (useWindowDimensions().width - 40) + 30;
  const dot = me ? '#FFF8F5' : colors.primary;
  return (
    <View style={[styles.bubble, { maxWidth }, me ? styles.bubbleMe : styles.bubbleThem]}>
      {m.voice ? (
        <View style={styles.voiceRow}>
          <View style={[styles.voicePlay, { backgroundColor: dot }]}>
            <Text style={[styles.voicePlayGlyph, { color: me ? colors.primary : '#FDEFEC' }]}>▶</Text>
          </View>
          <View style={styles.wave}>
            {WAVE.map((h, i) => <View key={i} style={[styles.waveBar, { height: h, backgroundColor: dot }]} />)}
          </View>
          <Text style={[styles.voiceDur, { color: me ? '#FFF8F5' : colors.ink }]}>{m.dur || '0:14'}</Text>
        </View>
      ) : (
        <Text style={[styles.bubbleText, me && styles.bubbleTextMe]}>{m.text}</Text>
      )}
    </View>
  );
}

export default function Conversation({ navigation, route }) {
  const bottomPad = useBottomPad(26);
  const personId = route?.params?.personId || 'aarushi';
  const person = chats.find((c) => c.id === personId) || chats[0];
  const [messages, setMessages] = useState(conversation[personId] || conversation.aarushi);
  const [text, setText] = useState('');
  const [guardWarning, setGuardWarning] = useState(null);
  const scrollRef = useRef(null);

  const push = (m) => setMessages((prev) => prev.concat([{ id: Date.now(), from: 'me', ...m }]));

  const send = (value = text) => {
    if (!value.trim()) return;
    const guard = checkContactInfo(value);
    if (guard.blocked) {
      setGuardWarning(contactGuardMessage(guard.reason));
      return;
    }
    setGuardWarning(null);
    push({ text: value });
    if (value === text) setText('');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={styles.header}>
          <PageBack onPress={() => navigation.goBack()} />
          <View style={styles.avatar}><Stripes a="#FBE3DE" b="#F2CFCB" band={6} /></View>
          <View style={styles.headerText}>
            <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
            <Text style={styles.online}>Online now</Text>
          </View>
          <TouchableOpacity style={styles.circle} onPress={() => navigation.navigate('VideoCall', { personId })} accessibilityLabel="Video call">
            <Text style={styles.circleGlyph}>▷</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.circle} onPress={() => navigation.navigate('SafetyCentre')} accessibilityLabel="Safety">
            <Text style={styles.circleGlyph}>⚑</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })} // keep the last message in view when the keyboard opens
        >
          <Text style={styles.matchedPill}>You matched today, 9:12 am</Text>
          {messages.map((m) => <Bubble key={m.id} m={m} />)}
          <Text style={styles.seen}>Seen 9:44</Text>
          <View style={styles.typing}>
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
          </View>
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.quickRow}>
          {quickReplies.map((q) => (
            <TouchableOpacity
              key={q}
              style={styles.quickChip}
              activeOpacity={0.75}
              onPress={() => (q === 'Send a voice note' ? push({ voice: true, dur: '0:14' }) : send(q))}
            >
              <Text style={styles.quickText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {guardWarning ? (
          <View style={styles.guardBanner}>
            <Ionicons name="shield-checkmark" size={15} color={colors.primaryDark} />
            <Text style={styles.guardText}>{guardWarning}</Text>
          </View>
        ) : null}

        <View style={[styles.inputRow, { paddingBottom: bottomPad }]}>
          <TextInput
            style={styles.input}
            placeholder={`Message ${person.name}…`}
            placeholderTextColor="#A48C90"
            value={text}
            onChangeText={(v) => { setText(v); if (guardWarning) setGuardWarning(null); }}
            onSubmitEditing={() => send()}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.voiceBtn} onPress={() => push({ voice: true, dur: '0:14' })} accessibilityLabel="Send a voice note">
            <Text style={styles.voiceBtnGlyph}>●</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendBtn} onPress={() => send()} accessibilityLabel="Send">
            <Text style={styles.sendGlyph}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 7, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: '#F3E2DF',
  },
  avatar: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden' },
  headerText: { flex: 1, minWidth: 0 },
  name: { fontFamily: font.bodyBold, fontSize: 15.5, color: colors.ink },
  online: { fontFamily: font.bodySemi, fontSize: 11.5, color: '#5F9C7A' },
  circle: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FBE6E4', alignItems: 'center', justifyContent: 'center' },
  circleGlyph: { fontFamily: font.heading, fontSize: 14, color: colors.ink },
  messages: { paddingHorizontal: 20, paddingVertical: 18, gap: 10 },
  matchedPill: {
    alignSelf: 'center', fontFamily: font.bodyBold, fontSize: 11, letterSpacing: 0.66, textTransform: 'uppercase',
    color: colors.mutedLabel, backgroundColor: '#FDF0ED', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, overflow: 'hidden',
  },
  bubble: { paddingVertical: 12, paddingHorizontal: 15, borderRadius: 20 },
  bubbleThem: { alignSelf: 'flex-start', backgroundColor: '#FDEFEC', borderBottomLeftRadius: 6 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: font.body, fontSize: 14.5, lineHeight: 21.75, color: colors.ink },
  bubbleTextMe: { color: '#FFF8F5' },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  voicePlay: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  voicePlayGlyph: { fontSize: 11 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 20 },
  waveBar: { width: 2.5, borderRadius: 99 },
  voiceDur: { fontFamily: font.bodyBold, fontSize: 12, opacity: 0.75 },
  seen: { alignSelf: 'flex-end', fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 0.42, color: colors.mutedLabel },
  typing: {
    alignSelf: 'flex-start', flexDirection: 'row', gap: 5, alignItems: 'center', backgroundColor: '#FDEFEC',
    paddingVertical: 13, paddingHorizontal: 16, borderRadius: 20, borderBottomLeftRadius: 6,
  },
  typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#C98F9A' },
  quickRow: { gap: 8, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 8 },
  quickChip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5' },
  quickText: { fontFamily: font.bodyBold, fontSize: 12.5, color: colors.primaryDark },
  guardBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 18, marginBottom: 8,
    backgroundColor: colors.primarySoft, borderRadius: 16, padding: 8,
  },
  guardText: { flex: 1, fontFamily: font.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.primaryDark },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: '#F3E2DF',
  },
  input: {
    flex: 1, minWidth: 0, paddingVertical: 15, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1.6, borderColor: '#F0DCD9',
    backgroundColor: '#FFF8F5', fontFamily: font.body, fontSize: 14.5, color: colors.ink,
  },
  voiceBtn: { flexShrink: 0, width: 50, height: 50, borderRadius: 25, backgroundColor: '#FBE6E4', alignItems: 'center', justifyContent: 'center' },
  voiceBtnGlyph: { fontSize: 11, color: colors.primary },
  sendBtn: { flexShrink: 0, width: 50, height: 50, borderRadius: 25, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sendGlyph: { fontSize: 18, color: '#FFF8F5' },
});
