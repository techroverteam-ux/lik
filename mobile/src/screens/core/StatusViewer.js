import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stripes, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { statusFriends } from '../../data/mock';

// Prototype isStatusView: the striped photo fills the screen behind
// everything; 3 progress bars (12/18), a header row (14/18, 38px avatar),
// the status line at the bottom left (20/700), then the reply row
// (18/18/26, 18px radius field, 48px heart).
export default function StatusViewer({ navigation, route }) {
  const bottomPad = useBottomPad(26);
  const [reply, setReply] = useState('');
  const status = statusFriends.find((s) => s.name === route?.params?.name) || statusFriends[0];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.body} behavior="padding">
        <Stripes a="#4A3A3E" b="#3C2F32" band={14} />

        <View style={styles.bars}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.bar, i === 0 && styles.barOn]} />
          ))}
        </View>

        <View style={styles.header}>
          <View style={styles.avatar}><Stripes a="#FBE3DE" b="#F2CFCB" band={6} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{status.name}</Text>
            <Text style={styles.meta}>{status.meta}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel="Close">
            <Text style={styles.closeGlyph}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.text}>{status.text}</Text>
        </View>

        <View style={[styles.footer, { paddingBottom: bottomPad }]}>
          <TextInput
            style={styles.input}
            value={reply}
            onChangeText={setReply}
            placeholder={`Reply to ${status.name}…`}
            placeholderTextColor="rgba(255,248,245,0.6)"
          />
          <TouchableOpacity
            style={styles.heartBtn}
            onPress={() => navigation.popTo('Main', { screen: 'ChatsList' })}
            accessibilityRole="button"
            accessibilityLabel="Send"
          >
            <Text style={styles.heartGlyph}>♥</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#2A1F22', paddingTop: 7 },
  body: { flex: 1, overflow: 'hidden' },
  bars: { flexDirection: 'row', gap: 5, paddingTop: 12, paddingHorizontal: 18 },
  bar: { flex: 1, height: 3.5, borderRadius: 99, backgroundColor: 'rgba(255,248,245,0.35)' },
  barOn: { backgroundColor: '#FFF8F5' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 14, paddingHorizontal: 18 },
  avatar: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden' },
  name: { fontFamily: font.heading, fontSize: 14.5, color: '#FFF8F5' },
  meta: { fontFamily: font.bodySemi, fontSize: 11.5, color: 'rgba(255,248,245,0.7)' },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,248,245,0.16)', alignItems: 'center', justifyContent: 'center' },
  closeGlyph: { fontFamily: font.heading, fontSize: 14, color: '#FFF8F5' },
  textWrap: { flex: 1, justifyContent: 'flex-end', paddingTop: 20, paddingHorizontal: 20 },
  text: { fontFamily: font.bodyBold, fontSize: 20, lineHeight: 27, color: '#FFF8F5' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 18, paddingHorizontal: 18 },
  input: {
    flex: 1, minWidth: 0, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 18,
    borderWidth: 1.5, borderColor: 'rgba(255,248,245,0.28)', backgroundColor: 'rgba(255,248,245,0.1)',
    fontFamily: font.body, fontSize: 14, color: '#FFF8F5',
  },
  heartBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  heartGlyph: { fontSize: 19, color: '#FFF8F5' },
});
