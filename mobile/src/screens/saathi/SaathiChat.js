import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, font } from '../../theme/theme';
import { saathiStart, saathiChips, saathiFallback } from '../../data/mock';

// Prototype "assistant" (Saathi tab). Literal values from Lik App v2:
// header 0/20/14 with a #F3E2DF rule, 42px ink "S" circle, "● Voice" pill;
// thread 18/20 with 10px gaps, 82% bubbles (#FDEFEC bot / #B4485C me,
// 20px radius with a 6px tail corner, 13/15 padding, 14.5/1.55 text);
// 5 outlined chips (8/18/6); input row 8/18/26 with the ● and ↑ 50px
// buttons. A chip or a sent question adds "me" then Saathi's reply after
// 550ms, exactly as the prototype's ask().
const REPLY_DELAY = 550;
let seq = 0;

export default function SaathiChat({ navigation }) {
  // The prototype's bubbles are content-box: max-width 82% of the 20px-padded
  // thread, plus 15px padding each side. RN is border-box, so add the 30px.
  const bubbleMax = 0.82 * (useWindowDimensions().width - 40) + 30;
  const [messages, setMessages] = useState(saathiStart);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = (text, reply) => {
    seq += 1;
    setMessages((prev) => prev.concat([{ id: `me${seq}`, from: 'me', text }]));
    const t = setTimeout(() => {
      seq += 1;
      setMessages((prev) => prev.concat([{ id: `bot${seq}`, from: 'bot', text: reply }]));
    }, REPLY_DELAY);
    timers.current.push(t);
  };

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    ask(t, saathiFallback);
    setDraft('');
  };

  const goVoice = () => navigation.navigate('SaathiVoice');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>S</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.name} numberOfLines={1}>Saathi</Text>
            <Text style={styles.status}>Your Lik assistant · Hindi & English</Text>
          </View>
          <TouchableOpacity style={styles.voicePill} onPress={goVoice} accessibilityLabel="Voice mode">
            <Text style={styles.voicePillText}>● Voice</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.thread}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })} // keep the last message in view when the keyboard opens
        >
          {messages.map((m) => {
            const me = m.from === 'me';
            return (
              <View key={m.id} style={[styles.bubble, { maxWidth: bubbleMax }, me ? styles.bubbleMe : styles.bubbleBot]}>
                <Text style={[styles.bubbleText, me && styles.bubbleTextMe]}>{m.text}</Text>
              </View>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          contentContainerStyle={styles.chipRowContent}
          keyboardShouldPersistTaps="handled"
        >
          {saathiChips.map((c) => (
            <TouchableOpacity key={c.label} style={styles.chip} onPress={() => ask(c.label, c.reply)}>
              <Text style={styles.chipText}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ask Saathi anything…"
            placeholderTextColor="#A48C90"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.micBtn} onPress={goVoice} accessibilityLabel="Voice mode">
            <Text style={styles.micGlyph}>●</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendBtn} onPress={send} accessibilityLabel="Send">
            <Text style={styles.sendGlyph}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  // 7px top: with the safe-area inset this lands where the prototype's 54px status bar ends.
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 7, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: '#F3E2DF',
  },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: font.heading, fontSize: 17, color: '#F7E9E6' },
  headerText: { flex: 1, minWidth: 0 },
  name: { fontFamily: font.heading, fontSize: 16, lineHeight: 22, letterSpacing: -0.16, color: colors.ink },
  status: { fontFamily: font.bodyBold, fontSize: 11.5, lineHeight: 16, color: '#5F9C7A' },
  voicePill: {
    flexShrink: 0, height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.6, borderColor: '#EFD8D5',
    backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center',
  },
  voicePillText: { fontFamily: font.heading, fontSize: 12.5, color: colors.primary },
  thread: { paddingHorizontal: 20, paddingVertical: 18, gap: 10 },
  bubble: { paddingVertical: 13, paddingHorizontal: 15, borderRadius: 20 },
  bubbleBot: { alignSelf: 'flex-start', backgroundColor: '#FDEFEC', borderBottomLeftRadius: 6 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: font.body, fontSize: 14.5, lineHeight: 22.5, color: colors.ink },
  bubbleTextMe: { color: '#FFF8F5' },
  chipRow: { flexGrow: 0, flexShrink: 0 },
  chipRowContent: { gap: 8, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6 },
  chip: {
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5',
  },
  chipText: { fontFamily: font.bodyBold, fontSize: 12.5, lineHeight: 17, color: colors.primaryDark },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 26,
    borderTopWidth: 1, borderTopColor: '#F3E2DF',
  },
  input: {
    flex: 1,
    minWidth: 0, // the field shrinks so ● and ↑ stay on screen at 320pt
    paddingVertical: 15, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1.6, borderColor: colors.border,
    backgroundColor: '#FFF8F5', fontFamily: font.body, fontSize: 14.5, color: colors.ink,
  },
  micBtn: { flexShrink: 0, width: 50, height: 50, borderRadius: 25, backgroundColor: '#FBE6E4', alignItems: 'center', justifyContent: 'center' },
  // 11px renders the same dot as the prototype's 17px ● fallback glyph (as in Conversation).
  micGlyph: { fontSize: 11, color: colors.primary },
  sendBtn: { flexShrink: 0, width: 50, height: 50, borderRadius: 25, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sendGlyph: { fontFamily: font.body, fontSize: 18, color: '#FFF8F5' },
});
