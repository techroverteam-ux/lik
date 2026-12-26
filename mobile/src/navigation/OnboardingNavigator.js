import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Welcome from '../screens/onboarding/Welcome';
import MobileNumber from '../screens/onboarding/MobileNumber';
import OtpCode from '../screens/onboarding/OtpCode';
import LocationGate from '../screens/onboarding/LocationGate';
import IdCheck from '../screens/onboarding/IdCheck';
import KycConsent from '../screens/onboarding/KycConsent';
import SelfieMatch from '../screens/onboarding/SelfieMatch';
import Verified from '../screens/onboarding/Verified';
import Basics from '../screens/onboarding/Basics';
import Intent from '../screens/onboarding/Intent';
import Photos from '../screens/onboarding/Photos';
import Prompts from '../screens/onboarding/Prompts';
import LifestyleWork from '../screens/onboarding/LifestyleWork';
import Preferences from '../screens/onboarding/Preferences';

const Stack = createNativeStackNavigator();

export default function OnboardingNavigator() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="MobileNumber" component={MobileNumber} />
      <Stack.Screen name="OtpCode" component={OtpCode} />
      <Stack.Screen name="LocationGate" component={LocationGate} />
      <Stack.Screen name="IdCheck" component={IdCheck} />
      <Stack.Screen name="KycConsent" component={KycConsent} />
      <Stack.Screen name="SelfieMatch" component={SelfieMatch} />
      <Stack.Screen name="Verified" component={Verified} />
      <Stack.Screen name="Basics" component={Basics} />
      <Stack.Screen name="Intent" component={Intent} />
      <Stack.Screen name="Photos" component={Photos} />
      <Stack.Screen name="Prompts" component={Prompts} />
      <Stack.Screen name="LifestyleWork" component={LifestyleWork} />
      <Stack.Screen name="Preferences" component={Preferences} />
    </Stack.Navigator>
  );
}
