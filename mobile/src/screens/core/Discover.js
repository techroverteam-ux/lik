import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions, Animated, PanResponder, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PlaceholderBox } from '../../components/UI';
import { colors, font, radii, shadow } from '../../theme/theme';
import { getDiscoverDeck, statusFriends, deckFilterChips, dailyLikeQuota, me } from '../../data/mock';

export default function Discover({ navigation, route }) {
  // Five round buttons + gaps need 332pt; tighten the gaps below 360pt wide.
  const narrow = useWindowDimensions().width < 360;
  const discoverDeck = getDiscoverDeck();
  const [index, setIndex] = useState(0);
  const [likesLeft, setLikesLeft] = useState(dailyLikeQuota);
  const [lastIndex, setLastIndex] = useState(null);
  const person = discoverDeck[index];
  const isEmpty = index >= discoverDeck.length;

  const likesRef = useRef(0);

  const advance = () => {
    setLastIndex(index);
    setIndex((i) => i + 1);
  };

  const pass = () => {
    if (!isEmpty) advance();
  };

  // Same rules as the prototype: at 0 likes the "out of likes" sheet opens and
  // the card stays; otherwise the deck moves on, and every second like is a
  // match. A ★ is always a match and doesn't use up a like.
  const like = () => {
    if (isEmpty) return;
    if (likesLeft <= 0) {
      navigation.navigate('OutOfLikes');
      return;
    }
    likesRef.current += 1;
    setLikesLeft((n) => n - 1);
    advance();
    if (likesRef.current % 2 === 0) navigation.navigate('MatchMoment', { personId: person.id });
  };
  const superLike = () => {
    if (isEmpty) return;
    advance();
    navigation.navigate('MatchMoment', { personId: person.id });
  };
  const undo = () => {
    if (lastIndex === null) return;
    setIndex(lastIndex);
    setLastIndex(null);
  };
  const startOver = () => {
    setIndex(0);
    setLastIndex(null);
  };

  // Pass / Like pressed on the profile page comes back here as params.
  const request = route?.params;
  useEffect(() => {
    if (!request?.at || isEmpty || request.personId !== person.id) return;
    if (request.action === 'like') like();
    else pass();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.at]);

  // Drag the card: it follows the finger and tilts (1° per 22px), LIKE / PASS
  // stamps fade in, and letting go past 90px likes or passes.
  const drag = useRef(new Animated.Value(0)).current;
  const actions = useRef({});
  const draggedAt = useRef(0); // a drag's release must not count as a tap
  actions.current = { like, pass };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: (_, g) => {
          draggedAt.current = Date.now();
          drag.setValue(g.dx);
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_, g) => {
          draggedAt.current = Date.now();
          if (g.dx > 90) actions.current.like();
          else if (g.dx < -90) actions.current.pass();
          Animated.timing(drag, { toValue: 0, duration: Math.abs(g.dx) > 90 ? 0 : 280, useNativeDriver: false }).start();
        },
        onPanResponderTerminate: () => {
          Animated.timing(drag, { toValue: 0, duration: 280, useNativeDriver: false }).start();
        },
      }),
    [drag]
  );
  const cardMotion = {
    transform: [
      { translateX: drag },
      { rotate: drag.interpolate({ inputRange: [-440, 440], outputRange: ['-20deg', '20deg'] }) },
    ],
  };
  const likeOpacity = drag.interpolate({ inputRange: [0, 90], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = drag.interpolate({ inputRange: [-90, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const deckCount = Math.max(0, discoverDeck.length - index);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Fills the screen on normal phones; on short ones (iPhone SE, 568pt)
          the photo keeps a 240px minimum and the page scrolls instead of
          squashing the name/tags on top of each other. */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusRow} contentContainerStyle={styles.statusRowContent}>
        <TouchableOpacity style={styles.statusItem} onPress={() => navigation.navigate('PostStatus')}>
          <View style={styles.statusAddCircle}>
            <Text style={styles.statusPlus}>+</Text>
          </View>
          <Text style={styles.statusAddLabel}>Your day</Text>
        </TouchableOpacity>
        {statusFriends.map(({ name, seen }) => (
          <TouchableOpacity key={name} style={styles.statusItem} onPress={() => navigation.navigate('StatusViewer', { name })}>
            <View style={[styles.statusRing, seen && styles.statusRingSeen]}>
              <PlaceholderBox style={styles.statusPhoto} stripeB="#F2CFCB" band={7} />
            </View>
            <Text style={styles.statusLabel} numberOfLines={1}>{name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.headerRow}>
        <View>
          <View style={styles.cityRow}>
            <View style={styles.cityDot} />
            <Text style={styles.cityLabel}>Jodhpur · {me.name}</Text>
          </View>
          <Text style={styles.headline}>{deckCount} {deckCount === 1 ? 'person' : 'people'} nearby{'\n'}worth meeting</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="flag" size={14} color={colors.ink} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>2</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('FiltersSheet')}>
            <Ionicons name="settings-sharp" size={14} color={colors.ink} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chipRowContent}>
        <TouchableOpacity style={[styles.likesChip, likesLeft <= 0 && styles.likesChipOut]} onPress={() => navigation.navigate('GoldPricing')}>
          <Text style={[styles.likesChipText, likesLeft <= 0 && styles.likesChipTextOut]}>
            {likesLeft > 0 ? `${likesLeft} likes left` : 'Get more likes'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.boostChip} onPress={() => navigation.navigate('SpotlightBoost')}>
          <Text style={styles.boostChipText}>⚡ Boost</Text>
        </TouchableOpacity>
        {deckFilterChips.map((c) => (
          <TouchableOpacity key={c} style={styles.filterChip} onPress={() => navigation.navigate('FiltersSheet')}>
            <Text style={styles.filterChipText}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.cardWrap}>
        {index + 1 < discoverDeck.length ? (
          <>
            <View style={styles.behind2} />
            <View style={styles.behind1} />
          </>
        ) : null}
        {!isEmpty ? (
          <Animated.View style={[styles.cardShadow, cardMotion]} {...pan.panHandlers}>
          <TouchableOpacity
            activeOpacity={0.95}
            style={styles.card}
            onPress={() => {
              if (Date.now() - draggedAt.current > 300) navigation.navigate('ProfileDetail', { personId: person.id });
            }}
          >
            <View style={styles.photoArea}>
            <PlaceholderBox style={StyleSheet.absoluteFill} stripeB="#F4D5D1" label={`photo · ${person.name}`} />
            <LinearGradient colors={['rgba(42,31,34,0.28)', 'transparent']} style={styles.topGradient} />
            <LinearGradient colors={['transparent', 'rgba(42,31,34,0.78)']} style={styles.gradient} />
            <View style={styles.photoDots}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.photoDot, i === 0 && styles.photoDotActive]} />
              ))}
            </View>
            {person.verified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedBadgeText}>✓ verified</Text>
              </View>
            )}
            <View style={styles.cardInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{person.name}</Text>
                <Text style={styles.age}>{person.age}</Text>
              </View>
              <Text style={styles.workLine}>{person.work}</Text>
              <View style={styles.pillRow}>
                <View style={styles.areaPill}>
                  <Text style={styles.areaPillText}>{person.area} · {person.distance}</Text>
                </View>
                <View style={styles.activePill}>
                  <Text style={styles.activePillText}>{person.active ? 'Active now' : 'Active today'}</Text>
                </View>
              </View>
            </View>
            <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampLike, { opacity: likeOpacity }]}>
              <Text style={[styles.stampText, { color: '#B4485C' }]}>LIKE</Text>
            </Animated.View>
            <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampPass, { opacity: passOpacity }]}>
              <Text style={[styles.stampText, { color: '#6C6C74' }]}>PASS</Text>
            </Animated.View>
            </View>
            <View style={styles.footerStrip}>
              <View style={styles.tagRow}>
                {person.tags.map((t) => (
                  <View key={t} style={styles.tag}>
                    <Text style={styles.tagText}>{t}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity style={styles.openBtn} onPress={() => navigation.navigate('ProfileDetail', { personId: person.id })}>
                <Ionicons name="arrow-forward" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
          </Animated.View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>That's everyone for today</Text>
            <Text style={styles.emptySub}>New verified Jodhpur profiles are added every morning at 8 am.</Text>
            <TouchableOpacity style={styles.emptyBtn} activeOpacity={0.85} onPress={startOver}>
              <Text style={styles.emptyBtnText}>Start over</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={[styles.actionRow, narrow && { gap: 6 }]}>
        <TouchableOpacity style={styles.undoBtn} onPress={undo} disabled={lastIndex === null}>
          <Ionicons name="refresh" size={17} color={lastIndex === null ? '#D9C4C7' : colors.ink} style={{ transform: [{ scaleX: -1 }] }} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.passBtn} onPress={pass}>
          <Ionicons name="close" size={26} color="#8B7378" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.superBtn} onPress={superLike}>
          <Ionicons name="star" size={20} color={colors.warning} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.likeBtn} onPress={like}>
          <Ionicons name="heart" size={27} color="#FFF8F5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.infoBtn} onPress={() => !isEmpty && navigation.navigate('ProfileDetail', { personId: person.id })}>
          <Ionicons name="information-circle-outline" size={20} color={colors.ink} />
        </TouchableOpacity>
      </View>
      <Text style={styles.hint}>Drag the card, or ★ to stand out</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  statusRow: { flexGrow: 0 },
  statusRowContent: { gap: 12, paddingTop: 7, paddingHorizontal: 20, paddingBottom: 12 },
  statusItem: { width: 62, alignItems: 'center', gap: 6 },
  statusAddCircle: {
    // 58px circle + 1.8px dashed border outside it
    width: 61.6, height: 61.6, borderRadius: 30.8, borderWidth: 1.8, borderStyle: 'dashed', borderColor: '#D9B6BB',
    backgroundColor: '#FDF0ED', alignItems: 'center', justifyContent: 'center',
  },
  statusPlus: { fontSize: 20, color: colors.primary },
  statusAddLabel: { fontFamily: font.bodyBold, fontSize: 10.5, color: colors.primaryDark },
  statusRing: { width: 58, height: 58, borderRadius: 29, borderWidth: 2.5, borderColor: colors.primary, padding: 2 },
  statusRingSeen: { borderColor: '#E4CFCC' },
  statusPhoto: { width: '100%', height: '100%', borderRadius: 24 },
  statusLabel: { fontFamily: font.bodyBold, fontSize: 10.5, color: '#5F4B4F', maxWidth: 62 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 22, paddingBottom: 10, gap: 12 },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cityDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  cityLabel: { fontFamily: font.heading, fontSize: 10.5, letterSpacing: 1.155, color: colors.primary, textTransform: 'uppercase' },
  headline: { marginTop: 6, fontFamily: font.heading, fontSize: 26, letterSpacing: -0.91, lineHeight: 27.3, color: colors.ink },
  headerIcons: { flexDirection: 'row', gap: 8, paddingTop: 4 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF8F5', borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: -3, right: -3, backgroundColor: colors.primary,
    // 15px circle + 1.5px ring outside it
    borderRadius: 9, width: 18, height: 18, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#FFF8F5',
  },
  badgeText: { color: '#FFF8F5', fontFamily: font.heading, fontSize: 9 },
  chipRow: { flexGrow: 0 },
  chipRowContent: { gap: 7, paddingHorizontal: 22, paddingBottom: 12 },
  likesChip: { height: 32, paddingHorizontal: 12, borderRadius: radii.pill, borderWidth: 1.5, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  likesChipOut: { backgroundColor: colors.primary, borderColor: colors.primary },
  likesChipText: { fontFamily: font.heading, fontSize: 11.5, color: colors.primaryDark },
  likesChipTextOut: { color: '#FFF8F5' },
  boostChip: { height: 32, paddingHorizontal: 12, borderRadius: radii.pill, borderWidth: 1.5, borderColor: '#E6C892', backgroundColor: '#FDF6E7', alignItems: 'center', justifyContent: 'center' },
  boostChipText: { fontFamily: font.heading, fontSize: 11.5, color: colors.warning },
  filterChip: { height: 32, paddingHorizontal: 12, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  filterChipText: { fontFamily: font.bodyBold, fontSize: 11.5, color: '#5F4B4F' },
  // Prototype: the card is inset 10px/12px, with two cards peeking out 6px above it.
  cardWrap: { flex: 1, paddingVertical: 10, paddingHorizontal: 12 },
  behind2: { position: 'absolute', left: 40, right: 40, top: 4, bottom: 16, borderRadius: 30, backgroundColor: '#EFD9D6' },
  behind1: { position: 'absolute', left: 30, right: 30, top: 10, bottom: 15, borderRadius: 30, backgroundColor: '#F6E2DF' },
  cardShadow: { flex: 1, borderRadius: 30, backgroundColor: '#FFFFFF', ...shadow.card, shadowColor: '#45202A', shadowOpacity: 0.2 },
  photoArea: { flex: 1, minHeight: 240, overflow: 'hidden' },
  card: { flex: 1, borderRadius: 30, overflow: 'hidden' },
  topGradient: { position: 'absolute', left: 0, right: 0, top: 0, height: 56 },
  gradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 170 },
  photoDots: { position: 'absolute', top: 12, left: 14, right: 14, flexDirection: 'row', gap: 5 },
  photoDot: { flex: 1, height: 3.5, borderRadius: 99, backgroundColor: 'rgba(255,248,245,0.42)' },
  photoDotActive: { backgroundColor: '#FFF8F5' },
  verifiedBadge: { position: 'absolute', top: 26, left: 16, backgroundColor: 'rgba(42,31,34,0.84)', borderRadius: radii.pill, paddingHorizontal: 11, paddingVertical: 7 },
  verifiedBadgeText: { fontFamily: font.heading, fontSize: 10, letterSpacing: 0.8, color: '#FFF8F5', textTransform: 'uppercase' },
  cardInfo: { position: 'absolute', left: 18, right: 18, bottom: 14, gap: 9 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 9 },
  name: { fontFamily: font.heading, fontSize: 29, lineHeight: 29, letterSpacing: -1.015, color: '#FFF8F5' },
  age: { fontFamily: font.bodySemi, fontSize: 18, color: 'rgba(255,248,245,0.82)' },
  workLine: { fontFamily: font.bodySemi, fontSize: 13.5, color: 'rgba(255,248,245,0.9)' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  areaPill: { backgroundColor: 'rgba(255,248,245,0.94)', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 6 },
  areaPillText: { fontFamily: font.heading, fontSize: 11, color: colors.ink },
  activePill: { backgroundColor: 'rgba(255,248,245,0.94)', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 6 },
  activePillText: { fontFamily: font.heading, fontSize: 11, color: colors.success },
  footerStrip: { backgroundColor: '#FFFFFF', paddingHorizontal: 18, paddingTop: 13, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tagRow: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: colors.backCircleBg, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 6 },
  tagText: { color: colors.primaryDark, fontFamily: font.bodyBold, fontSize: 11 },
  openBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  stamp: { position: 'absolute', top: 26, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 3, borderRadius: 12 },
  stampLike: { right: 20, borderColor: '#B4485C', transform: [{ rotate: '12deg' }] },
  stampPass: { left: 20, borderColor: '#6C6C74', transform: [{ rotate: '-12deg' }] },
  stampText: { fontFamily: font.heading, fontSize: 20, letterSpacing: 1.2 },
  emptyCard: {
    flex: 1, borderRadius: radii.xl, borderWidth: 1.8, borderStyle: 'dashed', borderColor: '#EFD8D5',
    alignItems: 'center', justifyContent: 'center', gap: 12, padding: 30,
  },
  emptyTitle: { fontFamily: font.heading, fontSize: 20, letterSpacing: -0.4, color: colors.ink, textAlign: 'center' },
  emptySub: { fontFamily: font.body, fontSize: 13.5, lineHeight: 21, color: colors.muted, textAlign: 'center', maxWidth: 240 },
  emptyBtn: { paddingHorizontal: 22, paddingVertical: 14, borderRadius: 16, backgroundColor: colors.primary },
  emptyBtnText: { fontFamily: font.bodyBold, fontSize: 14, color: '#FFF8F5' },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 14, paddingBottom: 4 },
  undoBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.6, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  passBtn: { width: 62, height: 62, borderRadius: 31, borderWidth: 1.8, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  superBtn: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.8, borderColor: '#E6C892', backgroundColor: '#FDF6E7', alignItems: 'center', justifyContent: 'center' },
  likeBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: '#B4485C', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 },
  infoBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.6, borderColor: '#EFD8D5', backgroundColor: '#FFF8F5', alignItems: 'center', justifyContent: 'center' },
  hint: { textAlign: 'center', fontFamily: font.bodyBold, fontSize: 10.5, letterSpacing: 0.315, color: '#BCA5A9', paddingBottom: 6 },
});
