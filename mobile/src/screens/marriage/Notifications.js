import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageTitle } from '../../components/UI';
import TabBar from '../../components/TabBar';
import { colors, font } from '../../theme/theme';
import { notifications } from '../../data/mock';

// Prototype isNotifications: 24px H1, then rows (padding 14/12, radius 16,
// 6px apart) with a 38px #FBE6E4 icon circle; unread rows are #FDEFEC.
// As in the prototype it sits above the tab bar, with no back button (the OS
// back gesture and the tabs both leave it).
export default function Notifications({ navigation }) {
  const open = (go) => {
    if (go.tab) navigation.popTo('Main', { screen: go.tab });
    else navigation.navigate(go.screen);
  };
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle title="Notifications" size={24} style={{ marginTop: 0 }} />
        <View style={styles.list}>
          {notifications.map((n) => (
            <TouchableOpacity
              key={n.id}
              activeOpacity={0.7}
              style={[styles.row, n.unread && styles.unread]}
              onPress={() => open(n.go)}
            >
              <View style={styles.icon}>
                <Text style={styles.iconText}>{n.icon}</Text>
              </View>
              <View style={styles.body}>
                <Text style={styles.title}>{n.title}</Text>
                <Text style={styles.time}>{n.time}</Text>
              </View>
            </TouchableOpacity>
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
  list: { marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 12, borderRadius: 16, marginBottom: 6 },
  unread: { backgroundColor: '#FDEFEC' },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FBE6E4', alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 15, color: colors.primary },
  body: { flex: 1, minWidth: 0, gap: 3 },
  title: { fontFamily: font.bodyBold, fontSize: 14, lineHeight: 18.9, color: colors.ink },
  time: { fontFamily: font.bodySemi, fontSize: 11.5, color: colors.mutedLabel },
});
