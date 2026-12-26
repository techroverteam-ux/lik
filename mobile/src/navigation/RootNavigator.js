import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OnboardingNavigator from './OnboardingNavigator';
import MainTabNavigator from './MainTabNavigator';

import ProfileDetail from '../screens/core/ProfileDetail';
import MatchMoment from '../screens/core/MatchMoment';
import FiltersSheet from '../screens/core/FiltersSheet';
import PostStatus from '../screens/core/PostStatus';
import StatusViewer from '../screens/core/StatusViewer';
import Conversation from '../screens/core/Conversation';

import SafetyCentre from '../screens/account/SafetyCentre';
import ReportSheet from '../screens/account/ReportSheet';
import OutOfLikes from '../screens/account/OutOfLikes';
import GoldPricing from '../screens/account/GoldPricing';
import EditProfile from '../screens/account/EditProfile';

import SaathiVoice from '../screens/saathi/SaathiVoice';

import VideoCall from '../screens/growth/VideoCall';
import SpotlightBoost from '../screens/growth/SpotlightBoost';
import InviteFriends from '../screens/growth/InviteFriends';
import AdminPanel from '../screens/admin/AdminPanel';

import InterestsReceived from '../screens/marriage/InterestsReceived';
import KundliMatch from '../screens/marriage/KundliMatch';
import ShareWithFamily from '../screens/marriage/ShareWithFamily';
import Notifications from '../screens/marriage/Notifications';
import ManagePlan from '../screens/marriage/ManagePlan';
import HelpSupport from '../screens/marriage/HelpSupport';

const Stack = createNativeStackNavigator();

// Prototype bottom sheets (Filters, Report, Out of likes, Spotlight) sit
// over the screen that opened them, so they are transparent modals; the
// sheet draws its own scrim and slide-up.
const SHEET = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } };

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Onboarding" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
      <Stack.Screen name="Main" component={MainTabNavigator} />

      <Stack.Screen name="ProfileDetail" component={ProfileDetail} />
      <Stack.Screen name="MatchMoment" component={MatchMoment} options={{ presentation: 'transparentModal', animation: 'fade' }} />
      <Stack.Screen name="FiltersSheet" component={FiltersSheet} options={SHEET} />
      <Stack.Screen name="PostStatus" component={PostStatus} />
      <Stack.Screen name="StatusViewer" component={StatusViewer} options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="Conversation" component={Conversation} />

      <Stack.Screen name="SafetyCentre" component={SafetyCentre} />
      <Stack.Screen name="ReportSheet" component={ReportSheet} options={SHEET} />
      <Stack.Screen name="OutOfLikes" component={OutOfLikes} options={SHEET} />
      <Stack.Screen name="GoldPricing" component={GoldPricing} />
      <Stack.Screen name="EditProfile" component={EditProfile} />

      <Stack.Screen name="SaathiVoice" component={SaathiVoice} options={{ presentation: 'fullScreenModal' }} />

      <Stack.Screen name="VideoCall" component={VideoCall} options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="SpotlightBoost" component={SpotlightBoost} options={SHEET} />
      <Stack.Screen name="InviteFriends" component={InviteFriends} />
      <Stack.Screen name="AdminPanel" component={AdminPanel} />

      <Stack.Screen name="InterestsReceived" component={InterestsReceived} />
      <Stack.Screen name="KundliMatch" component={KundliMatch} />
      <Stack.Screen name="ShareWithFamily" component={ShareWithFamily} />
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="ManagePlan" component={ManagePlan} />
      <Stack.Screen name="HelpSupport" component={HelpSupport} />
    </Stack.Navigator>
  );
}
