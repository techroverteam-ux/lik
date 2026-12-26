import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stripes } from '../../components/UI';
import { colors, font } from '../../theme/theme';
import { chats, newMatchNames } from '../../data/mock';

// Prototype "Chats list": 24px H1, a row of 4 new-match circles (72px,
// 2.5px maroon ring), then the message threads (54px avatars).
function Round({ size, band, style }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }, style]}>
      <Stripes a="#FBE3DE" b="#F2CFCB" band={band} />
    </View>
  );
}

export default function ChatsList({ navigation }) {
  const open = (id) => navigation.navigate('Conversation', { personId: id });
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Chats</Text>

        <Text style={[styles.section, { marginTop: 16 }]}>New matches</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.matchScroll} contentContainerStyle={styles.matchesRow}>
          {newMatchNames.map((name) => (
            <TouchableOpacity key={name} style={styles.matchItem} activeOpacity={0.8} onPress={() => open(name.toLowerCase())}>
              <Round size={77} band={8} style={styles.matchRing} />
              <Text style={styles.matchLabel} numberOfLines={1}>{name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[styles.section, { marginTop: 22 }]}>Messages</Text>
        <View style={styles.list}>
          {chats.map((item) => (
            <TouchableOpacity key={item.id} style={styles.row} activeOpacity={0.7} onPress={() => open(item.id)}>
              <Round size={54} band={8} />
              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.time}>{item.time}</Text>
                </View>
                <Text style={styles.preview} numberOfLines={1}>{item.preview}</Text>
              </View>
              {item.unread ? <View style={styles.unreadDot} /> : null}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 20 },
  title: { fontFamily: font.heading, fontSize: 24, letterSpacing: -0.72, color: colors.ink },
  section: { fontFamily: font.heading, fontSize: 11.5, letterSpacing: 1.04, color: colors.mutedLabel, textTransform: 'uppercase' },
  matchScroll: { marginTop: 12, marginHorizontal: -24 },
  matchesRow: { gap: 12, paddingHorizontal: 24, paddingBottom: 4 },
  matchItem: { width: 72 },
  // 72px circle + 2.5px ring outside it
  matchRing: { borderWidth: 2.5, borderColor: colors.primary },
  matchLabel: { textAlign: 'center', fontFamily: font.bodyBold, fontSize: 12, color: colors.ink, marginTop: 7 },
  list: { marginTop: 10 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#F5E5E2',
  },
  rowBody: { flex: 1, minWidth: 0 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  name: { fontFamily: font.bodyBold, fontSize: 15.5, color: colors.ink },
  time: { fontFamily: font.bodySemi, fontSize: 11.5, color: colors.mutedLabel },
  preview: { fontFamily: font.body, fontSize: 13, color: colors.muted, marginTop: 4 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
