import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomPad } from './UI';
import { colors, font } from '../theme/theme';
import { chatsUnreadCount, likesYouCount } from '../data/mock';

// The prototype's glyphs are ♥ ★ ✉ ◆ ☺. Unicode glyphs like ✉ and ☺ turn
// into colour emoji on iOS, so the same shapes are drawn with Ionicons
// (and ◆ as a rotated square: Ionicons' "diamond" is a cut gem).
const TABS = {
  Discover: { icon: 'heart', label: 'Discover' },
  LikesYou: { icon: 'star', label: 'Likes', badge: likesYouCount },
  ChatsList: { icon: 'mail-outline', label: 'Chats', badge: chatsUnreadCount },
  SaathiChat: { diamond: true, label: 'Saathi' },
  MyProfile: { icon: 'happy-outline', label: 'Me' },
};

// Prototype nav bar: #FFF8F5, 1px #F3E2DF top border, padding 10/14/26.
// Each item is 56px tall, 16px radius, min 62px wide; the active item gets
// a #FBE6E4 pill and maroon icon + label, the rest are #A98F94. Counts sit
// in a maroon badge: 16px + 4px side padding + a 1.5px #FFF8F5 ring (27×19).
// Labels and badges ignore the phone's text-size setting (as native tab bars
// do): the item width is fixed, so larger text was cut to "Disc…" at 360pt.
// Used by the tab navigator, and by Interests and Notifications, which the
// prototype also shows above this bar (with no tab highlighted).
export default function TabBar({ active, onSelect }) {
  const bottomPad = useBottomPad(26);
  const { width } = useWindowDimensions();
  // Five 62px-min items plus 14px sides need ~338pt; below 360pt (SE 1st
  // gen, small Androids) the items and sides tighten so nothing is clipped.
  const compact = width < 360;
  return (
    <View style={[styles.bar, compact && styles.barCompact, { paddingBottom: bottomPad }]}>
      {Object.keys(TABS).map((name) => {
        const t = TABS[name];
        const focused = active === name;
        const color = focused ? colors.primary : '#A98F94';
        return (
          <TouchableOpacity
            key={name}
            onPress={() => onSelect(name)}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={t.label}
            style={[styles.item, compact && styles.itemCompact, focused && styles.itemOn]}
          >
            <View style={styles.iconWrap}>
              {t.diamond ? (
                <View style={styles.diamondBox}><View style={[styles.diamond, { backgroundColor: color }]} /></View>
              ) : (
                <Ionicons name={t.icon} size={19} color={color} />
              )}
              {t.badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText} maxFontSizeMultiplier={1}>{t.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, { color }]} numberOfLines={1} maxFontSizeMultiplier={1}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    paddingTop: 10, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: '#F3E2DF', backgroundColor: '#FFF8F5',
  },
  item: {
    height: 56, minWidth: 62, paddingHorizontal: 16, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 4, flexShrink: 1,
  },
  itemOn: { backgroundColor: '#FBE6E4' },
  barCompact: { paddingHorizontal: 6 },
  itemCompact: { minWidth: 54, paddingHorizontal: 8 },
  iconWrap: { alignItems: 'center', justifyContent: 'center' },
  diamondBox: { width: 19, height: 19, alignItems: 'center', justifyContent: 'center' },
  diamond: { width: 12.5, height: 12.5, transform: [{ rotate: '45deg' }] },
  badge: {
    position: 'absolute', top: -7, left: 11, minWidth: 27, height: 19, borderRadius: 99, paddingHorizontal: 4,
    backgroundColor: colors.primary, borderWidth: 1.5, borderColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontFamily: font.heading, fontSize: 9.5, lineHeight: 11, color: '#FFF8F5' },
  label: { fontFamily: font.bodyBold, fontSize: 10.5, lineHeight: 11 },
});
