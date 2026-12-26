import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageTitle, PlaceholderBox } from '../../components/UI';
import TabBar from '../../components/TabBar';
import { colors, font } from '../../theme/theme';
import { interests } from '../../data/mock';

// Prototype isInterests (Lik App v2.dc.html): 24px H1, 12.5/600 sub, white
// cards (padding 15/16, radius 20, 1.6px #F3E2DF) with a 52px striped avatar
// and Accept (flex 1.3) / Kundli / Decline buttons (padding 13, radius 14).
// As in the prototype it sits above the tab bar, with no back button (the OS
// back gesture and the tabs both leave it).
export default function InterestsReceived({ navigation }) {
  const [declined, setDeclined] = useState([]);
  const visible = interests.filter((p) => !declined.includes(p.id));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title="Interests" size={24} style={{ marginTop: 0 }} />
        <Text style={styles.sub}>
          Marriage-track members send an interest instead of a like — you reply once, properly.
        </Text>

        <View style={styles.list}>
          {visible.length === 0 && <Text style={styles.empty}>No interests waiting on you right now.</Text>}
          {visible.map((p) => (
            <View key={p.id} style={styles.card}>
              <View style={styles.row}>
                <PlaceholderBox style={styles.avatar} stripeA="#FBE3DE" stripeB="#F2CFCB" band={8} />
                <View style={styles.info}>
                  <Text style={styles.name}>{p.name}</Text>
                  <Text style={styles.meta}>{p.meta}</Text>
                  <Text style={styles.match}>{p.match}</Text>
                </View>
              </View>
              <Text style={styles.note}>{p.note}</Text>
              <View style={styles.actions}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[styles.btn, styles.accept]}
                  onPress={() => navigation.popTo('Main', { screen: 'ChatsList' })}
                >
                  <Text style={[styles.btnText, { color: '#FFF8F5' }]}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.btn, styles.outline]}
                  onPress={() => navigation.navigate('KundliMatch', { personId: p.id })}
                >
                  <Text style={styles.btnText}>Kundli</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.btn, styles.outline]}
                  onPress={() => setDeclined((d) => [...d, p.id])}
                >
                  <Text style={[styles.btnText, { color: '#8A7378' }]}>Decline</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <TabBar onSelect={(tab) => navigation.popTo('Main', { screen: tab })} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 7, paddingBottom: 26 },
  sub: { fontFamily: font.bodySemi, fontSize: 12.5, lineHeight: 17, color: colors.mutedLabel, marginTop: 5 },
  list: { marginTop: 16, gap: 11 },
  empty: { fontFamily: font.body, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 24 },
  card: { paddingVertical: 15, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1.6, borderColor: '#F3E2DF' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden' },
  info: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontFamily: font.heading, fontSize: 15.5, color: colors.ink },
  meta: { fontFamily: font.body, fontSize: 12.5, color: '#7E666B' },
  match: { fontFamily: font.heading, fontSize: 11.5, color: colors.primary },
  note: { fontFamily: font.body, fontSize: 13, lineHeight: 19.5, color: '#4A3A3E', marginTop: 11 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  // CSS "flex: 1" starts from the 13px padding (+ border), so the basis is 29/26
  btn: { flexGrow: 1, flexShrink: 1, flexBasis: 29.2, paddingVertical: 13, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  accept: { flexGrow: 1.3, flexBasis: 26, backgroundColor: colors.primary },
  outline: { borderWidth: 1.6, borderColor: '#EFD8D5', backgroundColor: 'transparent' },
  btnText: { fontFamily: font.heading, fontSize: 13, color: colors.ink },
});
