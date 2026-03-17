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

export default function PassengerLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#060F1E',
          borderTopColor: 'rgba(255,255,255,0.08)',
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#00D4AA',
        tabBarInactiveTintColor: '#64748b',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'bus' : 'bus-side'} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="magnify" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'history' : 'clock-outline'} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="rewards"
        options={{
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'trophy' : 'trophy-outline'} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => <TabBarIcon name={focused ? 'account' : 'account-outline'} color={color} focused={focused} />,
        }}
      />
      {/* Hidden routes (not tabs) */}
      <Tabs.Screen name="bus/[id]" options={{ href: null }} />
      <Tabs.Screen name="bus/tracking/[id]" options={{ href: null }} />
      <Tabs.Screen name="line/[id]" options={{ href: null }} />
      <Tabs.Screen name="stop/[id]" options={{ href: null }} />
      <Tabs.Screen name="waiting-report" options={{ href: null }} />
      <Tabs.Screen name="disruptions" options={{ href: null }} />
      <Tabs.Screen name="leaderboard" options={{ href: null }} />
      <Tabs.Screen name="reputation" options={{ href: null }} />
      <Tabs.Screen name="currency-transactions" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="notification-preferences" options={{ href: null }} />
      <Tabs.Screen name="premium-store" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="about" options={{ href: null }} />
      <Tabs.Screen name="help" options={{ href: null }} />
    </Tabs>
  );
}
