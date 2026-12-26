import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import TabBar from '../components/TabBar';
import Discover from '../screens/core/Discover';
import LikesYou from '../screens/core/LikesYou';
import ChatsList from '../screens/core/ChatsList';
import SaathiChat from '../screens/saathi/SaathiChat';
import MyProfile from '../screens/account/MyProfile';

const Tab = createBottomTabNavigator();

function LikTabBar({ state, navigation }) {
  const active = state.routes[state.index].name;
  const onSelect = (name) => {
    const route = state.routes.find((r) => r.name === name);
    const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (active !== name && !e.defaultPrevented) navigation.navigate(name);
  };
  return <TabBar active={active} onSelect={onSelect} />;
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <LikTabBar {...props} />}>
      <Tab.Screen name="Discover" component={Discover} />
      <Tab.Screen name="LikesYou" component={LikesYou} />
      <Tab.Screen name="ChatsList" component={ChatsList} />
      <Tab.Screen name="SaathiChat" component={SaathiChat} />
      <Tab.Screen name="MyProfile" component={MyProfile} />
    </Tab.Navigator>
  );
}
