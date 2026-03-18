import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function TabBarIcon({ name, color, focused }: { name: string; color: string; focused: boolean }) {
  return (
    <View className={`items-center justify-center w-12 h-8 rounded-xl ${focused ? 'bg-primary/15' : ''}`}>
      <MaterialCommunityIcons name={name as never} size={22} color={color} />
    </View>
  );
}

export default function DriverLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#060F1E', borderTopColor: 'rgba(255,255,255,0.08)', borderTopWidth: 1, height: 60 + insets.bottom, paddingBottom: insets.bottom, paddingTop: 8 },
        tabBarActiveTintColor: '#06B6D4',
        tabBarInactiveTintColor: '#64748b',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen name="index" options={{ tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'view-dashboard' : 'view-dashboard-outline'} color={color} focused={focused} /> }} />
      <Tabs.Screen name="map" options={{ tabBarIcon: ({ color, focused }) => <TabBarIcon name="map" color={color} focused={focused} /> }} />
      <Tabs.Screen name="trips" options={{ tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'history' : 'clock-outline'} color={color} focused={focused} /> }} />
      <Tabs.Screen name="performance" options={{ tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'chart-bar' : 'chart-bar-stacked'} color={color} focused={focused} /> }} />
      <Tabs.Screen name="profile" options={{ tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'account' : 'account-outline'} color={color} focused={focused} /> }} />
      <Tabs.Screen name="tracking" options={{ href: null }} />
      <Tabs.Screen name="trip-start" options={{ href: null }} />
      <Tabs.Screen name="passenger-counter" options={{ href: null }} />
      <Tabs.Screen name="line-selection" options={{ href: null }} />
      <Tabs.Screen name="bus-management" options={{ href: null }} />
      <Tabs.Screen name="bus-registration" options={{ href: null }} />
      <Tabs.Screen name="bus/[id]" options={{ href: null }} />
      <Tabs.Screen name="trip/[id]" options={{ href: null }} />
      <Tabs.Screen name="schedules" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="ratings" options={{ href: null }} />
    </Tabs>
  );
}
