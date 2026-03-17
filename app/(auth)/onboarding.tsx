import React, { useState, useRef } from 'react';
import { View, Text, FlatList, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'map-marker-radius',
    title: 'Suivi en temps réel',
    description: 'Localisez vos bus en temps réel sur la carte et planifiez vos trajets avec précision.',
    color: '#00D4AA',
  },
  {
    id: '2',
    icon: 'account-group',
    title: 'Comptez les passagers',
    description: "Signalez les files d'attente aux arrêts et aidez les autres voyageurs.",
    color: '#3b82f6',
  },
  {
    id: '3',
    icon: 'trophy',
    title: 'Gagnez des récompenses',
    description: "Accumulez des points et montez en niveau en contribuant à l'application.",
    color: '#f59e0b',
  },
];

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

  return (
    <SafeAreaView className="flex-1 bg-background-ultra">
      <View className="flex-1">
        <FlatList
          ref={flatListRef}
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEnabled={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ width }} className="flex-1 items-center justify-center px-8 gap-8">
              <View
                style={{ width: 140, height: 140, borderRadius: 40, backgroundColor: `${item.color}15`, borderWidth: 1, borderColor: `${item.color}30`, alignItems: 'center', justifyContent: 'center' }}
              >
                <MaterialCommunityIcons name={item.icon as never} size={64} color={item.color} />
              </View>
              <View className="items-center gap-3">
                <Text className="text-white font-black text-2xl text-center">{item.title}</Text>
                <Text className="text-text-secondary text-base text-center leading-6">{item.description}</Text>
              </View>
            </View>
          )}
        />
      </View>

      {/* Dots */}
      <View className="flex-row justify-center gap-2 pb-4">
        {slides.map((_, i) => (
          <View
            key={i}
            style={{ width: i === current ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i === current ? '#00D4AA' : 'rgba(255,255,255,0.2)' }}
          />
        ))}
      </View>

      <View className="px-6 pb-8 gap-3">
        <PrimaryButton label={current === slides.length - 1 ? 'Commencer' : 'Suivant'} onPress={next} />
        {current < slides.length - 1 && (
          <SecondaryButton label="Passer" onPress={() => router.replace('/(auth)/login')} />
        )}
      </View>
    </SafeAreaView>
  );
}
