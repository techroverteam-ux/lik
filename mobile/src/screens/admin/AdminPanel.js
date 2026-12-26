import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageBack, PageTitle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { moderationQueue, adminStats } from '../../data/mock';

// Prototype isAdmin: 22px side padding, #EDE6DA back circle with the
// "INTERNAL · JODHPUR TEAM" tag on the right, 25px H1, a 3-column stat grid
// (padding 13/12, radius 16, 1.5px #EFE6D8) and queue cards (padding 15/16,
// radius 18) with Ban / Warn / Clear (padding 12, radius 13).
export default function AdminPanel({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [resolved, setResolved] = useState({});
  const open = moderationQueue.filter((q) => !resolved[q.id]);

  const act = (id, action) => {
    Alert.alert(`${action} ${id}?`, 'This closes the case for the moderation queue.', [
      { text: 'Cancel', style: 'cancel' },
      { text: action, style: action === 'Ban' ? 'destructive' : 'default', onPress: () => setResolved((r) => ({ ...r, [id]: action })) },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <View style={styles.topRow}>
          <PageBack onPress={() => navigation.goBack()} bg="#EDE6DA" />
          <Text style={styles.tag}>Internal · Jodhpur team</Text>
        </View>
        <PageTitle title="Moderation queue" size={25} />

        <View style={styles.stats}>
          {adminStats.map((a) => (
            <View key={a.k} style={styles.stat}>
              <Text style={styles.statValue}>{a.v}</Text>
              <Text style={styles.statLabel}>{a.k}</Text>
            </View>
          ))}
        </View>

        <View style={styles.queue}>
          {open.length === 0 && <Text style={styles.empty}>Queue is clear.</Text>}
          {open.map((q) => (
            <View key={q.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.user}>{q.user}</Text>
                <Text style={[styles.sev, { color: q.color }]}>{q.sev}</Text>
              </View>
              <Text style={styles.reason}>{q.reason}</Text>
              <View style={styles.actions}>
                <TouchableOpacity activeOpacity={0.85} style={[styles.btn, styles.ban]} onPress={() => act(q.id, 'Ban')}>
                  <Text style={[styles.btnText, { color: '#FFF8F5' }]}>Ban</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.7} style={[styles.btn, styles.outline]} onPress={() => act(q.id, 'Warn')}>
                  <Text style={styles.btnText}>Warn</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.7} style={[styles.btn, styles.outline]} onPress={() => act(q.id, 'Clear')}>
                  <Text style={[styles.btnText, { color: '#8A7F6C' }]}>Clear</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 22, paddingTop: 7, paddingBottom: 30 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  tag: { flexShrink: 1, fontFamily: font.heading, fontSize: 10.5, letterSpacing: 1.05, textTransform: 'uppercase', color: '#8A7F6C' },
  stats: { marginTop: 16, flexDirection: 'row', gap: 9 },
  stat: { flex: 1, minWidth: 0, paddingVertical: 13, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#EFE6D8' },
  statValue: { fontFamily: font.heading, fontSize: 20, color: colors.ink },
  statLabel: { marginTop: 3, fontFamily: font.heading, fontSize: 10.5, letterSpacing: 0.525, textTransform: 'uppercase', color: '#A09482' },
  queue: { marginTop: 18, gap: 10 },
  empty: { fontFamily: font.body, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 20 },
  card: { paddingVertical: 15, paddingHorizontal: 16, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#EFE6D8' },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  user: { flexShrink: 1, fontFamily: font.heading, fontSize: 14.5, color: colors.ink },
  sev: { fontFamily: font.heading, fontSize: 11, letterSpacing: 0.55, textTransform: 'uppercase' },
  reason: { marginTop: 6, fontFamily: font.body, fontSize: 13, lineHeight: 19.5, color: '#6E675C' },
  actions: { marginTop: 12, flexDirection: 'row', gap: 8 },
  btn: { flex: 1, padding: 12, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  ban: { backgroundColor: '#2A1F22' },
  outline: { borderWidth: 1.5, borderColor: '#DDD3C2' },
  btnText: { fontFamily: font.heading, fontSize: 12.5, color: colors.ink },
});
