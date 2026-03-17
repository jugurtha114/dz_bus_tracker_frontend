import React, { useState, useRef } from 'react';
import { View, Text, FlatList, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'map-marker-radius',
    title: 'Suivi en temps réel',
    description: 'Localisez vos bus en temps réel sur la carte et planifiez vos trajets avec précision.',
    color: '#00D4AA',
    bg: 'rgba(0,212,170,0.08)',
    border: 'rgba(0,212,170,0.18)',
  },
  {
    id: '2',
    icon: 'account-group',
    title: 'Comptez les passagers',
    description: "Signalez les files d'attente aux arrêts et aidez les autres voyageurs.",
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.08)',
    border: 'rgba(59,130,246,0.18)',
  },
  {
    id: '3',
    icon: 'trophy',
    title: 'Gagnez des récompenses',
    description: "Accumulez des points et montez en niveau en contribuant à l'application.",
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.18)',
  },
];

const SLIDE_HEIGHT = height - 220;

export default function OnboardingScreen() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const next = () => {
    if (current < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: current + 1 });
      setCurrent((c) => c + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const slide = slides[current];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#030D1A' }}>
      {/* Slide area — rendered directly, no FlatList scroll needed */}
      <View style={{ width, height: SLIDE_HEIGHT, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        {/* Hero illustration */}
        <View style={{
          width: width - 80,
          height: width - 80,
          maxWidth: 300,
          maxHeight: 300,
          borderRadius: 48,
          backgroundColor: slide.bg,
          borderWidth: 1.5,
          borderColor: slide.border,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 48,
          shadowColor: slide.color,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 24,
        }}>
          {/* Decorative rings */}
          <View style={{
            position: 'absolute',
            width: '80%', height: '80%',
            borderRadius: 40,
            borderWidth: 1,
            borderColor: slide.border,
            opacity: 0.5,
          }} />
          <MaterialCommunityIcons name={slide.icon as never} size={96} color={slide.color} />
        </View>

        {/* Text content */}
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Text style={{ color: '#ffffff', fontSize: 26, fontWeight: '900', textAlign: 'center', letterSpacing: -0.5 }}>
            {slide.title}
          </Text>
          <Text style={{ color: '#64748b', fontSize: 15, textAlign: 'center', lineHeight: 24, maxWidth: 280 }}>
            {slide.description}
          </Text>
        </View>
      </View>

      {/* Dots */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 16 }}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === current ? 28 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === current ? slides[i].color : 'rgba(255,255,255,0.15)',
            }}
          />
        ))}
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 32, gap: 12 }}>
        <PrimaryButton label={current === slides.length - 1 ? 'Commencer' : 'Suivant'} onPress={next} />
        {current < slides.length - 1 && (
          <SecondaryButton label="Passer" onPress={() => router.replace('/(auth)/login')} />
        )}
      </View>
    </SafeAreaView>
  );
}
