import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { font } from '../theme/theme';

// Recreates the "Lik" splash choreography from the brand design: the two
// heart lobes slide in from opposite sides and lock together (~1.1s), a
// brief beat, then the wordmark + tagline settle in. Shown once, right
// after the native splash screen hides, then hands off to the app.
// Matches the native splash screen exactly (light, cream background) since
// the app is light-only for now.

const INK = '#17171A';
const CORAL = '#D1513B';
const BG = '#F6F2ED';

const MARK = 132; // base unit for the heart mark
const LOBE = 74;
const POINT = 60;

export default function AnimatedSplash({ onFinish }) {
  const bg = BG;
  const ink = INK;

  const leftX = useRef(new Animated.Value(-140)).current;
  const rightX = useRef(new Animated.Value(140)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const wordY = useRef(new Animated.Value(10)).current;
  const holdOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(leftX, {
          toValue: 0,
          duration: 620,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(rightX, {
          toValue: 0,
          duration: 620,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(180),
      Animated.parallel([
        Animated.timing(wordOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(wordY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(520),
      Animated.timing(holdOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => onFinish && onFinish());
  }, []);

  return (
    <Animated.View style={[styles.screen, { backgroundColor: bg, opacity: holdOpacity }]}>
      <View style={styles.markWrap}>
        <View style={[styles.point, { backgroundColor: ink }]} />
        <Animated.View
          style={[
            styles.lobe,
            { backgroundColor: ink, left: MARK / 2 - LOBE * 0.72, transform: [{ translateX: leftX }] },
          ]}
        />
        <Animated.View
          style={[
            styles.lobe,
            { backgroundColor: CORAL, left: MARK / 2 + LOBE * 0.72 - LOBE, transform: [{ translateX: rightX }] },
          ]}
        />
      </View>
      <Animated.View style={{ opacity: wordOpacity, transform: [{ translateY: wordY }], alignItems: 'center' }}>
        <Text style={[styles.wordmark, { color: ink, fontFamily: font.heading }]}>Lik</Text>
        <Text style={[styles.tagline, { color: CORAL, fontFamily: font.bodyBold }]}>FIND YOUR LOVE</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  markWrap: {
    width: MARK,
    height: MARK,
    marginBottom: 22,
  },
  lobe: {
    position: 'absolute',
    top: MARK / 2 - LOBE * 0.62,
    width: LOBE,
    height: LOBE,
    borderRadius: LOBE / 2,
  },
  point: {
    position: 'absolute',
    top: MARK / 2 + LOBE * 0.02,
    left: MARK / 2 - POINT / 2,
    width: POINT,
    height: POINT,
    borderRadius: 14,
    transform: [{ rotate: '45deg' }],
  },
  wordmark: {
    fontSize: 34,
    letterSpacing: 0.3,
  },
  tagline: {
    fontSize: 12,
    letterSpacing: 3,
    marginTop: 4,
  },
});
