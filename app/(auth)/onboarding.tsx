import React, { useState, useRef } from 'react';
import { View, Text, Dimensions, Animated, PanResponder } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';
import { Storage, StorageKeys } from '../../src/utils/storage';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'map-marker-radius',
    title: 'Suivi en temps réel',
    description: 'Localisez vos bus en temps réel sur la carte et planifiez vos trajets avec précision.',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.08)',
    border: 'rgba(6,182,212,0.18)',
  },
  {
    id: '2',
    icon: 'account-group',
    title: 'Comptez les passagers',
    description: "Signalez les files d'attente aux arrêts et aidez les autres voyageurs à planifier leur trajet.",
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.08)',
    border: 'rgba(59,130,246,0.18)',
  },
  {
    id: '3',
    icon: 'cash-multiple',
    title: 'Gagnez des DZ Coins',
    description: 'Chaque signalement vérifié vous rapporte des DZ Coins — la monnaie virtuelle de l\'application. Utilisez-les pour débloquer des récompenses exclusives dans la boutique.',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.18)',
  },
  {
    id: '4',
    icon: 'shield-star',
    title: 'Montez en réputation',
    description: 'Passez de Bronze à Argent, Or et Platine. Plus votre niveau est élevé, plus vos signalements ont de valeur et plus vous gagnez de coins rapidement.',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.18)',
  },
  {
    id: '5',
    icon: 'trophy',
    title: 'Grimpez au classement',
    description: 'Comparez-vous aux autres voyageurs sur le classement hebdomadaire, mensuel et global. Les meilleurs contributeurs reçoivent des bonus spéciaux !',
    color: '#a855f7',
    bg: 'rgba(168,85,247,0.08)',
    border: 'rgba(168,85,247,0.18)',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  // Keep a ref to always read the latest current value inside PanResponder callbacks
  const currentRef = useRef(0);
  currentRef.current = current;

  // Translate X for slide content
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToSlideRef = useRef<(next: number) => void>(null as never);

  const goToSlide = (next: number) => {
    const direction = next > currentRef.current ? 1 : -1;
    // Fade out + slide out current, then fade in + slide in next
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -direction * width * 0.25, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setCurrent(next);
      currentRef.current = next;
      slideAnim.setValue(direction * width * 0.25);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    });
  };
  goToSlideRef.current = goToSlide;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 12,
      onPanResponderRelease: (_, g) => {
        const cur = currentRef.current;
        if (g.dx < -40 && cur < slides.length - 1) goToSlideRef.current(cur + 1);
        else if (g.dx > 40 && cur > 0) goToSlideRef.current(cur - 1);
      },
    })
  ).current;

  const goToLogin = () => {
    Storage.set(StorageKeys.ONBOARDING_COMPLETE, 'true').catch(() => {});
    router.replace('/(auth)/login');
  };

  const next = () => {
    if (currentRef.current < slides.length - 1) goToSlide(currentRef.current + 1);
    else goToLogin();
  };

  const slide = slides[current];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#030D1A' }}>
      {/* Slide content */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }} {...panResponder.panHandlers}>
        <Animated.View style={{ alignItems: 'center', gap: 0, opacity: fadeAnim, transform: [{ translateX: slideAnim }] }}>
          {/* Hero illustration */}
          <View style={{
            width: Math.min(width - 80, 280),
            height: Math.min(width - 80, 280),
            borderRadius: 48,
            backgroundColor: slide.bg,
            borderWidth: 1.5,
            borderColor: slide.border,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 48,
            shadowColor: slide.color,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.25,
            shadowRadius: 28,
          }}>
            {/* Decorative inner ring */}
            <View style={{
              position: 'absolute',
              width: '75%', height: '75%',
              borderRadius: 36,
              borderWidth: 1,
              borderColor: slide.border,
              opacity: 0.6,
            }} />
            {/* Outer ring */}
            <View style={{
              position: 'absolute',
              width: '90%', height: '90%',
              borderRadius: 44,
              borderWidth: 1,
              borderColor: slide.border,
              opacity: 0.3,
            }} />
            <MaterialCommunityIcons name={slide.icon as never} size={96} color={slide.color} />
          </View>

          {/* Text */}
          <View style={{ alignItems: 'center', gap: 14 }}>
            <Text style={{ color: '#ffffff', fontSize: 28, fontWeight: '900', textAlign: 'center', letterSpacing: -0.5 }}>
              {slide.title}
            </Text>
            <Text style={{ color: '#64748b', fontSize: 15, textAlign: 'center', lineHeight: 24, maxWidth: 300 }}>
              {slide.description}
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Dots */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 20 }}>
        {slides.map((s, i) => (
          <Animated.View
            key={i}
            style={{
              height: 8,
              borderRadius: 4,
              backgroundColor: i === current ? s.color : 'rgba(255,255,255,0.15)',
              width: i === current ? 28 : 8,
            }}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={{ paddingHorizontal: 24, paddingBottom: 32, gap: 12 }}>
        <PrimaryButton
          label={current === slides.length - 1 ? 'Commencer' : 'Suivant'}
          onPress={next}
        />
        {current < slides.length - 1 && (
          <SecondaryButton label="Passer" onPress={goToLogin} />
        )}
      </View>
    </SafeAreaView>
  );
}
