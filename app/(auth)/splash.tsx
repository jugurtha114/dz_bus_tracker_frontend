import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Storage, StorageKeys } from '../../src/utils/storage';

export default function SplashScreen() {
  const router = useRouter();
  const pulse = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    let cancelled = false;
    const target: { route: '/(auth)/onboarding' | '/(auth)/login' } = { route: '/(auth)/onboarding' };

    // Check onboarding flag concurrently with the splash delay
    const flagPromise = Storage.get(StorageKeys.ONBOARDING_COMPLETE).then((val) => {
      if (val === 'true') target.route = '/(auth)/login';
    }).catch(() => {});

    const t = setTimeout(async () => {
      await flagPromise;
      if (!cancelled) router.replace(target.route as never);
    }, 2500);

    return () => { cancelled = true; clearTimeout(t); };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#030D1A', alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ opacity, alignItems: 'center', gap: 24 }}>
        {/* Pulse rings + logo */}
        <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{
            position: 'absolute', width: 120, height: 120, borderRadius: 60,
            borderWidth: 1.5, borderColor: 'rgba(6,182,212,0.3)',
            transform: [{ scale: pulse }], opacity: pulse,
          }} />
          <Animated.View style={{
            position: 'absolute', width: 90, height: 90, borderRadius: 45,
            borderWidth: 1, borderColor: 'rgba(6,182,212,0.4)',
            transform: [{ scale: Animated.add(0.7, Animated.multiply(pulse, 0.2)) }],
          }} />
          <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: 'rgba(6,182,212,0.12)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.35)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <Image source={require('../../assets/images/logo.png')} style={{ width: 50, height: 50 }} resizeMode="contain" />
          </View>
        </View>

        {/* Text */}
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text style={{ color: '#F0F8FF', fontSize: 32, fontWeight: '800', letterSpacing: -1 }}>DZ Bus Tracker</Text>
          <Text style={{ color: '#06B6D4', fontSize: 14, fontWeight: '500', letterSpacing: 1.5, textTransform: 'uppercase' }}>Suivi en temps réel</Text>
        </View>
      </Animated.View>
    </View>
  );
}
