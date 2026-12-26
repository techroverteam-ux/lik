import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BottomSheet } from '../../components/UI';
import { sheet } from '../growth/SpotlightBoost';

// Prototype "Out of likes": a bottom sheet over Discover (scrim .55).
export default function OutOfLikes({ navigation }) {
  const close = () => navigation.goBack();
  return (
    <BottomSheet onClose={close} scrim="rgba(42,31,34,0.55)" padTop={24}>
      <Text style={sheet.title}>You're out of likes today</Text>
      <Text style={sheet.sub}>
        Free accounts get 10 likes a day. They reset at 8 am — or start a 7-day pass for ₹99 and like as much as you want.
      </Text>
      <View style={sheet.actions}>
        <TouchableOpacity
          style={sheet.primary}
          activeOpacity={0.85}
          onPress={() => { navigation.goBack(); navigation.navigate('GoldPricing'); }}
        >
          <Text style={sheet.primaryText}>7 days for ₹99</Text>
        </TouchableOpacity>
        <TouchableOpacity style={sheet.secondary} activeOpacity={0.7} onPress={close}>
          <Text style={sheet.secondaryText}>Wait until tomorrow</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}
