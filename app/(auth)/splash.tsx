import React, { useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function SplashScreen() {
  const router = useRouter();
  const opacity = new Animated.Value(0);
  const scale = new Animated.Value(0.8);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => router.replace('/(auth)/onboarding'), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-background-ultra items-center justify-center">
      <LinearGradient
        colors={['rgba(33,196,93,0.15)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />
      <Animated.View style={{ opacity, transform: [{ scale }] }} className="items-center gap-4">
        <View
          className="w-24 h-24 rounded-3xl items-center justify-center"
          style={{ backgroundColor: 'rgba(33,196,93,0.15)', borderWidth: 1, borderColor: 'rgba(33,196,93,0.3)' }}
        >
          <MaterialCommunityIcons name="bus" size={48} color="#21c45d" />
        </View>
        <View className="items-center gap-1">
          <Text className="text-white font-black text-3xl tracking-tight">DZ Bus Tracker</Text>
          <Text className="text-text-secondary text-sm">Suivez vos bus en temps réel</Text>
        </View>
      </Animated.View>
    </View>
  );
}
