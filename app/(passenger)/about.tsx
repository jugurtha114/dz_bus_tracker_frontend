import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';

export default function AboutScreen() {
  return (
    <ScreenContainer scrollable>
      <AppBar title="À propos" showBack variant="glass" />
      <View className="px-4 pt-6 gap-4 items-center">
        <View className="w-20 h-20 rounded-3xl glass-primary items-center justify-center">
          <MaterialCommunityIcons name="bus" size={40} color="#00D4AA" />
        </View>
        <View className="items-center gap-1">
          <Text className="text-text-primary font-black text-2xl">DZ Bus Tracker</Text>
          <Text className="text-text-secondary text-sm">Version 1.0.0</Text>
        </View>
        <GlassCard className="p-5 w-full gap-3">
          <Text className="text-text-secondary text-sm leading-6">
            DZ Bus Tracker est une application de suivi de bus en temps réel pour l'Algérie.
            Suivez vos lignes de bus, signalez les files d'attente et gagnez des récompenses.
          </Text>
        </GlassCard>
      </View>
    </ScreenContainer>
  );
}
