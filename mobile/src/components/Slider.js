import React, { useMemo, useRef, useState } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';
import { colors } from '../theme/theme';

// A minimal single-handle slider, built on PanResponder so we don't need a
// native dependency (@react-native-community/slider isn't installed and
// this device has no working shell to `npm install` it). Matches the
// artifact's model exactly: one draggable handle, not a two-sided range.
//
// Like a native range input, the 16px knob stays inside the track: its centre
// runs from 10px to width - 10px, so it never hangs off either end.
const EDGE = 10;
const toRatio = (x, w) => Math.max(0, Math.min(1, (x - EDGE) / (w - EDGE * 2)));

export default function SingleSlider({ min, max, value, onChange, style }) {
  const [trackWidth, setTrackWidth] = useState(0);
  const widthRef = useRef(0);

  const pct = trackWidth ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
  const knobX = EDGE + pct * Math.max(0, trackWidth - EDGE * 2);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (evt, gesture) => {
          const w = widthRef.current;
          if (!w) return;
          // gesture.moveX is in screen coords; use the touch's x within the
          // track by tracking from the responder grant point instead.
          const ratio = toRatio(evt.nativeEvent.locationX, w);
          const next = Math.round(min + ratio * (max - min));
          onChange(Math.max(min, Math.min(max, next)));
        },
        onPanResponderGrant: (evt) => {
          const w = widthRef.current;
          if (!w) return;
          const ratio = toRatio(evt.nativeEvent.locationX, w);
          const next = Math.round(min + ratio * (max - min));
          onChange(Math.max(min, Math.min(max, next)));
        },
      }),
    [min, max, onChange]
  );

  return (
    <View
      style={[styles.track, style]}
      onLayout={(e) => {
        widthRef.current = e.nativeEvent.layout.width;
        setTrackWidth(e.nativeEvent.layout.width);
      }}
      // 4px track: widen the touch area. The fill/knob ignore touches so
      // locationX is always measured from the track, not from the knob.
      hitSlop={{ top: 16, bottom: 16, left: 8, right: 8 }}
      {...panResponder.panHandlers}
    >
      <View pointerEvents="none" style={[styles.fill, { width: knobX }]} />
      <View pointerEvents="none" style={[styles.knob, { left: knobX }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Matches the prototype's <input type=range accent-color:#B4485C>:
  // a 4px rounded track (maroon fill, pale rest) and a 16px maroon thumb.
  track: { height: 4, borderRadius: 2, backgroundColor: '#EBDCDA', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, height: 4, borderRadius: 2, backgroundColor: colors.primary },
  knob: {
    position: 'absolute', top: -6, marginLeft: -8, width: 16, height: 16, borderRadius: 8,
    backgroundColor: colors.primary,
  },
});
